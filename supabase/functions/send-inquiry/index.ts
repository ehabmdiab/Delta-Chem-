// Deploy with JWT verification disabled: public visitors submit these forms.
// BREVO_API_KEY and BREVO_SENDER_EMAIL are Supabase function secrets, never
// browser environment variables.
import { PDFArray, PDFDict, PDFDocument, PDFName, PDFObject, PDFStream } from 'npm:@pdfme/pdf-lib@6.2.8';

const origins = new Set((Deno.env.get('ALLOWED_ORIGINS') ||
  'https://deltachem.com.eg,https://www.deltachem.com.eg,http://localhost:3100,http://127.0.0.1:3100')
  .split(',').map((value) => value.trim()).filter(Boolean));
const recipients = {
  sales: [{ email: 'sales@deltachem.com.eg', name: 'DELTACHEM Sales & Distribution' }],
  procurement: [
    { email: 'purchase@deltachem.com.eg', name: 'DELTACHEM Procurement' },
    { email: 'hamid@deltachem.com.eg', name: 'DELTACHEM International Suppliers' },
  ],
  hr: [{ email: 'Hr@deltachem.com.eg', name: 'DELTACHEM Human Resources' }],
} as const;
const forbidden = new Set(['JavaScript', 'JS', 'OpenAction', 'AA', 'Launch', 'EmbeddedFiles',
  'EmbeddedFile', 'Filespec', 'RichMedia', 'XFA', 'SubmitForm', 'ImportData']);
const maxPdfBytes = 5 * 1024 * 1024;
const recentSubmissions = new Map<string, number[]>();

function isRateLimited(kind: string, address: string): boolean {
  const key = `${kind}:${address.toLowerCase()}`;
  const now = Date.now();
  const recent = (recentSubmissions.get(key) || []).filter((time) => now - time < 10 * 60 * 1000);
  if (recent.length >= 5) { recentSubmissions.set(key, recent); return true; }
  recent.push(now);
  recentSubmissions.set(key, recent);
  if (recentSubmissions.size > 10000) {
    for (const [name, times] of recentSubmissions) {
      if (times.every((time) => now - time >= 10 * 60 * 1000)) recentSubmissions.delete(name);
    }
  }
  return false;
}

function headers(origin: string): HeadersInit {
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Vary': 'Origin',
  };
}

function json(body: unknown, status: number, origin: string): Response {
  return new Response(JSON.stringify(body), {
    status, headers: { ...headers(origin), 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });
}

function value(input: Record<string, unknown>, key: string, min: number, max: number): string {
  const result = input[key];
  if (typeof result !== 'string' || result.trim().length < min || result.trim().length > max) {
    throw new Error(`Please check ${key.replaceAll('_', ' ')}.`);
  }
  return result.trim();
}

function optional(input: Record<string, unknown>, key: string, max: number): string {
  const result = input[key];
  if (result == null || result === '') return '';
  if (typeof result !== 'string' || result.length > max) throw new Error(`Please check ${key.replaceAll('_', ' ')}.`);
  return result.trim();
}

function email(input: Record<string, unknown>): string {
  const result = value(input, 'email', 3, 254);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(result)) throw new Error('Please enter a valid email address.');
  return result;
}

function escapeHtml(input: string): string {
  return input.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;').replaceAll("'", '&#39;');
}

