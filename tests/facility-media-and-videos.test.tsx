/** @vitest-environment jsdom */
import React from 'react';
import fs from 'node:fs';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { HeroCarousel } from '@/components/organisms/HeroCarousel';
import { HomeAbout } from '@/components/organisms/HomeAbout';
import { ArshineProductCarousel } from '@/components/organisms/ArshineProductCarousel';
import { FeaturedProductsRail } from '@/components/organisms/FeaturedProductsRail';
import { CommercialModelSwitcher } from '@/components/organisms/CommercialModelSwitcher';
import { WarehouseTelemetryCard } from '@/components/organisms/WarehouseTelemetryCard';
import { HomeSectionsClient } from '@/components/organisms/HomeSectionsClient';
import { HarvestPharmaBanner } from '@/components/organisms/HarvestPharmaBanner';
import { AboutClient } from '@/app/(website)/about/AboutClient';
import { SupplyChainClient } from '@/app/(website)/supply-chain/SupplyChainClient';
import { ContactPageClient } from '@/app/(website)/contact/ContactPageClient';
import { QualityClient } from '@/app/(website)/quality-regulatory/QualityClient';
import { ServicesClient } from '@/app/(website)/services/ServicesClient';
import { PartnersClient } from '@/app/(website)/partners/PartnersClient';
import { IndustriesClient } from '@/app/(website)/industries/IndustriesClient';
import { InsightsPageClient } from '@/app/(website)/insights/InsightsPageClient';
import { RequestQuotePageClient } from '@/app/(website)/request-a-quote/RequestQuotePageClient';
import {
  INITIAL_ARTICLES,
  INITIAL_PRODUCTS,
  INITIAL_SUPPLIERS,
} from '@/lib/data/initial-data';

let mockReduceMotion = false;

vi.mock('motion/react', async (importOriginal) => {
  const actual = await importOriginal<typeof import('motion/react')>();
  return {
    ...actual,
    useReducedMotion: () => mockReduceMotion,
  };
});

