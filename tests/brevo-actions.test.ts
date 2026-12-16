/** @vitest-environment node */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PDFDocument } from '@pdfme/pdf-lib';

vi.mock('server-only', () => ({}));

import { escapeHtml, getDepartmentRecipients, sendBrevoEmail } from '@/lib/email/brevo';
import {
  submitCareerApplicationAction,
  submitContactInquiryAction,
  submitRfqAction,
} from '@/app/actions/contact';

interface BrevoPayloadCapture {
  sender: { email: string; name: string };
  to: Array<{ email: string; name: string }>;
  replyTo?: { email: string; name?: string };
  subject: string;
  htmlContent: string;
  textContent: string;
  attachment?: Array<{ name: string; content: string }>;
}

describe('Brevo email service and Server Actions', () => {
  const originalEnv = { ...process.env };
  let fetchMock: ReturnType<typeof vi.fn<typeof fetch>>;

  beforeEach(() => {
    process.env.BREVO_API_KEY = 'xkeysib-test-key';
    process.env.BREVO_SENDER_EMAIL = 'info@deltachem.com.eg';
    process.env.BREVO_SENDER_NAME = 'DELTACHEM Website';

    fetchMock = vi.fn<typeof fetch>().mockImplementation(
      async () =>
        new Response(JSON.stringify({ messageId: '<msg-123@brevo>' }), {
          status: 201,
          headers: { 'content-type': 'application/json' },
        })
    );
    globalThis.fetch = fetchMock;
  });

  afterEach(() => {
    process.env = { ...originalEnv };
    vi.restoreAllMocks();
  });

  it('maps department keys to exact fixed recipient emails', () => {
    expect(getDepartmentRecipients('sales').map((r) => r.email)).toEqual([
      'sales@deltachem.com.eg',
    ]);
    expect(getDepartmentRecipients('procurement').map((r) => r.email)).toEqual([
      'purchase@deltachem.com.eg',
      'hamid@deltachem.com.eg',
      'info@harvestpharma-eg.com',
    ]);
    expect(getDepartmentRecipients('hr').map((r) => r.email)).toEqual([
      'Hr@deltachem.com.eg',
    ]);
  });

  it('escapes HTML entities in user content', () => {
    expect(escapeHtml(`<script>alert("x&y'z")</script>`)).toBe(
      '&lt;script&gt;alert(&quot;x&amp;y&#39;z&quot;)&lt;/script&gt;'
    );
  });

  it('uses info@deltachem.com.eg as sender, sets visitor replyTo, and fails cleanly on provider error', async () => {
    const res = await sendBrevoEmail({
      department: 'sales',
      subject: 'Test Subject',
      htmlContent: '<p>Hi</p>',
      textContent: 'Hi',
      replyTo: { email: 'buyer@pharma-co.com', name: 'Buyer' },
    });

    expect(res).toEqual({ success: true, messageId: '<msg-123@brevo>' });
    const [, init] = fetchMock.mock.calls[0];
    const parsed = JSON.parse(String(init?.body)) as BrevoPayloadCapture;
    expect(parsed.sender).toEqual({
      email: 'info@deltachem.com.eg',
      name: 'DELTACHEM Website',
    });
    expect(parsed.to.map((t) => t.email)).toEqual(['sales@deltachem.com.eg']);
    expect(parsed.replyTo).toEqual({ email: 'buyer@pharma-co.com', name: 'Buyer' });

    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({ message: 'Unauthorized' }), { status: 401 })
    );
    const failRes = await sendBrevoEmail({
      department: 'sales',
      subject: 'Fail Test',
      htmlContent: '<p>Hi</p>',
      textContent: 'Hi',
    });
    expect(failRes.success).toBe(false);
    expect(failRes.error).toContain('401');
  });

  it('routes principal_agency inquiries to procurement emails and sales inquiries to sales email', async () => {
    const procurementRes = await submitContactInquiryAction({
      company_name: 'Global API Plant GmbH',
      contact_person: 'Dr. Hans Muller',
      email: 'hans@global-api.de',
      phone: '+49 123 456 789',
      inquiry_type: 'principal_agency',
      message: 'Seeking Egypt agency distribution partnership for USP antibiotics <verified>.',
      website_url_hp: '',
    });

    expect(procurementRes.success).toBe(true);
    if (procurementRes.success) {
      expect(procurementRes.department).toBe('procurement');
    }
    const procBody = JSON.parse(String(fetchMock.mock.calls[0][1]?.body)) as BrevoPayloadCapture;
    expect(procBody.to.map((r) => r.email)).toEqual([
      'purchase@deltachem.com.eg',
      'hamid@deltachem.com.eg',
      'info@harvestpharma-eg.com',
    ]);
    expect(procBody.htmlContent).toContain('&lt;verified&gt;');
    expect(procBody.replyTo?.email).toBe('hans@global-api.de');

    const salesRes = await submitContactInquiryAction({
      company_name: 'Cairo Pharma Plant',
      contact_person: 'Dr. Omar Ali',
      email: 'omar@cairopharma.com.eg',
      phone: '01001234567',
      inquiry_type: 'product_quote',
      message: 'Need 500 kg Amoxicillin Trihydrate USP.',
      website_url_hp: '',
    });
    expect(salesRes.success).toBe(true);
    if (salesRes.success) {
      expect(salesRes.department).toBe('sales');
    }
    const salesBody = JSON.parse(String(fetchMock.mock.calls[1][1]?.body)) as BrevoPayloadCapture;
    expect(salesBody.to.map((r) => r.email)).toEqual(['sales@deltachem.com.eg']);
  });

  it('rejects honeypot spam submissions without sending emails', async () => {
    const res = await submitContactInquiryAction({
      company_name: 'Spam Co',
      contact_person: 'Bot',
      email: 'bot@spam.test',
      phone: '12345678',
      inquiry_type: 'general',
      message: 'Buy cheap SEO links now',
      website_url_hp: 'http://spam.example',
    });

    expect(res.success).toBe(false);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('returns failure on submitRfqAction when Brevo rejects delivery', async () => {
    fetchMock.mockResolvedValueOnce(new Response('Bad Gateway', { status: 502 }));

    const rfqRes = await submitRfqAction({
      company_name: 'Delta Med Lab',
      contact_person: 'Eng. Karim',
      email: 'karim@deltamed.com.eg',
      phone: '01001122334',
      product_name: 'Paracetamol',
      required_quantity: '250 kg',
      additional_comments: 'Require BP2010 COA',
      website_url_hp: '',
    });

    expect(rfqRes.success).toBe(false);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('validates PDF CV attachment and sends job applications to Hr@deltachem.com.eg', async () => {
    const doc = await PDFDocument.create();
    doc.addPage([595, 842]);
    const pdfBytes = await doc.save();
    const pdfBuffer = pdfBytes.buffer.slice(
      pdfBytes.byteOffset,
      pdfBytes.byteOffset + pdfBytes.byteLength
    ) as ArrayBuffer;

    const formData = new FormData();
    formData.set('full_name', 'Nourhan Adel');
    formData.set('email', 'nourhan.adel@example.com');
    formData.set('phone', '01009998877');
    formData.set('position', 'Regulatory Affairs Specialist');
    formData.set('message', '4 years experience with EDA dossiers.');
    formData.set('cv', new File([pdfBuffer], 'my-cv.pdf', { type: 'application/pdf' }));

    const res = await submitCareerApplicationAction(formData);
    expect(res.success).toBe(true);
    expect(fetchMock).toHaveBeenCalledTimes(1);

    const hrBody = JSON.parse(String(fetchMock.mock.calls[0][1]?.body)) as BrevoPayloadCapture;
    expect(hrBody.to.map((r) => r.email)).toEqual(['Hr@deltachem.com.eg']);
    expect(hrBody.replyTo).toEqual({
      email: 'nourhan.adel@example.com',
      name: 'Nourhan Adel',
    });
    expect(hrBody.attachment).toHaveLength(1);
    expect(hrBody.attachment?.[0].name).toMatch(/^cv-nourhan-adel-\d{8}\.pdf$/);
    expect(Buffer.from(hrBody.attachment![0].content, 'base64').subarray(0, 5).toString('ascii')).toBe(
      '%PDF-'
    );
  });

  it('rejects disguised non-PDF files on submitCareerApplicationAction before calling Brevo', async () => {
    const formData = new FormData();
    formData.set('full_name', 'Test User');
    formData.set('email', 'fake-upload@example.com');
    formData.set('phone', '01001112223');
    formData.set('position', 'QA Specialist');
    formData.set(
      'cv',
      new File(['not a real pdf'], 'cv.pdf', { type: 'application/pdf' })
    );

    const res = await submitCareerApplicationAction(formData);
    expect(res.success).toBe(false);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