function forbiddenName(object: PDFObject, visited: Set<PDFObject>): string | null {
  if (visited.has(object)) return null;
  if (object instanceof PDFName) {
    const decoded = object.decodeText().replace(/^\//, '');
    return forbidden.has(decoded) ? decoded : null;
  }
  if (object instanceof PDFDict) {
    visited.add(object);
    for (const [key, nested] of object.entries()) {
      const decoded = key.decodeText().replace(/^\//, '');
      if (forbidden.has(decoded)) return decoded;
      const found = forbiddenName(nested, visited);
      if (found) return found;
    }
  } else if (object instanceof PDFArray) {
    visited.add(object);
    for (const nested of object.asArray()) {
      const found = forbiddenName(nested, visited);
      if (found) return found;
    }
  } else if (object instanceof PDFStream) {
    visited.add(object);
    return forbiddenName(object.dict, visited);
  }
  return null;
}

async function validatePdf(file: File): Promise<{ base64: string; pages: number; name: string }> {
  if (!file.name.toLowerCase().endsWith('.pdf') || file.size < 1 || file.size > maxPdfBytes) {
    throw new Error('Please attach a PDF file up to 5 MB.');
  }
  const bytes = new Uint8Array(await file.arrayBuffer());
  const signature = new TextDecoder().decode(bytes.subarray(0, Math.min(1024, bytes.length)));
  if (!signature.includes('%PDF-')) throw new Error('The attachment is not a genuine PDF.');
  let pdf: PDFDocument;
  try {
    pdf = await PDFDocument.load(bytes, { throwOnInvalidObject: true });
  } catch {
    throw new Error('The PDF is malformed, encrypted, or password protected.');
  }
  const pages = pdf.getPageCount();
  if (pages < 1 || pages > 50) throw new Error('The PDF must contain 1 to 50 pages.');
  const visited = new Set<PDFObject>();
  for (const [, object] of pdf.context.enumerateIndirectObjects()) {
    if (forbiddenName(object, visited)) throw new Error('The PDF contains prohibited active or embedded content.');
  }
  let binary = '';
  for (let i = 0; i < bytes.length; i += 32768) {
    binary += String.fromCharCode(...bytes.subarray(i, i + 32768));
  }
  return { base64: btoa(binary), pages, name: `cv-${crypto.randomUUID()}.pdf` };
}

Deno.serve(async (request) => {
  const origin = request.headers.get('origin') || '';
  if (!origins.has(origin)) return json({ success: false, error: 'Origin is not allowed.' }, 403, 'null');
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: headers(origin) });
  if (request.method !== 'POST') return json({ success: false, error: 'Method not allowed.' }, 405, origin);
  const length = Number(request.headers.get('content-length') || 0);
  if (length > 7 * 1024 * 1024) return json({ success: false, error: 'Submission is too large.' }, 413, origin);

  try {
    const form = await request.formData();
    const kind = form.get('kind');
    if (kind !== 'contact' && kind !== 'rfq' && kind !== 'career') throw new Error('Invalid form type.');
    const fields: Record<string, unknown> = {};
    for (const [key, entry] of form.entries()) if (typeof entry === 'string') fields[key] = entry;
    if (fields.website_url_hp) return json({ success: false, error: 'Spam rejected.' }, 400, origin);
    const sender = email(fields);
    const phone = value(fields, 'phone', 7, 25);
    let department: keyof typeof recipients = 'sales';
    let subject = '';
    let lines: string[] = [];
    let attachment: { name: string; content: string }[] | undefined;
    const referenceNumber = `${kind === 'career' ? 'HR' : kind === 'rfq' ? 'RFQ' : 'INQ'}-${new Date().getUTCFullYear()}-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
    let replyName = '';

    if (kind === 'contact') {
      const company = value(fields, 'company_name', 2, 120);
      replyName = value(fields, 'contact_person', 2, 80);
      const inquiry = value(fields, 'inquiry_type', 1, 40);
      if (!['product_quote', 'buffer_stock', 'regulatory_dossier', 'principal_agency', 'general'].includes(inquiry)) throw new Error('Invalid inquiry type.');
      department = inquiry === 'principal_agency' ? 'procurement' : 'sales';
      const message = value(fields, 'message', 5, 4000);
      subject = `[${department === 'sales' ? 'Local Sales' : 'International Procurement'}] ${referenceNumber} — ${company}`;
      lines = [`Company: ${company}`, `Contact: ${replyName}`, `Email: ${sender}`, `Phone: ${phone}`, `Scope: ${inquiry}`, `Message: ${message}`];
    } else if (kind === 'rfq') {
      const company = value(fields, 'company_name', 2, 100);
      replyName = value(fields, 'contact_person', 2, 80);
      const product = value(fields, 'product_name', 2, 200);
      const quantity = value(fields, 'required_quantity', 1, 200);
      subject = `[New RFQ Inquiry] ${referenceNumber} - ${product} (${company})`;
      lines = [`Company: ${company}`, `Contact: ${replyName}`, `Email: ${sender}`, `Phone: ${phone}`, `Product: ${product}`, `Quantity: ${quantity}`,
        `Grade: ${optional(fields, 'grade_spec', 200)}`, `Application: ${optional(fields, 'application', 500)}`,
        `Target delivery: ${optional(fields, 'target_delivery_date', 50)}`, `Comments: ${optional(fields, 'additional_comments', 3000)}`];
    } else {
      department = 'hr';
      replyName = value(fields, 'full_name', 2, 100);
      const position = value(fields, 'position', 2, 120);
      const note = optional(fields, 'message', 3000);
      const cv = form.get('cv');
      if (!(cv instanceof File)) throw new Error('Please attach a PDF CV.');
      const pdf = await validatePdf(cv);
      attachment = [{ name: pdf.name, content: pdf.base64 }];
      subject = `[Job Application] ${referenceNumber} — ${position} (${replyName})`;
      lines = [`Applicant: ${replyName}`, `Email: ${sender}`, `Phone: ${phone}`, `Position: ${position}`, `CV: ${pdf.name} (${pdf.pages} pages)`, `Message: ${note}`];
    }

    if (isRateLimited(kind, sender)) return json({ success: false, error: 'Too many submissions. Please try again later.' }, 429, origin);
    const apiKey = Deno.env.get('BREVO_API_KEY');
    if (!apiKey) throw new Error('Email service is not configured.');
    const senderEmail = Deno.env.get('BREVO_SENDER_EMAIL') || 'info@deltachem.com.eg';
    const plain = [`DELTACHEM ${kind.toUpperCase()} (${referenceNumber})`, ...lines].join('\n');
    const response = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: { accept: 'application/json', 'content-type': 'application/json', 'api-key': apiKey },
      body: JSON.stringify({
        sender: { email: senderEmail, name: Deno.env.get('BREVO_SENDER_NAME') || 'DELTACHEM Website' },
        to: recipients[department], subject, textContent: plain,
        htmlContent: `<div style="font-family:Arial,sans-serif;white-space:pre-wrap">${escapeHtml(plain)}</div>`,
        replyTo: { email: sender, name: replyName }, ...(attachment ? { attachment } : {}),
      }),
    });
    if (!response.ok) {
      console.error('Brevo delivery rejected', response.status, (await response.text()).slice(0, 300));
      return json({ success: false, error: 'Email delivery is temporarily unavailable. Please contact the department directly.' }, 502, origin);
    }
    return json({ success: true, referenceNumber, ...(kind === 'contact' ? { department } : {}) }, 200, origin);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Invalid submission.';
    return json({ success: false, error: message }, 400, origin);
  }
});
