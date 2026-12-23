// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PDFDocument } from '@pdfme/pdf-lib';
import { submitCareerApplicationAction, submitContactInquiryAction, submitRfqAction } from '@/lib/static-inquiry';

afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); });
beforeEach(() => {
  // jsdom's File omits arrayBuffer; browsers implement it.
  File.prototype.arrayBuffer = function () {
    return new Promise<ArrayBuffer>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as ArrayBuffer);
      reader.onerror = () => reject(reader.error);
      reader.readAsArrayBuffer(this);
    });
  };
});

describe('static inquiry transport', () => {
  function setup() {
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'https://example.supabase.co');
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY', 'sb_publishable_test');
    const send = vi.fn().mockResolvedValue(new Response(JSON.stringify({ success: true, referenceNumber: 'INQ-2026-TEST' }), { status: 200 }));
    vi.stubGlobal('fetch', send);
    return send;
  }

  it('posts procurement contact data to the hosted function using only the publishable key', async () => {
    const send = setup();
    const result = await submitContactInquiryAction({
      company_name: 'Example Company', contact_person: 'Jane Doe', email: 'jane@example.com',
      phone: '01000000000', inquiry_type: 'principal_agency', message: 'Supplier inquiry',
    });
    expect(result.success).toBe(true);
    const [url, options] = send.mock.calls[0];
    expect(url).toBe('https://example.supabase.co/functions/v1/send-inquiry');
    expect(options.headers).toEqual({ apikey: 'sb_publishable_test' });
    expect(options.body.get('kind')).toBe('contact');
    expect(options.body.get('inquiry_type')).toBe('principal_agency');
  });

  it('sends an RFQ as email without writing a database record', async () => {
    const send = setup();
    await submitRfqAction({ company_name: 'Example Company', contact_person: 'Jane Doe',
      email: 'jane@example.com', phone: '01000000000', product_name: 'API', required_quantity: '10 kg' });
    expect(send).toHaveBeenCalledTimes(1);
    expect(send.mock.calls[0][1].body.get('kind')).toBe('rfq');
  });

  it('validates PDF structure before sending a career application', async () => {
    const send = setup();
    const invalid = new FormData();
    invalid.set('cv', new File(['not a PDF'], 'cv.pdf', { type: 'application/pdf' }));
    expect((await submitCareerApplicationAction(invalid)).success).toBe(false);
    expect(send).not.toHaveBeenCalled();

    const pdf = await PDFDocument.create(); pdf.addPage();
    const valid = new FormData();
    valid.set('full_name', 'Jane Doe'); valid.set('email', 'jane@example.com');
    valid.set('phone', '01000000000'); valid.set('position', 'Engineer');
    valid.set('cv', new File([await pdf.save() as BlobPart], 'cv.pdf', { type: 'application/pdf' }));
    expect((await submitCareerApplicationAction(valid)).success).toBe(true);
    expect(send.mock.calls[0][1].body.get('kind')).toBe('career');
    expect(send.mock.calls[0][1].body.get('cv')).toBeInstanceOf(File);
  });
});
