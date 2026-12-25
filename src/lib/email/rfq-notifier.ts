import { RFQ } from '@/types';
import { escapeHtml, sendBrevoEmail } from '@/lib/email/brevo';

export type SendRfqResult = {
  success: boolean;
  messageId?: string;
  error?: string;
};

export async function sendRfqNotification(rfq: RFQ): Promise<SendRfqResult> {
  const safeRef = escapeHtml(rfq.reference_number);
  const safeProduct = escapeHtml(rfq.product_name);
  const safeQuantity = escapeHtml(rfq.required_quantity);
  const safeCompany = escapeHtml(rfq.company_name);
  const safeContact = escapeHtml(rfq.contact_person);
  const safeEmail = escapeHtml(rfq.email);
  const safePhone = escapeHtml(rfq.phone);
  const safeGrade = rfq.grade_spec ? escapeHtml(rfq.grade_spec) : '';
  const safeApp = rfq.application ? escapeHtml(rfq.application) : '';
  const safeDate = rfq.target_delivery_date ? escapeHtml(rfq.target_delivery_date) : '';
  const safeComments = rfq.additional_comments ? escapeHtml(rfq.additional_comments) : '';

  const emailSubject = `[New RFQ Inquiry] ${rfq.reference_number} - ${rfq.product_name} (${rfq.company_name})`;
  const emailHtml = `
    <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #1e293b; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 8px; overflow: hidden;">
      <div style="background-color: #0a192f; padding: 24px; text-align: center; color: white;">
        <h1 style="margin: 0; font-size: 20px; font-weight: bold; letter-spacing: 0.5px;">DELTACHEM B2B Commercial Portal</h1>
        <p style="margin: 4px 0 0; font-size: 14px; color: #38bdf8;">New Request for Quotation Received</p>
      </div>

      <div style="padding: 24px; background-color: #ffffff;">
        <div style="background-color: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 6px; padding: 12px 16px; margin-bottom: 20px;">
          <strong style="color: #166534;">Inquiry Reference:</strong> <span style="font-family: monospace; font-size: 15px; color: #15803d; font-weight: bold;">${safeRef}</span>
        </div>

        <h3 style="color: #0f172a; margin-top: 0; border-bottom: 2px solid #0d9488; padding-bottom: 6px;">Requested Product Details</h3>
        <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
          <tr>
            <td style="padding: 8px 0; color: #64748b; width: 40%;"><strong>Product Name:</strong></td>
            <td style="padding: 8px 0; color: #0f172a; font-weight: bold;">${safeProduct}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; color: #64748b;"><strong>Inquiry Quantity:</strong></td>
            <td style="padding: 8px 0; color: #0f172a;">${safeQuantity}</td>
          </tr>
          ${safeGrade ? `<tr><td style="padding: 8px 0; color: #64748b;"><strong>Grade / Spec:</strong></td><td style="padding: 8px 0; color: #0f172a;">${safeGrade}</td></tr>` : ''}
          ${safeApp ? `<tr><td style="padding: 8px 0; color: #64748b;"><strong>Application:</strong></td><td style="padding: 8px 0; color: #0f172a;">${safeApp}</td></tr>` : ''}
          ${safeDate ? `<tr><td style="padding: 8px 0; color: #64748b;"><strong>Target Date:</strong></td><td style="padding: 8px 0; color: #0f172a;">${safeDate}</td></tr>` : ''}
        </table>

        <h3 style="color: #0f172a; margin-top: 0; border-bottom: 2px solid #0d9488; padding-bottom: 6px;">Buyer Contact Information</h3>
        <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
          <tr>
            <td style="padding: 8px 0; color: #64748b; width: 40%;"><strong>Company Name:</strong></td>
            <td style="padding: 8px 0; color: #0f172a; font-weight: bold;">${safeCompany}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; color: #64748b;"><strong>Contact Person:</strong></td>
            <td style="padding: 8px 0; color: #0f172a;">${safeContact}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; color: #64748b;"><strong>Business Email:</strong></td>
            <td style="padding: 8px 0; color: #0f172a;"><a href="mailto:${safeEmail}" style="color: #0d9488;">${safeEmail}</a></td>
          </tr>
          <tr>
            <td style="padding: 8px 0; color: #64748b;"><strong>Telephone / Mobile:</strong></td>
            <td style="padding: 8px 0; color: #0f172a;">${safePhone}</td>
          </tr>
        </table>

        ${
          safeComments
            ? `<div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; padding: 12px 16px; margin-bottom: 20px;">
                <strong style="color: #475569; display: block; margin-bottom: 4px;">Additional Requirements / Comments:</strong>
                <p style="margin: 0; color: #334155; font-style: italic; white-space: pre-wrap;">${safeComments}</p>
              </div>`
            : ''
        }
      </div>
      <div style="background-color: #f1f5f9; padding: 14px 24px; text-align: center; font-size: 12px; color: #94a3b8; border-top: 1px solid #e2e8f0;">
        <div>DELTACHEM Cairo Head Office &bull; 64 Abdel Aziz Hegazy Street, El Togarieen, Gesr El-Suez, Cairo, Egypt &bull; Tel: 055 4334141 / 055 4334142</div>
        <div style="margin-top: 4px;">Headquarters &amp; Warehouse &bull; Block 3L06, Al Tajamouat Industrial Park (Cairo Ismailia Desert Road), 10th of Ramadan City, Egypt &bull; Tel: 055 4334141 / 055 4334142</div>
      </div>
    </div>
  `;

  const textLines = [
    `DELTACHEM New RFQ Inquiry (${rfq.reference_number})`,
    `Product: ${rfq.product_name}`,
    `Quantity: ${rfq.required_quantity}`,
    rfq.grade_spec ? `Grade: ${rfq.grade_spec}` : '',
    rfq.application ? `Application: ${rfq.application}` : '',
    rfq.target_delivery_date ? `Target Delivery: ${rfq.target_delivery_date}` : '',
    `Company: ${rfq.company_name}`,
    `Contact: ${rfq.contact_person}`,
    `Email: ${rfq.email}`,
    `Phone: ${rfq.phone}`,
    rfq.additional_comments ? `Comments: ${rfq.additional_comments}` : '',
  ].filter(Boolean);

  return sendBrevoEmail({
    department: 'sales',
    subject: emailSubject,
    htmlContent: emailHtml,
    textContent: textLines.join('\n'),
    replyTo: { email: rfq.email, name: rfq.contact_person },
  });
}
