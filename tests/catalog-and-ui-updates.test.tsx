/** @vitest-environment jsdom */
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { HeroCarousel, QUICK_TERMS } from '@/components/organisms/HeroCarousel';
import {
  ArshineProductCarousel,
  PRE_DESIGN_SECTORS,
} from '@/components/organisms/ArshineProductCarousel';
import { ProductCard } from '@/components/molecules/ProductCard';
import { ProductFilterPanel } from '@/components/organisms/ProductFilterPanel';
import { DivisionPageClient } from '@/app/(website)/divisions/[slug]/DivisionPageClient';
import { ProductDetailPageClient } from '@/app/(website)/products/[slug]/ProductDetailPageClient';
import { LiveStatsCounter } from '@/components/molecules/LiveStatsCounter';
import { ArticleCard } from '@/components/molecules/ArticleCard';
import { HomeSectionsClient } from '@/components/organisms/HomeSectionsClient';
import { QualityClient } from '@/app/(website)/quality-regulatory/QualityClient';
import { INITIAL_CATEGORIES, INITIAL_PRODUCTS, INITIAL_ARTICLES } from '@/lib/data/initial-data';

vi.mock('next/navigation', () => ({
  usePathname: () => '/products',
  useSearchParams: () => new URLSearchParams(),
  useRouter: () => ({
    push: vi.fn(),
    refresh: vi.fn(),
  }),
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

describe('Founder Spelling, Quick Chips, Pre-Design Sectors, CAS Cards & Function Group Filters', () => {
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

  it('displays Dr. Abdelhamid Aboelala across LiveStatsCounter, HomeSectionsClient, QualityClient, and ArticleCard', () => {
    const { unmount: unmountStats } = render(<LiveStatsCounter />);
    expect(screen.getByText(/Dr\. Abdelhamid Aboelala/)).toBeTruthy();
    unmountStats();

    const { unmount: unmountHome } = render(<HomeSectionsClient articles={INITIAL_ARTICLES} />);
    expect(screen.getAllByText(/Dr\. Abdelhamid Aboelala/).length).toBeGreaterThanOrEqual(2);
    unmountHome();

    const { unmount: unmountQuality } = render(<QualityClient />);
    expect(screen.getByText(/Dr\. Abdelhamid Aboelala/)).toBeTruthy();
    unmountQuality();

    render(<ArticleCard article={INITIAL_ARTICLES[0]} />);
    expect(screen.getByText('Dr. Abdelhamid Aboelala')).toBeTruthy();
  });

  it('renders all 11 extended quick-search chips in HeroCarousel', () => {
    render(<HeroCarousel />);
    for (const term of QUICK_TERMS) {
      expect(screen.getByRole('button', { name: term })).toBeTruthy();
    }
  });

  it('retains all 16 pre-design products on ArshineProductCarousel with On request packing and edition-free standards', () => {
    const totalSamples = PRE_DESIGN_SECTORS.reduce((acc, s) => acc + s.samples.length, 0);
    expect(totalSamples).toBe(16);

    for (const sector of PRE_DESIGN_SECTORS) {
      for (const sample of sector.samples) {
        expect(sample.packing).toBe('On request');
        expect(sample.standard).not.toMatch(/20\d{2}|USP3\d/i);
      }
    }

    render(<ArshineProductCarousel />);
    expect(screen.getByText('Amoxicillin Trihydrate')).toBeTruthy();
    expect(screen.getByText('Paracetamol')).toBeTruthy();
    expect(screen.getByText('Tylosin Tartrate')).toBeTruthy();
    expect(screen.getByText('Carbomer 940 / 934 / 980')).toBeTruthy();
    expect(screen.getByText('Ascorbic Acid (Vitamin C)')).toBeTruthy();
  });

  it('renders Standard, Packing (On request), Group, and optional CAS field on ProductCard and ProductDetailPageClient', () => {
    const withCas = INITIAL_PRODUCTS.find((p) => p.cas_number !== null);
    const withoutCas = INITIAL_PRODUCTS.find((p) => p.cas_number === null);
    expect(withCas).toBeDefined();
    expect(withoutCas).toBeDefined();
    if (!withCas || !withoutCas) return;

    const { unmount } = render(<ProductCard product={withCas} />);
    expect(screen.getByText('Standard:')).toBeTruthy();
    expect(screen.getByText('Packing:')).toBeTruthy();
    expect(screen.getByText('On request')).toBeTruthy();
    expect(screen.getByText('Group:')).toBeTruthy();
    expect(screen.getByText('CAS:')).toBeTruthy();
    expect(screen.getByText(withCas.cas_number!)).toBeTruthy();
    unmount();

    const { unmount: unmountNoCas } = render(<ProductCard product={withoutCas} />);
    expect(screen.getByText('Standard:')).toBeTruthy();
    expect(screen.getByText('On request')).toBeTruthy();
    expect(screen.queryByText('CAS:')).toBeNull();
    unmountNoCas();

    render(<ProductDetailPageClient product={withCas} />);
    expect(screen.getByText('Available Grades / Standard')).toBeTruthy();
    expect(screen.getByText('CAS Number')).toBeTruthy();
  });

  it('filters segment product lines by Function Group / Class pills and by CAS number in DivisionPageClient & ProductFilterPanel', () => {
    const vetCategory = INITIAL_CATEGORIES.find((c) => c.id === 'cat-vet')!;
    const vetProducts = INITIAL_PRODUCTS.filter((p) => p.category_id === 'cat-vet');

    const { unmount } = render(
      <DivisionPageClient category={vetCategory} products={vetProducts} />
    );

    expect(screen.getByText(/Showing 24 of 44 raw materials/)).toBeTruthy();

    const macrolidesChip = screen.getByRole('button', { name: 'Macrolides (4)' });
    fireEvent.click(macrolidesChip);
    expect(screen.getByText(/Showing 4 of 4 raw materials/)).toBeTruthy();

    const anticoccidialsChip = screen.getByRole('button', { name: 'Anticoccidials (4)' });
    fireEvent.click(anticoccidialsChip);
    expect(screen.getByText('Amprolium HCl')).toBeTruthy();
    unmount();

    render(<ProductFilterPanel initialProducts={INITIAL_PRODUCTS} categories={INITIAL_CATEGORIES} />);
    const searchInput = screen.getByPlaceholderText(
      /Search by product name, CAS number, function group, or available grades/i
    );
    fireEvent.change(searchInput, { target: { value: '64044-51-5' } });
    expect(
      screen.getByText('Lactose Monohydrate (milled, sieved, spray-dried, anhydrous)')
    ).toBeTruthy();
  });
});
