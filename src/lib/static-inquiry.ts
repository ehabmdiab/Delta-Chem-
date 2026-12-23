import type { ContactInquiryValues } from '@/lib/validation/contact';
import type { RfqFormValues } from '@/lib/validation/rfq';
import { validatePdfDocument, MAX_CV_BYTES } from '@/lib/validation/pdf';

export type ActionResult<T extends Record<string, unknown> = Record<string, never>> =
  | ({ success: true } & T)
  | { success: false; error: string };

async function send(form: FormData): Promise<ActionResult<{ referenceNumber: string; department?: 'sales' | 'procurement' | 'hr' }>> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return { success: false, error: 'Email service is not configured.' };
  try {
    const response = await fetch(`${url}/functions/v1/send-inquiry`, {
      method: 'POST', headers: { apikey: key }, body: form,
    });
    const result = await response.json();
    if (!response.ok || !result.success) {
      return { success: false, error: result.error || 'Unable to send the inquiry. Please try again.' };
    }
    return result;
  } catch {
    return { success: false, error: 'Unable to reach the email service. Please try again.' };
  }
}

function fields(kind: string, input: Record<string, unknown>): FormData {
  const form = new FormData();
  form.set('kind', kind);
  for (const [key, value] of Object.entries(input)) {
    if (value !== undefined && value !== null) form.set(key, String(value));
  }
  return form;
}

export async function submitContactInquiryAction(input: ContactInquiryValues): Promise<ActionResult<{ referenceNumber: string; department: 'sales' | 'procurement' | 'hr' }>> {
  return send(fields('contact', input)) as Promise<ActionResult<{ referenceNumber: string; department: 'sales' | 'procurement' | 'hr' }>>;
}

export async function submitRfqAction(input: RfqFormValues): Promise<ActionResult<{ referenceNumber: string }>> {
  return send(fields('rfq', input)) as Promise<ActionResult<{ referenceNumber: string }>>;
}

export async function submitCareerApplicationAction(form: FormData): Promise<ActionResult<{ referenceNumber: string }>> {
  const cv = form.get('cv');
  if (!(cv instanceof File) || cv.size < 1 || cv.size > MAX_CV_BYTES) {
    return { success: false, error: 'Please attach a PDF CV up to 5 MB.' };
  }
  const result = await validatePdfDocument(cv.name, new Uint8Array(await cv.arrayBuffer()));
  if (!result.valid) return { success: false, error: result.error };
  form.set('kind', 'career');
  return send(form) as Promise<ActionResult<{ referenceNumber: string }>>;
}
