import { describe, expect, it } from 'vitest';
import { PDFDocument, PDFName, PDFString } from '@pdfme/pdf-lib';
import {
  MAX_CV_BYTES,
  generateSafeCvFilename,
  validatePdfBasic,
  validatePdfDocument,
} from '@/lib/validation/pdf';

async function createMinimalValidPdf(): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  doc.addPage([595, 842]);
  return doc.save();
}

describe('Layered PDF CV validation', () => {
  it('accepts a clean unencrypted PDF within size limits', async () => {
    const bytes = await createMinimalValidPdf();
    const result = await validatePdfDocument('resume.pdf', bytes);
    expect(result).toEqual({ valid: true, pageCount: 1 });
  });

  it('rejects non-.pdf extensions even with valid PDF bytes', async () => {
    const bytes = await createMinimalValidPdf();
    const result = await validatePdfDocument('resume.exe', bytes);
    expect(result.valid).toBe(false);
  });

  it('rejects empty files and files exceeding 5 MB', () => {
    const emptyRes = validatePdfBasic({ name: 'cv.pdf', size: 0 });
    expect(emptyRes.valid).toBe(false);

    const largeRes = validatePdfBasic({ name: 'cv.pdf', size: MAX_CV_BYTES + 1 });
    expect(largeRes.valid).toBe(false);
  });

  it('rejects disguised non-PDF content (PNG / plain text) renamed to .pdf', async () => {
    const pngBytes = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    const pngResult = await validatePdfDocument('fake-cv.pdf', pngBytes);
    expect(pngResult.valid).toBe(false);

    const textBytes = new TextEncoder().encode('Hello, not a real PDF document');
    const textResult = await validatePdfDocument('notes.pdf', textBytes);
    expect(textResult.valid).toBe(false);
  });

  it('rejects malformed PDFs that start with %PDF- signature', async () => {
    const malformed = new TextEncoder().encode('%PDF-1.7\n1 0 obj\n<< /Broken');
    const result = await validatePdfDocument('corrupt.pdf', malformed);
    expect(result.valid).toBe(false);
  });

  it('rejects PDFs containing JavaScript / OpenAction triggers', async () => {
    const doc = await PDFDocument.create();
    doc.addPage([595, 842]);
    const jsAction = doc.context.obj({
      Type: PDFName.of('Action'),
      S: PDFName.of('JavaScript'),
      JS: PDFString.of('app.alert("xss")'),
    });
    doc.catalog.set(PDFName.of('OpenAction'), jsAction);
    const bytes = await doc.save();

    const result = await validatePdfDocument('malicious-js.pdf', bytes);
    expect(result.valid).toBe(false);
    if (!result.valid) {
      expect(result.error).toContain('prohibited');
    }
  });

  it('rejects PDFs containing Launch actions or EmbeddedFiles', async () => {
    const docLaunch = await PDFDocument.create();
    docLaunch.addPage([595, 842]);
    docLaunch.catalog.set(
      PDFName.of('OpenAction'),
      docLaunch.context.obj({
        S: PDFName.of('Launch'),
        F: PDFString.of('cmd.exe'),
      })
    );
    const launchResult = await validatePdfDocument('launch.pdf', await docLaunch.save());
    expect(launchResult.valid).toBe(false);

    const docEmbedded = await PDFDocument.create();
    docEmbedded.addPage([595, 842]);
    await docEmbedded.attach(new Uint8Array([1, 2, 3, 4]), 'payload.txt', {
      mimeType: 'text/plain',
      description: 'Embedded test payload',
    });
    const embeddedResult = await validatePdfDocument('embedded.pdf', await docEmbedded.save());
    expect(embeddedResult.valid).toBe(false);
  });

  it('generates sanitized ASCII attachment filenames for HR', () => {
    const fixedDate = new Date('2026-12-16T00:00:00Z');
    expect(generateSafeCvFilename('Ahmed Hassan / Cairo', fixedDate)).toBe(
      'cv-ahmed-hassan-cairo-20261216.pdf'
    );
    expect(generateSafeCvFilename('../../evil.exe', fixedDate)).toBe(
      'cv-evil-exe-20261216.pdf'
    );
    expect(generateSafeCvFilename('أحمد', fixedDate)).toBe('cv-applicant-20261216.pdf');
  });
});