vi.mock('next/navigation', () => ({
  usePathname: () => '/',
  useSearchParams: () => new URLSearchParams(),
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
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

const PUBLIC_DIR = path.resolve(process.cwd(), 'public');

const REQUIRED_ASSETS = [
  // Replaced placeholder images + new real facility photos
  'images/bg-cairo-dusk.jpg',
  'images/deltachem-raw-drums.jpg',
  'images/deltachem-supply-logistics.jpg',
  'images/deltachem-global-shipping.jpg',
  'images/harvest-warehouse-1.webp',
  'images/harvest-warehouse-2.jpg',
  'images/deltachem-harvest-building.jpg',
  'images/deltachem-harvest-facade.jpg',
  'images/deltachem-harvest-entrance.jpg',
  'images/deltachem-delivery-fleet.jpg',
  'images/deltachem-founder-office.jpg',
  'images/deltachem-formulations.jpg',
  'images/harvest-quarantine-zone.jpg',
  // Video posters
  'images/poster-harvest-promo.jpg',
  'images/poster-harvest-drone.jpg',
  'images/poster-pharmaconex.jpg',
  'images/poster-deltachem-overview.jpg',
  'images/poster-storage-conditions.jpg',
  'images/poster-3pl-partner.jpg',
  'images/poster-receiving-dispatch.jpg',
  'images/poster-safety-quality.jpg',
  // Videos
  'videos/harvest-pharma-promo.mp4',
  'videos/deltachem-harvest-drone.mp4',
  'videos/deltachem-pharmaconex.mp4',
  'videos/deltachem-overview.mp4',
  'videos/harvest-storage-conditions.mp4',
  'videos/harvest-3pl-partner.mp4',
  'videos/harvest-receiving-dispatch.mp4',
  'videos/harvest-safety-quality.mp4',
  // WebVTT captions
  'videos/harvest-pharma-promo.vtt',
  'videos/deltachem-harvest-drone.vtt',
  'videos/deltachem-pharmaconex.vtt',
  'videos/deltachem-overview.vtt',
  'videos/harvest-storage-conditions.vtt',
  'videos/harvest-3pl-partner.vtt',
  'videos/harvest-receiving-dispatch.vtt',
  'videos/harvest-safety-quality.vtt',
];

function mockMatchMedia(prefersReducedMotion: boolean): void {
  mockReduceMotion = prefersReducedMotion;
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: vi.fn((query: string): MediaQueryList => ({
      matches: prefersReducedMotion && query.includes('prefers-reduced-motion'),
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(() => false),
    })),
  });
}

function collectBackgroundVideoSources(container: HTMLElement): string[] {
  const videos = Array.from(container.querySelectorAll('video'));
  const sources: string[] = [];
  for (const video of videos) {
    expect(video.hasAttribute('controls')).toBe(false);
    expect(video.hasAttribute('autoplay')).toBe(true);
    expect(video.hasAttribute('loop')).toBe(true);
    expect(video.muted).toBe(true);
    expect(video.hasAttribute('playsinline')).toBe(true);
    expect(Number(video.getAttribute('width'))).toBeGreaterThan(0);
    expect(Number(video.getAttribute('height'))).toBeGreaterThan(0);
    expect(video.getAttribute('poster')).toBeTruthy();
    const source = video.querySelector('source');
    expect(source).not.toBeNull();
    if (source) {
      expect(source.getAttribute('type')).toBe('video/mp4');
      sources.push(source.getAttribute('src') ?? '');
    }
  }
  return sources;
}

describe('Real DELTACHEM & Harvest Building Media & Autoplay Background Videos', () => {
  beforeEach(() => {
    mockMatchMedia(false);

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

  it('verifies every real image, video, poster, and WebVTT caption file exists on disk and is non-empty', () => {
    for (const rel of REQUIRED_ASSETS) {
      const fullPath = path.join(PUBLIC_DIR, rel);
      expect(fs.existsSync(fullPath)).toBe(true);
      expect(fs.statSync(fullPath).size).toBeGreaterThan(0);
    }
  });

  it('renders zero foreground <video controls> players across every component and page', () => {
    const views = [
      <HeroCarousel key="hero" />,
      <HomeAbout key="home-about" />,
      <ArshineProductCarousel key="sectors" />,
      <FeaturedProductsRail key="featured" products={INITIAL_PRODUCTS.slice(0, 4)} />,
      <CommercialModelSwitcher key="models" />,
      <WarehouseTelemetryCard key="telemetry" />,
      <HomeSectionsClient key="home-sections" articles={INITIAL_ARTICLES.slice(0, 3)} />,
      <HarvestPharmaBanner key="banner" />,
      <AboutClient key="about" />,
      <SupplyChainClient key="supply" />,
      <ContactPageClient key="contact" />,
      <QualityClient key="quality" />,
      <ServicesClient key="services" />,
      <PartnersClient key="partners" suppliers={INITIAL_SUPPLIERS} />,
      <IndustriesClient key="industries" />,
      <InsightsPageClient key="insights" articles={INITIAL_ARTICLES.slice(0, 3)} />,
      <RequestQuotePageClient key="rfq" products={INITIAL_PRODUCTS.slice(0, 4)} />,
    ];

    for (const view of views) {
      const { container, unmount } = render(view);
      expect(container.querySelectorAll('video[controls]')).toHaveLength(0);
      unmount();
    }
  });

  it('preserves pure colored/gradient backgrounds without photo or video layers on all originally colored sections', () => {
    const coloredOnlySectionViews = [
      { element: <HomeAbout />, labels: ['About'] },
      { element: <FeaturedProductsRail products={INITIAL_PRODUCTS.slice(0, 4)} />, labels: ['Featured'] },
      { element: <HomeSectionsClient articles={INITIAL_ARTICLES.slice(0, 3)} />, labels: ['Quality', 'Insights'] },
      { element: <AboutClient />, labels: ['Leadership', 'Principles', 'Head Office'] },
      { element: <ContactPageClient />, labels: ['Contact', 'Maps & Locations'] },
      { element: <SupplyChainClient />, labels: ['Facilities', 'Climate Zones'] },
      { element: <QualityClient />, labels: ['Governance', 'Dossiers'] },
      { element: <ServicesClient />, labels: ['Models'] },
      { element: <PartnersClient suppliers={INITIAL_SUPPLIERS} />, labels: ['Advantages'] },
      { element: <IndustriesClient />, labels: ['Human', 'Veterinary', 'Nutraceuticals'] },
    ];

    for (const { element, labels } of coloredOnlySectionViews) {
      const { container, unmount } = render(element);
      for (const label of labels) {
        const section = container.querySelector(`section[data-snap-label="${label}"]`);
        expect(section).not.toBeNull();
        const bgLayer = section?.querySelector(':scope > div.-z-10');
        expect(bgLayer).toBeNull();
      }
      unmount();
    }

    const { container: bannerContainer, unmount: uBanner } = render(<HarvestPharmaBanner />);
    expect(bannerContainer.querySelectorAll('video')).toHaveLength(0);
    expect(bannerContainer.querySelector('section > div.-z-10')).toBeNull();
    uBanner();

    const { container: insightsContainer, unmount: uInsights } = render(
      <InsightsPageClient articles={INITIAL_ARTICLES.slice(0, 3)} />
    );
    expect(insightsContainer.querySelectorAll('video')).toHaveLength(0);
    expect(insightsContainer.querySelectorAll('img')).toHaveLength(0);
    uInsights();

    const { container: rfqContainer } = render(
      <RequestQuotePageClient products={INITIAL_PRODUCTS.slice(0, 4)} />
    );
    expect(rfqContainer.querySelectorAll('video')).toHaveLength(0);
    expect(rfqContainer.querySelectorAll('img')).toHaveLength(0);
  });

  it('replaces backgrounds only on originally media-backed Home sections', () => {
    const { container: heroContainer, unmount: uHero } = render(<HeroCarousel />);
    expect(collectBackgroundVideoSources(heroContainer)).toEqual([
      '/videos/harvest-storage-conditions.mp4',
    ]);
    uHero();

    const { container: sectorsContainer, unmount: uSectors } = render(<ArshineProductCarousel />);
    expect(collectBackgroundVideoSources(sectorsContainer)).toEqual([]);
    expect(
      Array.from(sectorsContainer.querySelectorAll('img')).map((i) => i.getAttribute('src'))
    ).toContain('/images/deltachem-raw-drums.jpg');
    uSectors();

    const { container: modelsContainer, unmount: uModels } = render(<CommercialModelSwitcher />);
    expect(collectBackgroundVideoSources(modelsContainer)).toEqual([]);
    expect(
      Array.from(modelsContainer.querySelectorAll('img')).map((i) => i.getAttribute('src'))
    ).toContain('/images/deltachem-global-shipping.jpg');
    uModels();

    const { container: telemetryContainer, unmount: uTelemetry } = render(
      <WarehouseTelemetryCard />
    );
    expect(collectBackgroundVideoSources(telemetryContainer)).toEqual([
      '/videos/harvest-pharma-promo.mp4',
    ]);
    uTelemetry();

    const { container: homeSectionsContainer } = render(
      <HomeSectionsClient articles={INITIAL_ARTICLES.slice(0, 3)} />
    );
    expect(collectBackgroundVideoSources(homeSectionsContainer)).toEqual([]);
    const contactSection = homeSectionsContainer.querySelector(
      'section[data-snap-label="Contact"]'
    );
    expect(contactSection?.querySelector('img')?.getAttribute('src')).toBe(
      '/images/bg-cairo-dusk.jpg'
    );
  });

  it('renders section-matched autoplay videos and real photos only on originally media-backed sub-page sections', () => {
    const { container: aboutPage, unmount: u1 } = render(<AboutClient />);
    expect(collectBackgroundVideoSources(aboutPage)).toEqual([
      '/videos/deltachem-overview.mp4',
      '/videos/harvest-pharma-promo.mp4',
    ]);
    expect(
      aboutPage.querySelector('section[data-snap-label="Partner"] img')?.getAttribute('src')
    ).toBe('/images/deltachem-harvest-facade.jpg');
    u1();

    const { container: supplyPage, unmount: u2 } = render(<SupplyChainClient />);
    expect(collectBackgroundVideoSources(supplyPage)).toEqual([
      '/videos/deltachem-harvest-drone.mp4',
      '/videos/harvest-receiving-dispatch.mp4',
    ]);
    u2();

    const { container: qualityPage, unmount: u3 } = render(<QualityClient />);
    expect(collectBackgroundVideoSources(qualityPage)).toEqual([
      '/videos/harvest-safety-quality.mp4',
    ]);
    expect(
      qualityPage.querySelector('section[data-snap-label="Protocol"] img')?.getAttribute('src')
    ).toBe('/images/harvest-warehouse-2.jpg');
    u3();

    const { container: servicesPage, unmount: u4 } = render(<ServicesClient />);
    expect(collectBackgroundVideoSources(servicesPage)).toEqual([
      '/videos/harvest-3pl-partner.mp4',
    ]);
    expect(
      servicesPage.querySelector('section[data-snap-label="Capabilities"] img')?.getAttribute('src')
    ).toBe('/images/deltachem-delivery-fleet.jpg');
    expect(
      servicesPage.querySelector('section[data-snap-label="Inquire"] img')?.getAttribute('src')
    ).toBe('/images/bg-cairo-dusk.jpg');
    u4();

    const { container: partnersPage, unmount: u5 } = render(
      <PartnersClient suppliers={INITIAL_SUPPLIERS} />
    );
    expect(collectBackgroundVideoSources(partnersPage)).toEqual([
      '/videos/deltachem-pharmaconex.mp4',
    ]);
    expect(
      partnersPage.querySelector('section[data-snap-label="Network"] img')?.getAttribute('src')
    ).toBe('/images/deltachem-supply-logistics.jpg');
    expect(
      partnersPage.querySelector('section[data-snap-label="Criteria"] img')?.getAttribute('src')
    ).toBe('/images/deltachem-global-shipping.jpg');
    u5();

    const { container: industriesPage, unmount: u6 } = render(<IndustriesClient />);
    expect(collectBackgroundVideoSources(industriesPage)).toEqual([
      '/videos/harvest-storage-conditions.mp4',
    ]);
    expect(
      industriesPage.querySelector('section[data-snap-label="Cosmetics"] img')?.getAttribute('src')
    ).toBe('/images/deltachem-formulations.jpg');
    u6();

    const { container: contactPage } = render(<ContactPageClient />);
    expect(collectBackgroundVideoSources(contactPage)).toEqual([
      '/videos/deltachem-harvest-drone.mp4',
    ]);
  });

  it('never places two background videos on directly adjacent sections across any page', () => {
    const assertNoAdjacentVideoSections = (element: React.ReactElement) => {
      const { container, unmount } = render(element);
      const topSections = Array.from(container.querySelectorAll('section'));
      for (let i = 1; i < topSections.length; i++) {
        const prevHasVideo = topSections[i - 1].querySelector('video') !== null;
        const currHasVideo = topSections[i].querySelector('video') !== null;
        expect(prevHasVideo && currHasVideo).toBe(false);
      }
      unmount();
    };

    assertNoAdjacentVideoSections(
      <>
        <HeroCarousel />
        <HomeAbout />
        <ArshineProductCarousel />
        <FeaturedProductsRail products={INITIAL_PRODUCTS.slice(0, 4)} />
        <CommercialModelSwitcher />
        <WarehouseTelemetryCard />
        <HomeSectionsClient articles={INITIAL_ARTICLES.slice(0, 3)} />
      </>
    );
    assertNoAdjacentVideoSections(<AboutClient />);
    assertNoAdjacentVideoSections(<SupplyChainClient />);
    assertNoAdjacentVideoSections(<QualityClient />);
    assertNoAdjacentVideoSections(<ServicesClient />);
    assertNoAdjacentVideoSections(<PartnersClient suppliers={INITIAL_SUPPLIERS} />);
    assertNoAdjacentVideoSections(<IndustriesClient />);
    assertNoAdjacentVideoSections(<ContactPageClient />);
  });

  it('falls back to static background images when prefers-reduced-motion is enabled', () => {
    mockMatchMedia(true);

    const { container: heroReduced, unmount: u1 } = render(<HeroCarousel />);
    expect(heroReduced.querySelectorAll('video')).toHaveLength(0);
    expect(
      Array.from(heroReduced.querySelectorAll('img')).map((i) => i.getAttribute('src'))
    ).toContain('/images/deltachem-raw-drums.jpg');
    u1();

    const { container: supplyReduced } = render(<SupplyChainClient />);
    expect(supplyReduced.querySelectorAll('video')).toHaveLength(0);
    const supplyImgs = Array.from(supplyReduced.querySelectorAll('img')).map((i) =>
      i.getAttribute('src')
    );
    expect(supplyImgs).toContain('/images/deltachem-harvest-building.jpg');
    expect(supplyImgs).toContain('/images/deltachem-delivery-fleet.jpg');
  });
});
