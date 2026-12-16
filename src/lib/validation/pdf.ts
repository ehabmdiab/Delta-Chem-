import { PDFArray, PDFDict, PDFDocument, PDFName, PDFObject, PDFStream } from '@pdfme/pdf-lib';

export const MAX_CV_BYTES = 5 * 1024 * 1024; // 5 MB
const MAX_CV_PAGES = 50;
const PDF_SIGNATURE = [0x25, 0x50, 0x44, 0x46, 0x2d] as const; // "%PDF-"

const PROHIBITED_PDF_NAMES = new Set<string>([
  'JavaScript',
  'JS',
  'OpenAction',
  'AA',
  'Launch',
  'EmbeddedFiles',
  'EmbeddedFile',
  'Filespec',
  'RichMedia',
  'XFA',
  'SubmitForm',
  'ImportData',
]);

export type PdfBasicResult = { valid: true } | { valid: false; error: string };
export type PdfDocumentResult =
  | { valid: true; pageCount: number }
  | { valid: false; error: string };

function hasPdfSignature(bytes: Uint8Array): boolean {
  const limit = Math.min(bytes.length, 1024) - PDF_SIGNATURE.length;
  for (let i = 0; i <= limit; i++) {
    let matched = true;
    for (let j = 0; j < PDF_SIGNATURE.length; j++) {
      if (bytes[i + j] !== PDF_SIGNATURE[j]) {
        matched = false;
        break;
      }
    }
    if (matched) return true;
  }
  return false;
}

function normalizePdfName(name: PDFName): string {
  const decoded = name.decodeText();
  return decoded.startsWith('/') ? decoded.slice(1) : decoded;
}

function findProhibitedName(obj: PDFObject, visited: Set<PDFObject>): string | null {
  if (visited.has(obj)) return null;

  if (obj instanceof PDFName) {
    const clean = normalizePdfName(obj);
    return PROHIBITED_PDF_NAMES.has(clean) ? clean : null;
  }

  if (obj instanceof PDFDict) {
    visited.add(obj);
    for (const [key, value] of obj.entries()) {
      const keyName = normalizePdfName(key);
      if (PROHIBITED_PDF_NAMES.has(keyName)) {
        return keyName;
      }
      const nested = findProhibitedName(value, visited);
      if (nested) return nested;
    }
    return null;
  }

  if (obj instanceof PDFArray) {
    visited.add(obj);
    for (const item of obj.asArray()) {
      const nested = findProhibitedName(item, visited);
      if (nested) return nested;
    }
    return null;
  }

  if (obj instanceof PDFStream) {
    visited.add(obj);
    return findProhibitedName(obj.dict, visited);
  }

  return null;
}

/**
 * Validates file extension, size bounds, and optional leading bytes for `%PDF-`.
 * Never treats MIME type as sufficient validation.
 */
export function validatePdfBasic(
  file: { name: string; size: number },
  headerBytes?: Uint8Array
): PdfBasicResult {
  const trimmedName = file.name.trim();
  if (!trimmedName || !trimmedName.toLowerCase().endsWith('.pdf')) {
    return { valid: false, error: 'Please upload a valid .pdf file.' };
  }

  if (file.size <= 0) {
    return { valid: false, error: 'The uploaded PDF file is empty.' };
  }

  if (file.size > MAX_CV_BYTES) {
    return { valid: false, error: 'PDF file exceeds the 5 MB maximum size limit.' };
  }

  if (headerBytes !== undefined && !hasPdfSignature(headerBytes)) {
    return {
      valid: false,
      error: 'Invalid PDF file signature. Only genuine PDF documents are accepted.',
    };
  }

  return { valid: true };
}

/**
 * Full layered PDF structure & active-content validation using `@pdfme/pdf-lib`.
 * Rejects empty, oversized, spoofed, malformed, encrypted, or active-content PDFs.
 */
export async function validatePdfDocument(
  name: string,
  bytes: Uint8Array
): Promise<PdfDocumentResult> {
  const basic = validatePdfBasic(
    { name, size: bytes.byteLength },
    bytes.subarray(0, 1024)
  );
  if (!basic.valid) {
    return basic;
  }

  let doc: PDFDocument;
  try {
    doc = await PDFDocument.load(bytes, { throwOnInvalidObject: true });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message.toLowerCase() : '';
    if (msg.includes('encrypt') || msg.includes('password')) {
      return {
        valid: false,
        error: 'Encrypted or password-protected PDFs are not allowed. Please upload an unlocked PDF.',
      };
    }
    return {
      valid: false,
      error: 'The uploaded file is malformed or could not be parsed as a valid PDF.',
    };
  }

  const pageCount = doc.getPageCount();
  if (pageCount < 1) {
    return { valid: false, error: 'The uploaded PDF document contains no pages.' };
  }
  if (pageCount > MAX_CV_PAGES) {
    return {
      valid: false,
      error: `CV PDF exceeds the maximum allowed ${MAX_CV_PAGES} pages.`,
    };
  }

  const visited = new Set<PDFObject>();
  for (const [, pdfObject] of doc.context.enumerateIndirectObjects()) {
    const prohibited = findProhibitedName(pdfObject, visited);
    if (prohibited) {
      return {
        valid: false,
        error: `PDF rejected: prohibited active or embedded content (/${prohibited}) is not permitted.`,
      };
    }
  }

  return { valid: true, pageCount };
}

export function generateSafeCvFilename(applicantName: string, now: Date = new Date()): string {
  const slug = applicantName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  const year = String(now.getUTCFullYear());
  const month = String(now.getUTCMonth() + 1).padStart(2, '0');
  const day = String(now.getUTCDate()).padStart(2, '0');
  return `cv-${slug || 'applicant'}-${year}${month}${day}.pdf`;
}

