export function createInquiryReference(prefix: 'RFQ' | 'INQ' | 'HR'): string {
  return `${prefix}-${new Date().getUTCFullYear()}-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
}
