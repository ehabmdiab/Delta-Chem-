'use client';

import React, { Suspense } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  ExternalLink,
  MessageCircle,
  Smartphone,
  Warehouse,
  Briefcase,
} from 'lucide-react';
import { SectionShell } from '@/components/molecules/SectionShell';
import { SectionHeader } from '@/components/molecules/SectionHeader';
import { Reveal } from '@/components/molecules/Reveal';
import { Button } from '@/components/atoms/Button';
import { SITE_CONFIG } from '@/config/site';
import { useLanguage } from '@/components/providers/LanguageContext';
import { ContactClient } from './ContactClient';

export const ContactPageClient: React.FC = () => {
  const { t, locale } = useLanguage();

  return (
    <>
      {/* 1. Contact Hero */}
      <SectionShell
        label={t('Overview', 'نظرة عامة')}
        tone="forest"
        image="/images/deltachem-harvest-building.jpg"
        video="/videos/deltachem-harvest-drone.mp4"
        eagerVideo
      >
        <Reveal className="mx-auto max-w-3xl space-y-5 text-center">
          <SectionHeader
            as="h1"
            onDark
            align="center"
            eyebrow={t('Direct B2B Contact', 'التواصل المباشر')}
            title={t('Connect with DELTACHEM Cairo', 'تواصل مع شركة دلتا كيم')}
            description={t(
              'Reach our Cairo Head Office or 10th of Ramadan Headquarters & Warehouse by phone, WhatsApp, or email for raw material quotations and inquiries.',
              'تواصل مع مكتبنا بالقاهرة أو المقر الرئيسي والمخازن بمدينة العاشر من رمضان عبر الهاتف أو واتساب أو البريد الإلكتروني لطلبات التسعير والاستفسارات.'
            )}
          />
        </Reveal>
      </SectionShell>

      {/* 2. Direct Channels & Interactive Form */}
      <SectionShell label={t('Contact', 'بيانات التواصل')} tone="light">
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Left Column: Official Head Office & Channels */}
          <Reveal className="space-y-6 lg:col-span-5">
            <div className="rounded-3xl border border-teal-200 bg-teal-50 p-6 shadow-sm sm:p-8">
              <span className="inline-block rounded-md border border-teal-200 bg-white px-3 py-1 text-xs font-bold uppercase tracking-wider text-teal-700">
                {t('Cairo Head Office', 'مكتب القاهرة')}
              </span>
              <h3 className="mt-2 text-2xl font-extrabold text-slate-900">
                {t('DELTACHEM Cairo', 'دلتا كيم — القاهرة')}
              </h3>

              <div className="mt-6 space-y-5 text-sm text-slate-700">
                {/* Address */}
                <div className="flex items-start gap-3.5">
                  <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-teal-600 text-white shadow-xs">
                    <MapPin className="h-4 w-4" />
                  </div>
                  <div>
                    <span className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                      {t('Address', 'العنوان')}
                    </span>
                    <span className="font-bold leading-snug text-slate-900">
                      {locale === 'ar' ? SITE_CONFIG.contact.address_ar : SITE_CONFIG.contact.address}
                    </span>
                  </div>
                </div>

                {/* Landlines */}
                <div className="flex items-start gap-3.5">
                  <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-teal-600 text-white shadow-xs">
                    <Phone className="h-4 w-4" />
                  </div>
                  <div>
                    <span className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                      {t('Landline Numbers', 'أرقام التليفون الأرضي')}
                    </span>
                    <div className="mt-1 flex flex-wrap items-center gap-2 font-mono font-extrabold text-slate-900">
                      {SITE_CONFIG.contact.landlines.map((line, i) => (
                        <React.Fragment key={line.display}>
                          <a href={`tel:${line.tel}`} className="hover:text-teal-700 hover:underline">
                            {line.display}
                          </a>
                          {i === 0 && <span className="text-slate-400">/</span>}
                        </React.Fragment>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Mobiles (Call) & Dedicated WhatsApp */}
                <div className="flex items-start gap-3.5">
                  <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-xs">
                    <MessageCircle className="h-4 w-4" />
                  </div>
                  <div className="w-full space-y-2.5">
                    <span className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                      {t('Direct Calls & WhatsApp', 'الموبايل وواتساب')}
                    </span>
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-teal-200 bg-white p-2.5 shadow-2xs">
                      <div className="flex flex-wrap items-center gap-3">
                        {SITE_CONFIG.contact.mobiles.map((mob) => (
                          <a
                            key={mob.display}
                            href={`tel:${mob.tel}`}
                            className="inline-flex items-center gap-1.5 font-mono text-sm font-extrabold text-slate-900 hover:text-teal-700"
                          >
                            <Smartphone className="h-4 w-4 text-teal-600" />
                            <span>{mob.display}</span>
                          </a>
                        ))}
                      </div>
                      <span className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-bold text-slate-600">
                        {t('Phone Call', 'اتصال هاتفي')}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-300 bg-emerald-50/70 p-2.5 shadow-2xs">
                      <a
                        href={SITE_CONFIG.contact.whatsapp.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 font-mono text-sm font-extrabold text-emerald-950 hover:text-emerald-700"
                      >
                        <MessageCircle className="h-4 w-4 text-emerald-600" />
                        <span>{SITE_CONFIG.contact.whatsapp.display}</span>
                      </a>
                      <a
                        href={SITE_CONFIG.contact.whatsapp.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1 text-xs font-bold text-white transition hover:bg-emerald-500"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        <span>{t('WhatsApp', 'واتساب')}</span>
                      </a>
                    </div>
                  </div>
                </div>

                {/* Department Emails */}
                <div className="flex items-start gap-3.5">
                  <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-teal-600 text-white shadow-xs">
                    <Mail className="h-4 w-4" />
                  </div>
                  <div className="w-full space-y-3">
                    <div>
                      <span className="block text-xs font-bold uppercase tracking-wider text-slate-500 rtl:normal-case">
                        {t(
                          SITE_CONFIG.contact.departments.sales.label,
                          SITE_CONFIG.contact.departments.sales.label_ar
                        )}
                      </span>
                      <a
                        href={`mailto:${SITE_CONFIG.contact.salesEmail}`}
                        className="font-mono text-xs font-extrabold text-teal-700 hover:underline sm:text-sm"
                      >
                        {SITE_CONFIG.contact.salesEmail}
                      </a>
                    </div>

                    <div className="border-t border-teal-200/70 pt-2.5">
                      <span className="block text-xs font-bold uppercase tracking-wider text-slate-500 rtl:normal-case">
                        {t(
                          SITE_CONFIG.contact.departments.procurement.label,
                          SITE_CONFIG.contact.departments.procurement.label_ar
                        )}
                      </span>
                      <div className="mt-0.5 space-y-1">
                        {SITE_CONFIG.contact.procurementEmails.map((email) => (
                          <a
                            key={email}
                            href={`mailto:${email}`}
                            className="block font-mono text-xs font-extrabold text-teal-700 hover:underline sm:text-sm"
                          >
                            {email}
                          </a>
                        ))}
                      </div>
                    </div>

                    <div className="border-t border-teal-200/70 pt-2.5">
                      <span className="block text-xs font-bold uppercase tracking-wider text-slate-500 rtl:normal-case">
                        {t(
                          SITE_CONFIG.contact.departments.hr.label,
                          SITE_CONFIG.contact.departments.hr.label_ar
                        )}
                      </span>
                      <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
                        <a
                          href={`mailto:${SITE_CONFIG.contact.hrEmail}`}
                          className="font-mono text-xs font-extrabold text-teal-700 hover:underline sm:text-sm"
                        >
                          {SITE_CONFIG.contact.hrEmail}
                        </a>
                        <Link
                          href="/careers"
                          className="inline-flex items-center gap-1 rounded-lg bg-teal-700 px-2.5 py-1 text-xs font-bold text-white transition hover:bg-teal-600"
                        >
                          <Briefcase className="h-3.5 w-3.5" />
                          <span>{t('Work with Us', 'قدّم لوظيفة')}</span>
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Working Hours */}
                <div className="flex items-start gap-3.5">
                  <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-teal-600 text-white shadow-xs">
                    <Clock className="h-4 w-4" />
                  </div>
                  <div>
                    <span className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                      {t('Business Hours', 'مواعيد العمل')}
                    </span>
                    <span className="font-bold text-slate-900">
                      {locale === 'ar'
                        ? SITE_CONFIG.contact.workingHours_ar
                        : SITE_CONFIG.contact.workingHours}
                    </span>
                  </div>
                </div>

                {/* DELTACHEM Official Social Pages */}
                <div className="flex items-center gap-2.5 border-t border-teal-200/70 pt-4">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    {t('Follow Us:', 'تابعنا:')}
                  </span>
                  <a
                    href={SITE_CONFIG.socials.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={t('LinkedIn — DELTACHEM', 'لينكدإن — دلتا كيم')}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-teal-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-800 shadow-2xs transition hover:border-teal-500 hover:text-teal-700"
                  >
                    <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" className="h-3.5 w-3.5 text-teal-700">
                      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
                    </svg>
                    <span>LinkedIn</span>
                  </a>
                  <a
                    href={SITE_CONFIG.socials.facebook}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={t('Facebook — DELTACHEM', 'فيسبوك — دلتا كيم')}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-teal-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-800 shadow-2xs transition hover:border-teal-500 hover:text-teal-700"
                  >
                    <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" className="h-3.5 w-3.5 text-teal-700">
                      <path d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.84 3.44 8.87 8 9.8V15H8v-3h2V9.5C10 7.57 11.57 6 13.5 6H16v3h-2c-.55 0-1 .45-1 1v2h3v3h-3v6.95c5.05-.5 9-4.76 9-9.95z" />
                    </svg>
                    <span>Facebook</span>
                  </a>
                </div>
              </div>
            </div>

            {/* Headquarters & Warehouse — 10th of Ramadan City */}
            <div className="rounded-3xl border border-teal-200 bg-white p-6 shadow-sm sm:p-8">
              <span className="inline-block rounded-md border border-teal-200 bg-teal-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-teal-700">
                {t('Headquarters & Warehouse', 'المقر الرئيسي والمخازن')}
              </span>
              <h3 className="mt-2 text-xl font-extrabold text-slate-900">
                {t('10th of Ramadan City', 'مدينة العاشر من رمضان')}
              </h3>

              <div className="mt-5 space-y-4 text-sm text-slate-700">
                <div className="flex items-start gap-3.5">
                  <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-teal-600 text-white shadow-xs">
                    <Warehouse className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <div>
                    <span className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                      {t('Headquarters & Warehouse Address', 'عنوان المقر الرئيسي والمخازن')}
                    </span>
                    <span className="font-bold leading-snug text-slate-900">
                      {locale === 'ar'
                        ? SITE_CONFIG.contact.headquartersWarehouse.address_ar
                        : SITE_CONFIG.contact.headquartersWarehouse.address}
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-teal-600 text-white shadow-xs">
                    <Phone className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <div>
                    <span className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                      {t('Phone', 'أرقام الهاتف')}
                    </span>
                    <div className="mt-1 flex flex-wrap items-center gap-2 font-mono font-extrabold text-slate-900">
                      {SITE_CONFIG.contact.headquartersWarehouse.landlines.map((line, i) => (
                        <React.Fragment key={line.display}>
                          <a href={`tel:${line.tel}`} className="hover:text-teal-700 hover:underline">
                            {line.display}
                          </a>
                          {i === 0 && <span className="text-slate-400">/</span>}
                        </React.Fragment>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Harvest Pharma Sister Company Card */}
            <div className="overflow-hidden rounded-3xl border border-teal-800 bg-teal-950 text-white shadow-md">
              <div className="relative h-36 w-full">
                <Image
                  src="/images/harvest-warehouse-1.webp"
                  alt="Harvest Pharma Warehouse"
                  fill
                  sizes="(min-width:1024px) 40vw, 100vw"
                  className="object-cover"
                />
              </div>
              <div className="space-y-3 p-6">
                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-white p-1.5">
                    <Image
                      src="/images/logo-harvest-pharma.png"
                      alt="Harvest Pharma"
                      width={557}
                      height={525}
                      className="h-8 w-8 object-contain"
                    />
                  </div>
                  <h4 className="text-base font-extrabold">
                    {t('Harvest Pharma Warehousing', 'شركة هارفست فارما الشقيقة')}
                  </h4>
                </div>
                <p className="text-xs leading-relaxed text-slate-300">
                  {t(
                    'GDP-compliant cold and ambient pharmaceutical warehousing for local buffer inventory.',
                    'مخازن دوائية معتمدة ومضبوطة الحرارة لتخزين الخامات وتوريدها للمصانع.'
                  )}
                </p>
                <a
                  href={`mailto:${SITE_CONFIG.contact.harvestEmail}`}
                  className="inline-flex items-center gap-2 text-xs font-bold text-teal-300 hover:text-white"
                >
                  <Mail className="h-4 w-4" aria-hidden="true" />
                  <span>{t('Connect with Harvest Pharma', 'تواصل مع هارفست فارما')}: {SITE_CONFIG.contact.harvestEmail}</span>
                </a>
                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <a
                    href={SITE_CONFIG.contact.warehouseUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-teal-400 hover:text-white"
                  >
                    <span>www.harvestpharma-eg.com</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                  <div className="flex items-center gap-2">
                    <a
                      href={SITE_CONFIG.socials.harvestLinkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={t('Harvest Pharma on LinkedIn', 'هارفست فارما على لينكدإن')}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-teal-800 bg-teal-900/70 text-teal-200 transition hover:border-teal-400 hover:bg-teal-600 hover:text-white"
                    >
                      <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4">
                        <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
                      </svg>
                    </a>
                    <a
                      href={SITE_CONFIG.socials.harvestFacebook}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={t('Harvest Pharma on Facebook', 'هارفست فارما على فيسبوك')}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-teal-800 bg-teal-900/70 text-teal-200 transition hover:border-teal-400 hover:bg-teal-600 hover:text-white"
                    >
                      <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4">
                        <path d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.84 3.44 8.87 8 9.8V15H8v-3h2V9.5C10 7.57 11.57 6 13.5 6H16v3h-2c-.55 0-1 .45-1 1v2h3v3h-3v6.95c5.05-.5 9-4.76 9-9.95z" />
                      </svg>
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </Reveal>

          {/* Right Column: Contact Form */}
          <Reveal delay={0.12} x={24} y={0} className="lg:col-span-7">
            <Suspense
              fallback={
                <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center text-slate-500 shadow-sm">
                  {t('Loading Inquiry Form...', 'جاري تحميل نموذج التواصل...')}
                </div>
              }
            >
              <ContactClient />
            </Suspense>
          </Reveal>
        </div>
      </SectionShell>

      {/* 3. Office Locations & Embedded Google Maps */}
      <SectionShell label={t('Maps & Locations', 'المواقع على الخريطة')} tone="tint">
        <div className="space-y-8">
          <SectionHeader
            eyebrow={t('Office & Warehouse Maps', 'المواقع الجغرافية على الخريطة')}
            title={t('Our Current Office Locations', 'مواقع مقراتنا ومخازننا الحالية')}
            description={t(
              'View our Cairo Head Office and our 10th of Ramadan Headquarters & Warehouse on Google Maps.',
              'تفضل بزيارة مكتبنا بالقاهرة (جسر السويس) أو المقر الرئيسي والمخازن بمدينة العاشر من رمضان.'
            )}
          />

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
            {SITE_CONFIG.contact.locations.map((loc) => (
              <div
                key={loc.id}
                className="flex flex-col justify-between overflow-hidden rounded-3xl border border-teal-200 bg-white shadow-lg"
              >
                <div className="space-y-4 p-6 sm:p-7">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <span className="inline-block rounded-md border border-teal-200 bg-teal-50 px-2.5 py-1 text-xs font-bold uppercase tracking-wider text-teal-700">
                        {locale === 'ar' ? loc.badge_ar : loc.badge}
                      </span>
                      <h3 className="mt-2 text-lg font-extrabold text-slate-900 sm:text-xl">
                        {locale === 'ar' ? loc.title_ar : loc.title}
                      </h3>
                    </div>

                    <a
                      href={loc.mapsDirectUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={t(
                        `Open in Google Maps — ${loc.title}`,
                        `فتح على خرائط جوجل — ${loc.title_ar}`
                      )}
                      className="shrink-0"
                    >
                      <Button variant="teal" size="sm" className="font-bold">
                        <MapPin className="h-4 w-4" aria-hidden="true" />
                        <span>{t('Open in Google Maps', 'فتح على خرائط جوجل')}</span>
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      </Button>
                    </a>
                  </div>

                  <p className="text-sm font-medium leading-relaxed text-slate-700">
                    {locale === 'ar' ? loc.address_ar : loc.address}
                  </p>

                  <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-slate-800">
                    <Phone className="h-3.5 w-3.5 text-teal-600" aria-hidden="true" />
                    <span className="text-slate-500">{t('Phone:', 'هاتف:')}</span>
                    <div className="flex flex-wrap items-center gap-1.5 font-mono">
                      {loc.landlines.map((line, i) => (
                        <React.Fragment key={line.display}>
                          <a href={`tel:${line.tel}`} className="hover:text-teal-700 hover:underline">
                            {line.display}
                          </a>
                          {i === 0 && <span className="text-slate-400">/</span>}
                        </React.Fragment>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="border-t border-teal-100">
                  <iframe
                    title={t(`DELTACHEM ${loc.title} Map`, `خريطة ${loc.title_ar}`)}
                    src={loc.mapsEmbedUrl}
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    className="h-[340px] w-full border-0 sm:h-[380px]"
                    allowFullScreen
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </SectionShell>
    </>
  );
};
