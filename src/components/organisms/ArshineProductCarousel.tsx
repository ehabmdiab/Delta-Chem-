'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/atoms/Button';
import { RfqModal } from '@/components/molecules/RfqModal';
import { SectionShell } from '@/components/molecules/SectionShell';
import { SectionHeader } from '@/components/molecules/SectionHeader';
import { useLanguage } from '@/components/providers/LanguageContext';
import { Pill, ShieldCheck, Sparkles, HeartPulse, ArrowRight } from 'lucide-react';

interface SectorCardData {
  id: string;
  titleEn: string;
  titleAr: string;
  slug: string;
  descEn: string;
  descAr: string;
  standards: string;
  Icon: React.ComponentType<{ className?: string }>;
  groups: string[];
  samples: { name: string; standard: string; packing: string }[];
}

export const PRE_DESIGN_SECTORS: SectorCardData[] = [
  {
    id: 'human',
    titleEn: 'Human Pharmaceutical Raw Materials',
    titleAr: 'الخامات البشرية والسواغات الدوائية',
    slug: 'human-raw-materials',
    descEn: 'Pharmaceutical excipients across 10 function groups alongside core human APIs.',
    descAr: 'سواغات دوائية عبر ١٠ مجموعات وظيفية إلى جانب المواد الفعالة البشرية المعتمدة.',
    standards: 'USP • BP • EP • JP',
    Icon: Pill,
    groups: ['Fillers & diluents', 'Binders', 'Disintegrants', 'Coating & capsules', 'Liquid & semi-solid bases'],
    samples: [
      { name: 'Amoxicillin Trihydrate', standard: 'USP / BP / EP', packing: 'On request' },
      { name: 'Paracetamol', standard: 'BP / USP / EP', packing: 'On request' },
      { name: 'Azithromycin Dihydrate', standard: 'USP / BP / EP', packing: 'On request' },
      { name: 'MCC PH 101 / 102 / 112 / 200', standard: 'USP / EP / JP', packing: 'On request' },
    ],
  },
  {
    id: 'veterinary',
    titleEn: 'Veterinary Raw Materials',
    titleAr: 'الخامات البيطرية',
    slug: 'veterinary-raw-materials',
    descEn: '44 veterinary API lines across 13 therapeutic classes for livestock, poultry, and aquaculture.',
    descAr: '٤٤ خط خامات بيطرية مصنفة ضمن ١٣ مجموعة علاجية للدواجن والثروة الحيوانية.',
    standards: 'CVP • BPvet • USP • EP',
    Icon: ShieldCheck,
    groups: ['Macrolides', 'Fluoroquinolones', 'Tetracyclines', 'Anticoccidials', 'Antiparasitics'],
    samples: [
      { name: 'Tylosin Tartrate', standard: 'CVP / BPvet', packing: 'On request' },
      { name: 'Enrofloxacin (base, HCl)', standard: 'CVP / USP', packing: 'On request' },
      { name: 'Florfenicol', standard: 'CVP / USP', packing: 'On request' },
      { name: 'Oxytetracycline (base, HCl, dihydrate)', standard: 'CVP / BP / EP', packing: 'On request' },
    ],
  },
  {
    id: 'cosmetics',
    titleEn: 'Cosmetics Raw Materials',
    titleAr: 'خامات مستحضرات التجميل',
    slug: 'cosmetics-raw-materials',
    descEn: '36 cosmeceutical ingredient lines across 8 function groups: hero actives, UV filters, and bases.',
    descAr: '٣٦ خط خامات تجميلية ضمن ٨ مجموعات وظيفية تشمل المكونات الفعالة وفلاتر الشمس والقواعد.',
    standards: 'USP • Cosmetic',
    Icon: Sparkles,
    groups: ['Hero actives', 'Brightening', 'Anti-aging', 'UV filters', 'Base & functional'],
    samples: [
      { name: 'Carbomer 940 / 934 / 980', standard: 'USP / Cosmetic', packing: 'On request' },
      { name: 'Octyl Methoxycinnamate', standard: 'USP / Cosmetic', packing: 'On request' },
      { name: 'Dexpanthenol (Vitamin B5)', standard: 'USP / Cosmetic', packing: 'On request' },
      { name: 'PEG 200–6000 / Polysorbates', standard: 'USP / Cosmetic', packing: 'On request' },
    ],
  },
  {
    id: 'nutraceutical',
    titleEn: 'Nutraceutical Raw Materials',
    titleAr: 'خامات المكملات الغذائية',
    slug: 'nutraceutical-raw-materials',
    descEn: '38 nutraceutical lines across 8 categories: vitamins, minerals, collagen, botanicals, and probiotics.',
    descAr: '٣٨ خط خامات للمكملات الغذائية عبر ٨ فئات تشمل الفيتامينات والمعادن والكولاجين والخلاصات.',
    standards: 'BP • USP • EP • FCC',
    Icon: HeartPulse,
    groups: ['Vitamins', 'Minerals', 'Amino acids & proteins', 'Botanicals', 'Specialty actives'],
    samples: [
      { name: 'Ascorbic Acid (Vitamin C)', standard: 'BP / USP / FCC', packing: 'On request' },
      { name: 'Vitamin D3 (100k–40M IU/g)', standard: 'Food / Pharma', packing: 'On request' },
      { name: 'Ferrous / Calcium Gluconate', standard: 'USP / EP / FCC', packing: 'On request' },
      { name: 'Sucralose / Acesulfame K', standard: 'FCC / USP', packing: 'On request' },
    ],
  },
];

