'use server';

import { dataStore } from '@/lib/data/store';
import { escapeHtml, sendBrevoEmail, type DepartmentKey } from '@/lib/email/brevo';
import { sendRfqNotification } from '@/lib/email/rfq-notifier';
import {
  careerApplicationSchema,
  contactInquirySchema,
  type ContactInquiryValues,
} from '@/lib/validation/contact';
import { generateSafeCvFilename, MAX_CV_BYTES, validatePdfDocument } from '@/lib/validation/pdf';
import { rfqFormSchema, type RfqFormValues } from '@/lib/validation/rfq';

export type ActionResult<TExtra extends Record<string, unknown> = Record<string, never>> =
  | ({ success: true } & TExtra)
  | { success: false; error: string };

const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const MAX_SUBMISSIONS_PER_WINDOW = 5;
const submissionLog = new Map<string, number[]>();

function isRateLimited(action: string, email: string): boolean {
  const key = `${action}:${email.trim().toLowerCase()}`;
  const now = Date.now();
  const recent = (submissionLog.get(key) ?? []).filter(
    (ts) => now - ts < RATE_LIMIT_WINDOW_MS
  );
  if (recent.length >= MAX_SUBMISSIONS_PER_WINDOW) {
    submissionLog.set(key, recent);
    return true;
  }
  recent.push(now);
  submissionLog.set(key, recent);
  return false;
}

function getFormString(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === 'string' ? value : '';
}

function isUploadedFile(
  value: FormDataEntryValue | null
): value is File {
  return (
    typeof value === 'object' &&
    value !== null &&
    'name' in value &&
    'size' in value &&
    'arrayBuffer' in value &&
    typeof value.arrayBuffer === 'function'
  );
}

export async function submitRfqAction(
  input: RfqFormValues
): Promise<ActionResult<{ referenceNumber: string }>> {
  if (input.website_url_hp && input.website_url_hp.trim().length > 0) {
    return { success: false, error: 'Spam submission rejected.' };
  }

  const parsed = rfqFormSchema.safeParse(input);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]?.message || 'Please check your quotation form inputs.';
    return { success: false, error: firstIssue };
  }

  if (isRateLimited('rfq', parsed.data.email)) {
    return {
      success: false,
      error: 'Too many submissions in a short period. Please wait a few minutes before retrying.',
    };
  }

  const rfq = await dataStore.createRFQ({
    company_name: parsed.data.company_name,
    contact_person: parsed.data.contact_person,
    email: parsed.data.email,
    phone: parsed.data.phone,
    product_id: parsed.data.product_id || null,
    product_name: parsed.data.product_name,
    required_quantity: parsed.data.required_quantity,
    grade_spec: parsed.data.grade_spec || null,
    application: parsed.data.application || null,
    target_delivery_date: parsed.data.target_delivery_date || null,
    additional_comments: parsed.data.additional_comments || null,
  });

  const emailResult = await sendRfqNotification(rfq);
  if (!emailResult.success) {
    return {
      success: false,
      error:
        emailResult.error ||
        'Unable to deliver your quotation request right now. Please contact sales@deltachem.com.eg.',
    };
  }

  return { success: true, referenceNumber: rfq.reference_number };
}

