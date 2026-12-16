/** @vitest-environment jsdom */
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { SITE_CONFIG } from '@/config/site';
import { INITIAL_SITE_SETTINGS } from '@/lib/data/initial-data';
import { Navbar } from '@/components/organisms/Navbar';
import { Footer } from '@/components/organisms/Footer';
import { HarvestPharmaBanner } from '@/components/organisms/HarvestPharmaBanner';
import { ContactPageClient } from '@/app/(website)/contact/ContactPageClient';
import { AboutClient } from '@/app/(website)/about/AboutClient';
import { SupplyChainClient } from '@/app/(website)/supply-chain/SupplyChainClient';

vi.mock('next/navigation', () => ({
  usePathname: () => '/',
  useSearchParams: () => new URLSearchParams(),
}));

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

const DELTACHEM_FB = 'https://www.facebook.com/people/Deltachem/61592757665093/';
const DELTACHEM_LI = 'https://www.linkedin.com/company/delta-for-pharmaceutical-chemicals-deltachem/';
const HARVEST_FB = 'https://www.facebook.com/people/Harvest-pharma/61592903998227/';
const HARVEST_LI = 'https://www.linkedin.com/company/harvest-pharma/';

describe('DELTACHEM & Harvest Pharma Social Media Links', () => {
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

    HTMLDialogElement.prototype.showModal = vi.fn(function (this: HTMLDialogElement) {
      this.open = true;
    });
    HTMLDialogElement.prototype.close = vi.fn(function (this: HTMLDialogElement) {
      this.open = false;
    });
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('stores all four official social URLs in SITE_CONFIG and INITIAL_SITE_SETTINGS', () => {
    expect(SITE_CONFIG.socials.facebook).toBe(DELTACHEM_FB);
    expect(SITE_CONFIG.socials.linkedin).toBe(DELTACHEM_LI);
    expect(SITE_CONFIG.socials.harvestFacebook).toBe(HARVEST_FB);
    expect(SITE_CONFIG.socials.harvestLinkedin).toBe(HARVEST_LI);
    expect(INITIAL_SITE_SETTINGS.company_info.linkedin_url).toBe(DELTACHEM_LI);
  });

  it('renders DELTACHEM and Harvest Pharma social icons in Footer and DELTACHEM icons in Navbar', () => {
    const { unmount } = render(<Footer />);
    expect(screen.getByRole('link', { name: 'DELTACHEM on LinkedIn' }).getAttribute('href')).toBe(
      DELTACHEM_LI
    );
    expect(screen.getByRole('link', { name: 'DELTACHEM on Facebook' }).getAttribute('href')).toBe(
      DELTACHEM_FB
    );
    expect(
      screen.getByRole('link', { name: 'Harvest Pharma on LinkedIn' }).getAttribute('href')
    ).toBe(HARVEST_LI);
    expect(
      screen.getByRole('link', { name: 'Harvest Pharma on Facebook' }).getAttribute('href')
    ).toBe(HARVEST_FB);
    unmount();

    render(<Navbar />);
    expect(screen.getByRole('link', { name: 'DELTACHEM on LinkedIn' }).getAttribute('href')).toBe(
      DELTACHEM_LI
    );
    expect(screen.getByRole('link', { name: 'DELTACHEM on Facebook' }).getAttribute('href')).toBe(
      DELTACHEM_FB
    );
  });

  it('renders disambiguated DELTACHEM and Harvest Pharma social links on ContactPageClient and AboutClient', () => {
    const { unmount } = render(<ContactPageClient />);
    expect(screen.getByRole('link', { name: 'LinkedIn — DELTACHEM' }).getAttribute('href')).toBe(
      DELTACHEM_LI
    );
    expect(screen.getByRole('link', { name: 'Facebook — DELTACHEM' }).getAttribute('href')).toBe(
      DELTACHEM_FB
    );
    expect(
      screen.getByRole('link', { name: 'Harvest Pharma on LinkedIn' }).getAttribute('href')
    ).toBe(HARVEST_LI);
    expect(
      screen.getByRole('link', { name: 'Harvest Pharma on Facebook' }).getAttribute('href')
    ).toBe(HARVEST_FB);
    unmount();

    render(<AboutClient />);
    expect(screen.getByRole('link', { name: 'DELTACHEM on LinkedIn' }).getAttribute('href')).toBe(
      DELTACHEM_LI
    );
    expect(screen.getByRole('link', { name: 'DELTACHEM on Facebook' }).getAttribute('href')).toBe(
      DELTACHEM_FB
    );
    expect(
      screen.getByRole('link', { name: 'Harvest Pharma on LinkedIn' }).getAttribute('href')
    ).toBe(HARVEST_LI);
    expect(
      screen.getByRole('link', { name: 'Harvest Pharma on Facebook' }).getAttribute('href')
    ).toBe(HARVEST_FB);
  });

  it('renders Harvest Pharma social icons on HarvestPharmaBanner and SupplyChainClient', () => {
    const { unmount } = render(<HarvestPharmaBanner />);
    expect(
      screen.getByRole('link', { name: 'Harvest Pharma on LinkedIn' }).getAttribute('href')
    ).toBe(HARVEST_LI);
    expect(
      screen.getByRole('link', { name: 'Harvest Pharma on Facebook' }).getAttribute('href')
    ).toBe(HARVEST_FB);
    unmount();

    render(<SupplyChainClient />);
    expect(
      screen.getByRole('link', { name: 'Harvest Pharma on LinkedIn' }).getAttribute('href')
    ).toBe(HARVEST_LI);
    expect(
      screen.getByRole('link', { name: 'Harvest Pharma on Facebook' }).getAttribute('href')
    ).toBe(HARVEST_FB);
  });
});
