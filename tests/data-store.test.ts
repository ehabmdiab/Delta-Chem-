import { describe, it, expect } from 'vitest';
import { dataStore } from '@/lib/data/store';
import { INITIAL_PRODUCTS, INITIAL_SITE_SETTINGS, INITIAL_ARTICLES } from '@/lib/data/initial-data';
import { QUICK_TERMS } from '@/components/organisms/HeroCarousel';

describe('DataStore Repository Operations', () => {
  it('should store corrected founder name Dr. Abdelhamid Aboelala in initial settings and articles', () => {
    expect(INITIAL_SITE_SETTINGS.company_info.founder_ceo).toBe('Dr. Abdelhamid Aboelala');
    for (const art of INITIAL_ARTICLES) {
      expect(art.author).not.toContain('Aboelaly');
      expect(art.body).not.toContain('Aboelaly');
    }
  });

  it('should retrieve all 4 official sector categories in correct order', async () => {
    const categories = await dataStore.getCategories();
    expect(categories.map((c) => c.slug)).toEqual([
      'human-raw-materials',
      'veterinary-raw-materials',
      'cosmetics-raw-materials',
      'nutraceutical-raw-materials',
    ]);
    for (let i = 0; i < categories.length - 1; i++) {
      expect(categories[i].sort_order).toBeLessThanOrEqual(categories[i + 1].sort_order);
    }
  });

  it('should expose all 4 updated product lists + kept pre-design products with On request packing and edition-free grades', async () => {
    // 48 excipients + 3 kept pre-design human APIs = 51; 44 vet APIs; 36 cosmeceuticals; 38 nutraceuticals => 169 total
    expect(INITIAL_PRODUCTS).toHaveLength(169);

    const uniqueSlugs = new Set(INITIAL_PRODUCTS.map((p) => p.slug));
    const uniqueIds = new Set(INITIAL_PRODUCTS.map((p) => p.id));
    expect(uniqueSlugs.size).toBe(169);
    expect(uniqueIds.size).toBe(169);

    const expectedSectors: Record<
      string,
      { id: string; count: number; groupCount: number }
    > = {
      'human-raw-materials': { id: 'cat-human', count: 51, groupCount: 11 }, // 10 excipient function groups + Human APIs
      'veterinary-raw-materials': { id: 'cat-vet', count: 44, groupCount: 13 },
      'cosmetics-raw-materials': { id: 'cat-cosmetics', count: 36, groupCount: 8 },
      'nutraceutical-raw-materials': { id: 'cat-nutra', count: 38, groupCount: 8 },
    };

    const fixedEditionPattern = /\b(BP|USP|EP|CPV|BPV|FCC|CP)\s*(19|20)?\d{2}\b|\bUSP\s*3\d\b|\bEP\s*[4-9](\.\d)?\b/i;

    let countedTotal = 0;
    for (const [slug, { id: expectedId, count, groupCount }] of Object.entries(expectedSectors)) {
      const result = await dataStore.getProducts({ categorySlug: slug });
      expect(result.products).toHaveLength(count);
      countedTotal += result.products.length;

      const distinctGroups = new Set(result.products.map((p) => p.application));
      expect(distinctGroups.size).toBe(groupCount);

      for (const prod of result.products) {
        expect(prod.category_id).toBe(expectedId);
        expect(prod.packaging).toBe('On request');
        expect(prod.pharmacopoeia_standards?.trim().length).toBeGreaterThan(0);
        expect(fixedEditionPattern.test(prod.pharmacopoeia_standards ?? '')).toBe(false);
        expect(prod.application?.trim().length).toBeGreaterThan(0);
        expect(prod.name_ar?.trim().length).toBeGreaterThan(0);
      }
    }
    expect(countedTotal).toBe(169);
  });

  it('should match at least one product for every quick-search chip and support CAS number search', async () => {
    expect(QUICK_TERMS).toEqual([
      'Amoxicillin',
      'Paracetamol',
      'Tylosin Tartrate',
      'Ascorbic Acid',
      'Carbomer 940',
      'Lactose',
      'Doxycycline',
      'Amprolium',
      'Niacinamide',
      'Hyaluronic Acid',
      'Collagen',
    ]);

    for (const term of QUICK_TERMS) {
      const res = await dataStore.getProducts({ search: term });
      expect(res.products.length).toBeGreaterThanOrEqual(1);
    }

    const byCasExact = await dataStore.getProducts({ search: '103-90-2' });
    expect(byCasExact.products.some((p) => p.name === 'Paracetamol')).toBe(true);

    const byCasPrefixed = await dataStore.getProducts({ search: 'CAS 98-92-0' });
    expect(byCasPrefixed.products.some((p) => p.name.includes('Niacinamide'))).toBe(true);
  });

  it('should create and retrieve a new RFQ with generated reference number', async () => {
    const newRfq = await dataStore.createRFQ({
      company_name: 'Test Pharma Egypt',
      contact_person: 'Dr. Test',
      email: 'test@pharma.com.eg',
      phone: '+201003875503',
      product_id: null,
      product_name: 'Vitamin C (Ascorbic Acid, Sodium Ascorbate, coated 97%)',
      required_quantity: '200 kg',
      grade_spec: 'BP / USP / FCC',
      application: 'Nutraceutical formulation',
      target_delivery_date: null,
      additional_comments: 'Urgent quotation required',
    });

    expect(newRfq.reference_number).toMatch(/^RFQ-\d{4}-\d+/);
    expect(newRfq.status).toBe('new');

    const updated = await dataStore.updateRFQStatus(newRfq.id, 'under_review');
    expect(updated?.status).toBe('under_review');
  });
});
