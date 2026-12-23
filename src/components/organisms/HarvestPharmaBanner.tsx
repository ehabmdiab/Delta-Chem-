'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/atoms/Button';
import { useSiteConfig } from '@/lib/use-site-config';
import { useLanguage } from '@/components/providers/LanguageContext';
import { ShieldCheck, ThermometerSnowflake, Truck, ExternalLink } from 'lucide-react';

export const HarvestPharmaBanner: React.FC = () => {
  const siteConfig = useSiteConfig();
  const { t } = useLanguage();

  return (
    <section className="relative overflow-hidden border-y border-slate-800 bg-slate-900 py-16 text-white">
      <div className="relative mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-7">
            <div className="inline-flex items-center gap-3 rounded-xl bg-white px-3.5 py-2 shadow-sm">
              <Image
                src="/images/logo-harvest-pharma.png"
                alt="Harvest Pharma"
                width={557}
                height={525}
                className="h-9 w-auto object-contain"
              />
              <span className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
                {t('Sister Company Logistics', 'شريك التخزين المعتمد')}
              </span>
            </div>

            <h2 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              {t(
                'Harvest Pharma: GDP-Compliant Warehousing & Cold Chain',
                'هارفست فارما: مخازن دوائية معتمدة وفق معايير GDP'
              )}
            </h2>

            <p className="max-w-2xl text-sm leading-relaxed text-slate-300">
              {t(
                'Managed by our sister company Harvest Pharma with 2°C–8°C cold chain, ambient zones, and 24/7 digital monitoring.',
                'مخازن دوائية مجهزة بأنظمة تبريد (٢ - ٨°م) وتخزين مكيف ورقابة رقمية على مدار الساعة.'
              )}
            </p>

            <div className="grid grid-cols-1 gap-3 pt-2 text-xs text-slate-300 sm:grid-cols-3">
              <div className="flex items-center gap-2.5 rounded-lg border border-slate-700/60 bg-slate-800/80 p-3">
                <ThermometerSnowflake className="h-5 w-5 shrink-0 text-teal-400" />
                <div>
                  <strong className="block text-white">{t('Cold Chain', 'سلسلة التبريد')}</strong>
                  <span className="text-slate-400">2°C – 8°C</span>
                </div>
              </div>
              <div className="flex items-center gap-2.5 rounded-lg border border-slate-700/60 bg-slate-800/80 p-3">
                <ShieldCheck className="h-5 w-5 shrink-0 text-teal-400" />
                <div>
                  <strong className="block text-white">{t('GDP Certified', 'معايير GDP')}</strong>
                  <span className="text-slate-400">{t('EDA Compliant', 'معتمد رقابياً')}</span>
                </div>
              </div>
              <div className="flex items-center gap-2.5 rounded-lg border border-slate-700/60 bg-slate-800/80 p-3">
                <Truck className="h-5 w-5 shrink-0 text-teal-400" />
                <div>
                  <strong className="block text-white">{t('Fast Dispatch', 'توصيل سريع')}</strong>
                  <span className="text-slate-400">{t('Egypt Industrial Zones', 'كافة المناطق الصناعية')}</span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link href="/supply-chain">
                <Button variant="teal" size="md" className="font-semibold">
                  {t('Explore Warehouses', 'معاينة المخازن')}
                </Button>
              </Link>
              <a href={siteConfig.contact.warehouseUrl} target="_blank" rel="noopener noreferrer">
                <Button
                  variant="outline"
                  size="md"
                  className="border-slate-700 text-slate-200 hover:bg-slate-800 hover:text-white"
                  rightIcon={<ExternalLink className="h-4 w-4" />}
                >
                  {t('Visit Harvest Pharma', 'موقع هارفست فارما')}
                </Button>
              </a>
              <a
                href={siteConfig.socials.harvestLinkedin}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={t('Harvest Pharma on LinkedIn', 'هارفست فارما على لينكدإن')}
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-700 bg-slate-800/80 text-slate-200 transition hover:border-teal-400 hover:bg-teal-600 hover:text-white"
              >
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4">
                  <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
                </svg>
              </a>
              <a
                href={siteConfig.socials.harvestFacebook}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={t('Harvest Pharma on Facebook', 'هارفست فارما على فيسبوك')}
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-700 bg-slate-800/80 text-slate-200 transition hover:border-teal-400 hover:bg-teal-600 hover:text-white"
              >
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4">
                  <path d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.84 3.44 8.87 8 9.8V15H8v-3h2V9.5C10 7.57 11.57 6 13.5 6H16v3h-2c-.55 0-1 .45-1 1v2h3v3h-3v6.95c5.05-.5 9-4.76 9-9.95z" />
                </svg>
              </a>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="relative aspect-[16/10] overflow-hidden rounded-2xl border border-slate-700 shadow-2xl">
              <Image
                src="/images/harvest-warehouse-2.jpg"
                alt={t('Harvest Pharma Warehouse', 'مخازن هارفست فارما')}
                fill
                sizes="(min-width:1024px) 40vw, 100vw"
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
