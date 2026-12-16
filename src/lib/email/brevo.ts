import 'server-only';

export type DepartmentKey = 'sales' | 'procurement' | 'hr';

export interface BrevoRecipient {
  email: string;
  name: string;
}

export interface BrevoAttachment {
  name: string;
  content: string;
}

export interface SendBrevoEmailInput {
  department: DepartmentKey;
  subject: string;
  htmlContent: string;
  textContent: string;
  replyTo?: {
    email: string;
    name?: string;
  };
  attachment?: BrevoAttachment[];
}

export interface SendBrevoEmailResult {
  success: boolean;
  messageId?: string;
  error?: string;
}

const DEPARTMENT_RECIPIENTS: Record<DepartmentKey, readonly BrevoRecipient[]> = {
  sales: [{ email: 'sales@deltachem.com.eg', name: 'DELTACHEM Sales & Distribution' }],
  procurement: [
    { email: 'purchase@deltachem.com.eg', name: 'DELTACHEM Procurement' },
    { email: 'hamid@deltachem.com.eg', name: 'DELTACHEM International Suppliers' },
    { email: 'info@harvestpharma-eg.com', name: 'Harvest Pharma Procurement' },
  ],
  hr: [{ email: 'Hr@deltachem.com.eg', name: 'DELTACHEM Human Resources' }],
};

export function getDepartmentRecipients(department: DepartmentKey): BrevoRecipient[] {
  return DEPARTMENT_RECIPIENTS[department].map((r) => ({ ...r }));
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export async function sendBrevoEmail(
  params: SendBrevoEmailInput
): Promise<SendBrevoEmailResult> {
  const apiKey = process.env.BREVO_API_KEY?.trim();
  if (!apiKey) {
    return {
      success: false,
      error: 'Email delivery service is not configured (missing BREVO_API_KEY).',
    };
  }

  const senderEmail = process.env.BREVO_SENDER_EMAIL?.trim() || 'info@deltachem.com.eg';
  const senderName = process.env.BREVO_SENDER_NAME?.trim() || 'DELTACHEM Website';

  const body: {
    sender: { email: string; name: string };
    to: BrevoRecipient[];
    subject: string;
    htmlContent: string;
    textContent: string;
    replyTo?: { email: string; name?: string };
    attachment?: BrevoAttachment[];
  } = {
    sender: { email: senderEmail, name: senderName },
    to: getDepartmentRecipients(params.department),
    subject: params.subject,
    htmlContent: params.htmlContent,
    textContent: params.textContent,
  };

  if (params.replyTo?.email) {
    body.replyTo = {
      email: params.replyTo.email,
      ...(params.replyTo.name ? { name: params.replyTo.name } : {}),
    };
  }

  if (params.attachment && params.attachment.length > 0) {
    body.attachment = params.attachment;
  }

  try {
    const response = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        accept: 'application/json',
        'content-type': 'application/json',
        'api-key': apiKey,
      },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      const errorText = await response.text();
      return {
        success: false,
        error: `Email delivery rejected by provider (${response.status}): ${errorText.slice(0, 200)}`,
      };
    }

    const data = (await response.json()) as { messageId?: string };
    return { success: true, messageId: data.messageId || 'accepted' };
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    return { success: false, error: `Email delivery request failed: ${errorMsg}` };
  }
}

