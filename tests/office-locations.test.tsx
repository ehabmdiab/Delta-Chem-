/** @vitest-environment jsdom */
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { ContactPageClient } from '@/app/(website)/contact/ContactPageClient';
import { metadata as contactMetadata } from '@/app/(website)/contact/page';
import { AboutClient } from '@/app/(website)/about/AboutClient';
import { sendRfqNotification } from '@/lib/email/rfq-notifier';
import { INITIAL_RFQS } from '@/lib/data/initial-data';

vi.mock('next/image', () => ({
  default: ({
    priority: _priority,
    fetchPriority: _fetchPriority,
    fill: _fill,
    src,
    alt = '',
    ...props
  }: React.ImgHTMLAttributes<HTMLImageElement> & {
    priority?: boolean;
    fetchPriority?: string;
    fill?: boolean;
  }) => {
    void _priority;
    void _fetchPriority;
    void _fill;
    return React.createElement('img', {
      src: typeof src === 'string' ? src : '',
      alt,
      ...props,
    });
  },
}));

class MockIntersectionObserver implements IntersectionObserver {
  readonly root: Element | Document | null = null;
  readonly rootMargin: string = '0px';
  readonly thresholds: ReadonlyArray<number> = [0];

  disconnect(): void {}
  observe(): void {}
  takeRecords(): IntersectionObserverEntry[] {
    return [];
  }
  unobserve(): void {}
}

describe('Office Locations & Maps Coverage', () => {
  beforeEach(() => {
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      value: vi.fn((query: string): MediaQueryList => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(() => false),
      })),
    });

    Object.defineProperty(window, 'IntersectionObserver', {
      writable: true,
      value: MockIntersectionObserver,
    });
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('exposes both Cairo Head Office and 10th of Ramadan HQ & Warehouse in Contact metadata', () => {
    expect(String(contactMetadata.description)).toContain('64 Abdel Aziz Hegazy');
    expect(String(contactMetadata.description)).toContain('Block 3L06, Al Tajamouat Industrial Park');
    expect(String(contactMetadata.description)).toContain('055 4334141');
  });

  it('renders both office locations and interactive Google Maps embeds on ContactPageClient', () => {
    render(<ContactPageClient />);

    expect(
      screen.getAllByText(/64 Abdel Aziz Hegazy Street, El Togarieen, Gesr El-Suez, Cairo, Egypt/i)
        .length
    ).toBeGreaterThanOrEqual(2);
    expect(
      screen.getAllByText(/Block 3L06, Al Tajamouat Industrial Park/i).length
    ).toBeGreaterThanOrEqual(2);

    expect(screen.getAllByRole('link', { name: '055 4334141' }).length).toBeGreaterThanOrEqual(2);
    expect(screen.getAllByRole('link', { name: '055 4334142' }).length).toBeGreaterThanOrEqual(2);
    expect(screen.getAllByRole('link', { name: '055 4334141' }).length).toBeGreaterThanOrEqual(2);
    expect(screen.getAllByRole('link', { name: '055 4334142' }).length).toBeGreaterThanOrEqual(2);
    expect(screen.getByRole('link', { name: 'sales@deltachem.com.eg' })).toBeTruthy();

    const cairoMapIframe = screen.getByTitle('DELTACHEM Cairo Head Office Map');
    expect(cairoMapIframe.getAttribute('src')).toContain('64+Abdel+Aziz+Hegazy+Street');

    const ramadanMapIframe = screen.getByTitle(
      'DELTACHEM Headquarters & Warehouse — 10th of Ramadan City Map'
    );
    expect(ramadanMapIframe.getAttribute('src')).toContain('Al+Tajamouat+Industrial+Park');

    const cairoDirectLink = screen.getByRole('link', {
      name: 'Open in Google Maps — Cairo Head Office',
    });
    expect(cairoDirectLink.getAttribute('href')).toContain('64+Abdel+Aziz+Hegazy+Street');

    const ramadanDirectLink = screen.getByRole('link', {
      name: 'Open in Google Maps — Headquarters & Warehouse — 10th of Ramadan City',
    });
    expect(ramadanDirectLink.getAttribute('href')).toContain('10th+of+Ramadan+City');

    const scopeSelect = screen.getByRole('combobox') as HTMLSelectElement;
    expect(
      screen.getByRole('option', { name: 'Foreign / International Suppliers & Procurement' })
    ).toBeTruthy();
    fireEvent.change(scopeSelect, { target: { value: 'principal_agency' } });
    expect(
      screen.getByText(/Routed to Foreign Suppliers & Procurement:/i).textContent
    ).toContain('purchase@deltachem.com.eg, hamid@deltachem.com.eg');
  });

  it('renders both Cairo Head Office and Headquarters & Warehouse on AboutClient', () => {
    render(<AboutClient />);

    expect(screen.getByText('Cairo Head Office')).toBeTruthy();
    expect(
      screen.getByText(/64 Abdel Aziz Hegazy Street, El Togarieen, Gesr El-Suez, Cairo, Egypt/i)
    ).toBeTruthy();
    expect(screen.getAllByText(/055 4334141 \/ 055 4334142/).length).toBeGreaterThanOrEqual(2);
    expect(screen.getByText(/01003875503 \/ 01210110609/)).toBeTruthy();
    expect(screen.getByText('sales@deltachem.com.eg')).toBeTruthy();

    expect(screen.getByText('Headquarters & Warehouse')).toBeTruthy();
    expect(
      screen.getByText(/Block 3L06, Al Tajamouat Industrial Park/i)
    ).toBeTruthy();
    expect(screen.getAllByText(/055 4334141 \/ 055 4334142/).length).toBeGreaterThanOrEqual(2);
  });

  it('dispatches RFQ notification cleanly via Brevo when configured', async () => {
    const prevKey = process.env.BREVO_API_KEY;
    const prevFetch = globalThis.fetch;
    process.env.BREVO_API_KEY = 'xkeysib-test-key';
    globalThis.fetch = vi.fn<typeof fetch>().mockImplementation(
      async () =>
        new Response(JSON.stringify({ messageId: '<rfq-ok@brevo>' }), {
          status: 201,
          headers: { 'content-type': 'application/json' },
        })
    );
    try {
      const result = await sendRfqNotification(INITIAL_RFQS[0]);
      expect(result.success).toBe(true);
    } finally {
      if (prevKey === undefined) delete process.env.BREVO_API_KEY;
      else process.env.BREVO_API_KEY = prevKey;
      globalThis.fetch = prevFetch;
    }
  });
});
