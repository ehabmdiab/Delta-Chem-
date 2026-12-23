'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useSiteConfig } from '@/lib/use-site-config';
import { useLanguage } from '@/components/providers/LanguageContext';
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  ExternalLink,
  Lock,
  MessageCircle,
  Smartphone,
  Warehouse,
} from 'lucide-react';

export const Footer: React.FC = () => {
  const siteConfig = useSiteConfig();
  const { t } = useLanguage();

  return (
    <footer className="snap-bottom border-t border-teal-900 bg-slate-950 pb-10 pt-16 text-slate-300">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 gap-10 border-b border-slate-800 pb-12 md:grid-cols-2 lg:grid-cols-5">
          {/* Brand & Harvest Pharma Sister Company */}
          <div className="space-y-5 lg:col-span-2">
            <Link
              href="/"
              className="inline-block rounded-xl bg-white px-4 py-2.5 shadow-sm"
            >
              <Image
                src="/images/logo-delta-chem.png"
                alt="DELTACHEM - From Quality to Excellence"
                width={932}
                height={531}
                className="h-12 w-auto object-contain"
              />
            </Link>

            <p className="max-w-sm text-xs leading-relaxed text-slate-400">
              {t(
                'Authorized B2B importer and distributor of human, veterinary, cosmetic, and nutraceutical raw materials across Egypt and MENA.',
                'مستورد وموزع معتمد للخامات البشرية والبيطرية وخامات التجميل والمكملات الغذائية في مصر والشرق الأوسط.'
              )}
            </p>

            {/* DELTACHEM Social Media Icons */}
            <div className="flex items-center gap-2.5">
              <a
                href={siteConfig.socials.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={t('DELTACHEM on LinkedIn', 'دلتا كيم على لينكدإن')}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-800 bg-slate-900 text-slate-300 transition hover:border-teal-500 hover:bg-teal-600 hover:text-white"
              >
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4">
                  <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
                </svg>
              </a>
              <a
                href={siteConfig.socials.facebook}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={t('DELTACHEM on Facebook', 'دلتا كيم على فيسبوك')}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-800 bg-slate-900 text-slate-300 transition hover:border-teal-500 hover:bg-teal-600 hover:text-white"
              >
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4">
                  <path d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.84 3.44 8.87 8 9.8V15H8v-3h2V9.5C10 7.57 11.57 6 13.5 6H16v3h-2c-.55 0-1 .45-1 1v2h3v3h-3v6.95c5.05-.5 9-4.76 9-9.95z" />
                </svg>
              </a>
            </div>

            {/* Harvest Pharma Sister Company Callout with official logo */}
            <div className="max-w-sm space-y-3 rounded-xl border border-slate-800 bg-slate-900/90 p-4">
              <div className="flex items-center gap-3">
                <div className="shrink-0 rounded-lg bg-white p-1.5">
                  <Image
                    src="/images/logo-harvest-pharma.png"
                    alt="Harvest Pharma"
                    width={557}
                    height={525}
                    className="h-10 w-10 object-contain"
                  />
                </div>
                <div>
                  <span className="block text-xs font-bold text-teal-400">
                    {t('Sister Company & Storage Hub', 'الشركة الشقيقة ومركز التخزين')}
                  </span>
                  <span className="text-xs font-semibold text-white">Harvest Pharma</span>
                </div>
              </div>
              <p className="text-xs leading-normal text-slate-400">
                {t(
                  'GDP-compliant climate-controlled warehousing and rapid nationwide delivery.',
                  'مخازن دوائية معتمدة ومجهزة بأنظمة مراقبة الحرارة والرطوبة والتوصيل السريع.'
                )}
              </p>
              <a
                href={`mailto:${siteConfig.contact.harvestEmail}`}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-300 transition hover:text-white"
              >
                <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t('Connect with Harvest Pharma', 'تواصل مع هارفست فارما')}: {siteConfig.contact.harvestEmail}</span>
              </a>
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <a
                  href={siteConfig.contact.warehouseUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-teal-400 transition hover:text-teal-300"
                >
                  <span>www.harvestpharma-eg.com</span>
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
                <div className="flex items-center gap-1.5">
                  <a
                    href={siteConfig.socials.harvestLinkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={t('Harvest Pharma on LinkedIn', 'هارفست فارما على لينكدإن')}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-slate-700 bg-slate-800/80 text-slate-300 transition hover:border-teal-400 hover:bg-teal-600 hover:text-white"
                  >
                    <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" className="h-3.5 w-3.5">
                      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
                    </svg>
                  </a>
                  <a
                    href={siteConfig.socials.harvestFacebook}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={t('Harvest Pharma on Facebook', 'هارفست فارما على فيسبوك')}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-slate-700 bg-slate-800/80 text-slate-300 transition hover:border-teal-400 hover:bg-teal-600 hover:text-white"
                  >
                    <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" className="h-3.5 w-3.5">
                      <path d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.84 3.44 8.87 8 9.8V15H8v-3h2V9.5C10 7.57 11.57 6 13.5 6H16v3h-2c-.55 0-1 .45-1 1v2h3v3h-3v6.95c5.05-.5 9-4.76 9-9.95z" />
                    </svg>
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Four Sectors column */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">
              {t('Core Sectors', 'القطاعات الأربعة')}
            </h4>
            <ul className="space-y-2.5 text-xs">
              <li>
                <Link href="/divisions/human-raw-materials" className="transition hover:text-teal-400">
                  {t('Human Raw Materials', 'الخامات البشرية')}
                </Link>
              </li>
              <li>
                <Link href="/divisions/veterinary-raw-materials" className="transition hover:text-teal-400">
                  {t('Veterinary Raw Materials', 'الخامات البيطرية')}
                </Link>
              </li>
              <li>
                <Link href="/divisions/cosmetics-raw-materials" className="transition hover:text-teal-400">
                  {t('Cosmetics Raw Materials', 'خامات مستحضرات التجميل')}
                </Link>
              </li>
              <li>
                <Link href="/divisions/nutraceutical-raw-materials" className="transition hover:text-teal-400">
                  {t('Nutraceutical Raw Materials', 'خامات المكملات الغذائية')}
                </Link>
              </li>
              <li className="pt-1">
                <Link href="/products" className="font-semibold text-teal-400 hover:underline">
                  {t('Full Product List →', 'عرض جميع الخامات ←')}
                </Link>
              </li>
            </ul>
          </div>

          {/* Capabilities & Corporate */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">
              {t('Corporate', 'الشركة والخدمات')}
            </h4>
            <ul className="space-y-2.5 text-xs">
              <li>
                <Link href="/about" className="transition hover:text-teal-400">
                  {t('About DELTACHEM', 'عن دلتا كيم')}
                </Link>
              </li>
              <li>
                <Link href="/services" className="transition hover:text-teal-400">
                  {t('Import & Supply Models', 'نماذج التوريد والاستيراد')}
                </Link>
              </li>
              <li>
                <Link href="/quality-regulatory" className="transition hover:text-teal-400">
                  {t('Quality & Regulatory', 'الجودة والشؤون التنظيمية')}
                </Link>
              </li>
              <li>
                <Link href="/supply-chain" className="transition hover:text-teal-400">
                  {t('Supply Chain', 'سلاسل الإمداد')}
                </Link>
              </li>
              <li>
                <Link href="/partners" className="transition hover:text-teal-400">
                  {t('Global Partners', 'الشركاء العالميون')}
                </Link>
              </li>
              <li>
                <Link href="/insights" className="transition hover:text-teal-400">
                  {t('News & Insights', 'الأخبار والمقالات')}
                </Link>
              </li>
              <li>
                <Link href="/request-a-quote" className="transition hover:text-teal-400">
                  {t('Request a Quote', 'طلب تسعير')}
                </Link>
              </li>
              <li>
                <Link href="/careers" className="transition hover:text-teal-400">
                  {t('Work with Us', 'انضم لفريقنا')}
                </Link>
              </li>
            </ul>
          </div>

          {/* Official Head Office & Direct Contact */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">
              {t('Head Office & Contact', 'المقر الرئيسي والتواصل')}
            </h4>
            <ul className="space-y-3 text-xs text-slate-400">
              <li className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-teal-400" aria-hidden="true" />
                <div>
                  <span className="block text-[11px] font-bold uppercase tracking-wider text-teal-400">
                    {t('Cairo Head Office', 'مكتب القاهرة')}
                  </span>
                  <a
                    href={siteConfig.contact.mapsDirectUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="leading-relaxed transition hover:text-white"
                  >
                    {t(siteConfig.contact.address, siteConfig.contact.address_ar)}
                  </a>
                </div>
              </li>

              {/* Cairo Landlines */}
              <li className="flex items-start gap-2">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-teal-400" aria-hidden="true" />
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-slate-200">
                  {siteConfig.contact.landlines.map((line, i) => (
                    <React.Fragment key={line.display}>
                      <a href={`tel:${line.tel}`} className="transition hover:text-teal-400">
                        {line.display}
                      </a>
                      {i === 0 && <span className="text-slate-600">/</span>}
                    </React.Fragment>
                  ))}
                </div>
              </li>

              {/* Headquarters & Warehouse — 10th of Ramadan */}
              <li className="flex items-start gap-2 border-t border-slate-800/80 pt-3">
                <Warehouse className="mt-0.5 h-4 w-4 shrink-0 text-teal-400" aria-hidden="true" />
                <div className="space-y-1">
                  <span className="block text-[11px] font-bold uppercase tracking-wider text-teal-400">
                    {t('Headquarters & Warehouse', 'المقر الرئيسي والمخازن')}
                  </span>
                  <a
                    href={siteConfig.contact.headquartersWarehouse.mapsDirectUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block leading-relaxed transition hover:text-white"
                  >
                    {t(
                      siteConfig.contact.headquartersWarehouse.address,
                      siteConfig.contact.headquartersWarehouse.address_ar
                    )}
                  </a>
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-slate-200">
                    {siteConfig.contact.headquartersWarehouse.landlines.map((line, i) => (
                      <React.Fragment key={line.display}>
                        <a href={`tel:${line.tel}`} className="transition hover:text-teal-400">
                          {line.display}
                        </a>
                        {i === 0 && <span className="text-slate-600">/</span>}
                      </React.Fragment>
                    ))}
                  </div>
                </div>
              </li>

              {/* Mobiles (Call) + Dedicated WhatsApp */}
              <li className="space-y-2">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  {siteConfig.contact.mobiles.map((mob) => (
                    <a
                      key={mob.display}
                      href={`tel:${mob.tel}`}
                      className="inline-flex items-center gap-1.5 font-mono text-slate-200 transition hover:text-teal-400"
                    >
                      <Smartphone className="h-3.5 w-3.5 text-teal-400" />
                      <span>{mob.display}</span>
                    </a>
                  ))}
                </div>
                <a
                  href={siteConfig.contact.whatsapp.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between gap-2 rounded-lg border border-emerald-700/60 bg-emerald-950/60 px-2.5 py-1.5 transition hover:bg-emerald-600 hover:text-white"
                >
                  <span className="inline-flex items-center gap-1.5 font-mono text-emerald-300">
                    <MessageCircle className="h-3.5 w-3.5" />
                    <span>{siteConfig.contact.whatsapp.display}</span>
                  </span>
                  <span className="text-[11px] font-bold text-emerald-300">
                    {t('WhatsApp', 'واتساب')}
                  </span>
                </a>
              </li>

              {/* Department Emails */}
              <li className="space-y-2 border-t border-slate-800/80 pt-3">
                <div>
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-teal-400 rtl:normal-case">
                    {t(siteConfig.contact.departments.sales.label, siteConfig.contact.departments.sales.label_ar)}
                  </span>
                  <a
                    href={`mailto:${siteConfig.contact.salesEmail}`}
                    className="inline-flex items-center gap-1.5 transition hover:text-white"
                  >
                    <Mail className="h-3.5 w-3.5 shrink-0 text-teal-400" />
                    <span>{siteConfig.contact.salesEmail}</span>
                  </a>
                </div>
                <div>
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-teal-400 rtl:normal-case">
                    {t(
                      siteConfig.contact.departments.procurement.label,
                      siteConfig.contact.departments.procurement.label_ar
                    )}
                  </span>
                  <div className="space-y-0.5">
                    {siteConfig.contact.procurementEmails.map((email) => (
                      <a
                        key={email}
                        href={`mailto:${email}`}
                        className="block transition hover:text-white"
                      >
                        {email}
                      </a>
                    ))}
                  </div>
                </div>
                <div>
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-teal-400 rtl:normal-case">
                    {t(siteConfig.contact.departments.hr.label, siteConfig.contact.departments.hr.label_ar)}
                  </span>
                  <a
                    href={`mailto:${siteConfig.contact.hrEmail}`}
                    className="inline-block transition hover:text-white"
                  >
                    {siteConfig.contact.hrEmail}
                  </a>
                </div>
              </li>

              <li className="flex items-start gap-2">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-teal-400" />
                <span>{t(siteConfig.contact.hours, siteConfig.contact.hours_ar)}</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom copyright & admin access */}
        <div className="flex flex-col items-center justify-between gap-4 pt-8 text-xs text-slate-500 sm:flex-row">
          <p>
            {t(
              '© 2026 DELTACHEM Company. All rights reserved.',
              '© ٢٠٢٦ شركة دلتا كيم للكيماويات الدوائية. جميع الحقوق محفوظة.'
            )}
          </p>
          <div className="flex items-center gap-4">
            <Link href="/contact" className="transition hover:text-slate-300">
              {t('Contact Us', 'تواصل معنا')}
            </Link>
            <span>&bull;</span>
            <Link
              href="/admin"
              className="inline-flex items-center gap-1 text-slate-500 transition hover:text-teal-400"
            >
              <Lock className="h-3 w-3" />
              <span>{t('Staff Portal', 'بوابة الإدارة')}</span>
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