export async function submitContactInquiryAction(
  input: ContactInquiryValues
): Promise<ActionResult<{ referenceNumber: string; department: DepartmentKey }>> {
  if (input.website_url_hp && input.website_url_hp.trim().length > 0) {
    return { success: false, error: 'Spam submission rejected.' };
  }

  const parsed = contactInquirySchema.safeParse(input);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]?.message || 'Please review all required contact fields.';
    return { success: false, error: firstIssue };
  }

  if (isRateLimited('contact', parsed.data.email)) {
    return {
      success: false,
      error: 'Too many submissions in a short period. Please wait a few minutes before retrying.',
    };
  }

  const department: DepartmentKey =
    parsed.data.inquiry_type === 'principal_agency' ? 'procurement' : 'sales';

  const rfq = await dataStore.createRFQ({
    company_name: parsed.data.company_name,
    contact_person: parsed.data.contact_person,
    email: parsed.data.email,
    phone: parsed.data.phone,
    product_id: null,
    product_name: `[Inquiry: ${parsed.data.inquiry_type}]`,
    required_quantity: 'N/A',
    grade_spec: null,
    application: parsed.data.inquiry_type,
    target_delivery_date: null,
    additional_comments: parsed.data.message,
  });

  const deptLabel =
    department === 'procurement'
      ? 'International Suppliers & Procurement'
      : 'Local Distribution & Sales';

  const safeRef = escapeHtml(rfq.reference_number);
  const safeCompany = escapeHtml(parsed.data.company_name);
  const safePerson = escapeHtml(parsed.data.contact_person);
  const safeEmail = escapeHtml(parsed.data.email);
  const safePhone = escapeHtml(parsed.data.phone);
  const safeScope = escapeHtml(parsed.data.inquiry_type);
  const safeMessage = escapeHtml(parsed.data.message);

  const htmlContent = `
    <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #1e293b; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 8px; overflow: hidden;">
      <div style="background-color: #06281a; padding: 20px 24px; color: #ffffff;">
        <h2 style="margin: 0; font-size: 18px;">DELTACHEM — ${escapeHtml(deptLabel)}</h2>
        <p style="margin: 4px 0 0; font-size: 13px; color: #90c31f;">Reference: ${safeRef}</p>
      </div>
      <div style="padding: 24px; background-color: #ffffff;">
        <table style="width: 100%; border-collapse: collapse; margin-bottom: 16px;">
          <tr><td style="padding: 6px 0; color: #64748b; width: 35%;"><strong>Company:</strong></td><td style="padding: 6px 0; color: #0f172a; font-weight: bold;">${safeCompany}</td></tr>
          <tr><td style="padding: 6px 0; color: #64748b;"><strong>Contact Person:</strong></td><td style="padding: 6px 0; color: #0f172a;">${safePerson}</td></tr>
          <tr><td style="padding: 6px 0; color: #64748b;"><strong>Email:</strong></td><td style="padding: 6px 0;"><a href="mailto:${safeEmail}">${safeEmail}</a></td></tr>
          <tr><td style="padding: 6px 0; color: #64748b;"><strong>Phone:</strong></td><td style="padding: 6px 0;">${safePhone}</td></tr>
          <tr><td style="padding: 6px 0; color: #64748b;"><strong>Inquiry Scope:</strong></td><td style="padding: 6px 0;">${safeScope}</td></tr>
        </table>
        <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; padding: 12px 16px;">
          <strong style="display: block; margin-bottom: 4px; color: #334155;">Message Details:</strong>
          <p style="margin: 0; white-space: pre-wrap; color: #1e293b;">${safeMessage}</p>
        </div>
      </div>
    </div>
  `;

  const textContent = [
    `DELTACHEM ${deptLabel} Inquiry (${rfq.reference_number})`,
    `Company: ${parsed.data.company_name}`,
    `Contact: ${parsed.data.contact_person}`,
    `Email: ${parsed.data.email}`,
    `Phone: ${parsed.data.phone}`,
    `Scope: ${parsed.data.inquiry_type}`,
    `Message: ${parsed.data.message}`,
  ].join('\n');

  const emailResult = await sendBrevoEmail({
    department,
    subject: `[${deptLabel}] ${rfq.reference_number} — ${parsed.data.company_name}`,
    htmlContent,
    textContent,
    replyTo: { email: parsed.data.email, name: parsed.data.contact_person },
  });

  if (!emailResult.success) {
    return {
      success: false,
      error:
        emailResult.error ||
        'Unable to deliver your inquiry at this time. Please reach us directly by email or phone.',
    };
  }

  return { success: true, referenceNumber: rfq.reference_number, department };
}