const SECTORS = PRE_DESIGN_SECTORS;

export const ArshineProductCarousel: React.FC = () => {
  const { t } = useLanguage();
  const [isRfqOpen, setIsRfqOpen] = useState(false);
  const [selectedDivision, setSelectedDivision] = useState<string | null>(null);

  return (
    <SectionShell label="Sectors" tone="forest" image="/images/deltachem-raw-drums.jpg">
      <div className="space-y-10">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <SectionHeader
            onDark
            eyebrow={t('Official Product List', 'قائمة الخامات المعتمدة')}
            title={t('Four Core Raw Material Sectors', 'القطاعات الأربعة للخامات الدوائية')}
            description={t(
              'Explore verified raw materials organized across our four specialized industrial divisions.',
              'استكشف محفظة خاماتنا الفعلية المصنفة بدقة ضمن أربعة قطاعات متخصصة.'
            )}
          />
          <Link href="/products" className="shrink-0">
            <Button variant="teal" size="lg" className="px-6 font-bold">
              <span>{t('Browse All Products', 'عرض الدليل الكامل')}</span>
              <ArrowRight className="h-4 w-4 rtl:rotate-180" />
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {SECTORS.map((sector) => (
            <article
              key={sector.id}
              className="group flex flex-col justify-between gap-5 rounded-3xl border border-white/15 bg-white/10 p-6 shadow-xl backdrop-blur-md transition-all duration-200 hover:border-teal-400 hover:bg-white/15 sm:p-7"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-teal-400/20 text-teal-300 transition group-hover:bg-teal-400 group-hover:text-teal-950">
                    <sector.Icon className="h-5 w-5" />
                  </span>
                  <span className="rounded-full border border-amber-400/40 bg-amber-500/10 px-3 py-1 text-xs font-bold text-amber-300">
                    {sector.standards}
                  </span>
                </div>

                <div>
                  <h3 className="text-xl font-extrabold text-white">
                    {t(sector.titleEn, sector.titleAr)}
                  </h3>
                  <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-slate-200">
                    {t(sector.descEn, sector.descAr)}
                  </p>
                </div>

                <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {sector.samples.map((item) => (
                    <li
                      key={item.name}
                      className="rounded-xl border border-white/10 bg-teal-950/60 p-2.5 text-xs"
                    >
                      <span className="block truncate font-bold text-white">{item.name}</span>
                      <span className="mt-0.5 block truncate font-mono text-[11px] text-teal-300">
                        {item.standard} · {item.packing === 'On request' ? t('On request', 'عند الطلب') : item.packing}
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  {sector.groups.map((grp) => (
                    <Link
                      key={grp}
                      href={`/divisions/${sector.slug}?group=${encodeURIComponent(grp)}`}
                      className="rounded-full border border-white/15 bg-white/5 px-2.5 py-0.5 text-[11px] font-medium text-slate-200 transition hover:border-teal-300 hover:bg-teal-400/20 hover:text-white"
                    >
                      {grp}
                    </Link>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 border-t border-white/15 pt-4">
                <Button
                  variant="teal"
                  size="sm"
                  onClick={() => {
                    setSelectedDivision(t(sector.titleEn, sector.titleAr));
                    setIsRfqOpen(true);
                  }}
                  className="min-h-[42px] px-4 text-sm font-bold"
                >
                  {t('Request RFQ', 'طلب تسعير')}
                </Button>
                <Link
                  href={`/divisions/${sector.slug}`}
                  className="inline-flex min-h-[42px] items-center gap-1.5 text-sm font-bold text-white transition hover:text-teal-300"
                >
                  <span>{t('View Sector List', 'عرض خامات القطاع')}</span>
                  <ArrowRight className="h-4 w-4 rtl:rotate-180" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>

      <RfqModal
        isOpen={isRfqOpen}
        onClose={() => {
          setIsRfqOpen(false);
          setSelectedDivision(null);
        }}
        prefilledProduct={selectedDivision ? { name: selectedDivision } : undefined}
      />
    </SectionShell>
  );
};