export async function submitCareerApplicationAction(
  formData: FormData
): Promise<ActionResult<{ referenceNumber: string }>> {
  const honeypot = getFormString(formData, 'website_url_hp');
  if (honeypot.trim().length > 0) {
    return { success: false, error: 'Spam submission rejected.' };
  }

  const rawFields = {
    full_name: getFormString(formData, 'full_name'),
    email: getFormString(formData, 'email'),
    phone: getFormString(formData, 'phone'),
    position: getFormString(formData, 'position'),
    message: getFormString(formData, 'message') || undefined,
    website_url_hp: honeypot,
  };

  const parsed = careerApplicationSchema.safeParse(rawFields);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]?.message || 'Please complete all required application fields.';
    return { success: false, error: firstIssue };
  }

  if (isRateLimited('career', parsed.data.email)) {
    return {
      success: false,
      error: 'Too many submissions in a short period. Please wait a few minutes before retrying.',
    };
  }

  const cvEntry = formData.get('cv');
  if (!isUploadedFile(cvEntry)) {
    return { success: false, error: 'Please attach your CV as a PDF file (up to 5 MB).' };
  }

  if (cvEntry.size <= 0 || cvEntry.size > MAX_CV_BYTES) {
    return {
      success: false,
      error:
        cvEntry.size <= 0
          ? 'The uploaded PDF file is empty.'
          : 'PDF file exceeds the 5 MB maximum size limit.',
    };
  }

  const bytes = new Uint8Array(await cvEntry.arrayBuffer());
  const pdfCheck = await validatePdfDocument(cvEntry.name, bytes);
  if (!pdfCheck.valid) {
    return { success: false, error: pdfCheck.error };
  }

  const referenceNumber = `HR-${new Date().getUTCFullYear()}-${String(Date.now()).slice(-6)}`;
  const safeFilename = generateSafeCvFilename(parsed.data.full_name);
  const base64Cv = Buffer.from(bytes).toString('base64');

  const safeRef = escapeHtml(referenceNumber);
  const safeName = escapeHtml(parsed.data.full_name);
  const safeEmail = escapeHtml(parsed.data.email);
  const safePhone = escapeHtml(parsed.data.phone);
  const safePosition = escapeHtml(parsed.data.position);
  const safeMessage = parsed.data.message ? escapeHtml(parsed.data.message) : '';

  const htmlContent = `
    <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #1e293b; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 8px; overflow: hidden;">
      <div style="background-color: #06281a; padding: 20px 24px; color: #ffffff;">
        <h2 style="margin: 0; font-size: 18px;">DELTACHEM — Job Application</h2>
        <p style="margin: 4px 0 0; font-size: 13px; color: #90c31f;">Reference: ${safeRef}</p>
      </div>
      <div style="padding: 24px; background-color: #ffffff;">
        <table style="width: 100%; border-collapse: collapse; margin-bottom: 16px;">
          <tr><td style="padding: 6px 0; color: #64748b; width: 35%;"><strong>Applicant:</strong></td><td style="padding: 6px 0; color: #0f172a; font-weight: bold;">${safeName}</td></tr>
          <tr><td style="padding: 6px 0; color: #64748b;"><strong>Position:</strong></td><td style="padding: 6px 0; color: #0f172a; font-weight: bold;">${safePosition}</td></tr>
          <tr><td style="padding: 6px 0; color: #64748b;"><strong>Email:</strong></td><td style="padding: 6px 0;"><a href="mailto:${safeEmail}">${safeEmail}</a></td></tr>
          <tr><td style="padding: 6px 0; color: #64748b;"><strong>Phone:</strong></td><td style="padding: 6px 0;">${safePhone}</td></tr>
          <tr><td style="padding: 6px 0; color: #64748b;"><strong>Attached CV:</strong></td><td style="padding: 6px 0; font-family: monospace;">${escapeHtml(safeFilename)} (${pdfCheck.pageCount} page(s))</td></tr>
        </table>
        ${
          safeMessage
            ? `<div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; padding: 12px 16px;">
                <strong style="display: block; margin-bottom: 4px; color: #334155;">Applicant Note:</strong>
                <p style="margin: 0; white-space: pre-wrap; color: #1e293b;">${safeMessage}</p>
              </div>`
            : ''
        }
      </div>
    </div>
  `;

  const textContent = [
    `DELTACHEM Job Application (${referenceNumber})`,
    `Applicant: ${parsed.data.full_name}`,
    `Position: ${parsed.data.position}`,
    `Email: ${parsed.data.email}`,
    `Phone: ${parsed.data.phone}`,
    `CV File: ${safeFilename} (${pdfCheck.pageCount} page(s))`,
    parsed.data.message ? `Message: ${parsed.data.message}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  const emailResult = await sendBrevoEmail({
    department: 'hr',
    subject: `[Job Application] ${referenceNumber} — ${parsed.data.position} (${parsed.data.full_name})`,
    htmlContent,
    textContent,
    replyTo: { email: parsed.data.email, name: parsed.data.full_name },
    attachment: [{ name: safeFilename, content: base64Cv }],
  });

  if (!emailResult.success) {
    return {
      success: false,
      error:
        emailResult.error ||
        'Unable to deliver your application right now. Please email your CV directly to Hr@deltachem.com.eg.',
    };
  }

  return { success: true, referenceNumber };
}

