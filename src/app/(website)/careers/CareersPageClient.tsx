'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import {
  Briefcase,
  CheckCircle2,
  AlertCircle,
  User,
  Mail,
  Phone,
  Upload,
  FileText,
  Send,
  ShieldCheck,
} from 'lucide-react';
import { SectionShell } from '@/components/molecules/SectionShell';
import { SectionHeader } from '@/components/molecules/SectionHeader';
import { Reveal } from '@/components/molecules/Reveal';
import { Button } from '@/components/atoms/Button';
import { Input } from '@/components/atoms/Input';
import { Textarea } from '@/components/atoms/Textarea';
import { useSiteConfig } from '@/lib/use-site-config';
import { useLanguage } from '@/components/providers/LanguageContext';
import { submitCareerApplicationAction } from '@/app/actions/contact';
import { MAX_CV_BYTES, validatePdfBasic } from '@/lib/validation/pdf';

interface CareerFormValues {
  full_name: string;
  email: string;
  phone: string;
  position: string;
  message?: string;
  website_url_hp?: string;
}

export const CareersPageClient: React.FC = () => {
  const siteConfig = useSiteConfig();
  const { t } = useLanguage();
  const [cvInputKey, setCvInputKey] = useState(0);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successReference, setSuccessReference] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CareerFormValues>();

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setFileError(null);
    setErrorMessage(null);
    const file = e.target.files?.[0] ?? null;

    if (!file) {
      setSelectedFile(null);
      return;
    }

    const basicSizeExt = validatePdfBasic({ name: file.name, size: file.size });
    if (!basicSizeExt.valid) {
      setSelectedFile(null);
      setFileError(basicSizeExt.error);
      e.target.value = '';
      return;
    }

    try {
      const sliceBuffer = await file.slice(0, 1024).arrayBuffer();
      const headerCheck = validatePdfBasic(
        { name: file.name, size: file.size },
        new Uint8Array(sliceBuffer)
      );
      if (!headerCheck.valid) {
        setSelectedFile(null);
        setFileError(headerCheck.error);
        e.target.value = '';
        return;
      }
      setSelectedFile(file);
    } catch {
      setSelectedFile(null);
      setFileError(
        t('Unable to read the selected PDF file.', 'تعذر قراءة ملف الـ PDF المختار.')
      );
    }
  };

  const onSubmit = async (data: CareerFormValues) => {
    setErrorMessage(null);
    setFileError(null);

    if (!selectedFile) {
      setFileError(
        t(
          'Please attach your CV as a PDF file (max 5 MB).',
          'يرجى إرفاق السيرة الذاتية بصيغة PDF (بحد أقصى ٥ ميجابايت).'
        )
      );
      return;
    }

    const sliceBuffer = await selectedFile.slice(0, 1024).arrayBuffer();
    const precheck = validatePdfBasic(
      { name: selectedFile.name, size: selectedFile.size },
      new Uint8Array(sliceBuffer)
    );
    if (!precheck.valid) {
      setFileError(precheck.error);
      return;
    }

    setIsSubmitting(true);
    try {
      const formData = new FormData();
      formData.set('full_name', data.full_name);
      formData.set('email', data.email);
      formData.set('phone', data.phone);
      formData.set('position', data.position);
      formData.set('message', data.message || '');
      formData.set('website_url_hp', data.website_url_hp || '');
      formData.set('cv', selectedFile, selectedFile.name);

      const result = await submitCareerApplicationAction(formData);
      if (!result.success) {
        setErrorMessage(result.error);
        return;
      }

      setSuccessReference(result.referenceNumber);
      setSelectedFile(null);
      setCvInputKey((prev) => prev + 1);
      reset();
    } catch (err: unknown) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : t(
              'Unable to submit your application. Please email Hr@deltachem.com.eg directly.',
              'تعذر إرسال الطلب. يرجى مراسلة Hr@deltachem.com.eg مباشرة.'
            )
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      {/* 1. Hero */}
      <SectionShell label={t('Careers', 'الوظائف')} tone="forest" image="/images/deltachem-supply-logistics.jpg">
        <Reveal className="mx-auto max-w-3xl space-y-5 text-center">
          <SectionHeader
            as="h1"
            onDark
            align="center"
            eyebrow={t('Work with Us', 'انضم إلى فريق دلتا كيم')}
            title={t('Careers at DELTACHEM', 'فرص العمل والتوظيف')}
            description={t(
              'We welcome qualified specialists in pharmaceutical sales, regulatory affairs, procurement, and supply chain logistics.',
              'نرحب بالكفاءات المتخصصة في المبيعات الدوائية والشؤون التنظيمية والمشتريات وسلاسل الإمداد.'
            )}
          />
        </Reveal>
      </SectionShell>

      {/* 2. Application Form & HR Notice */}
      <SectionShell label={t('Apply', 'التقديم')} tone="light">
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-12">
          <Reveal className="space-y-6 lg:col-span-5">
            <div className="rounded-3xl border border-teal-200 bg-teal-50 p-6 shadow-sm sm:p-8">
              <span className="inline-block rounded-md border border-teal-200 bg-white px-3 py-1 text-xs font-bold uppercase tracking-wider text-teal-700 rtl:normal-case rtl:tracking-normal">
                {t('Human Resources', 'الموارد البشرية')}
              </span>
              <h2 className="mt-2 text-2xl font-extrabold text-slate-900">
                {t('Apply for a Position', 'قدّم سيرتك الذاتية')}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {t(
                  'Complete the form and upload your CV in PDF format. Your application and attachment are delivered directly to our HR department.',
                  'استكمل البيانات وأرفق سيرتك الذاتية بصيغة PDF ليتم إرسال طلبك مباشرة إلى إدارة الموارد البشرية.'
                )}
              </p>

              <div className="mt-6 space-y-4 border-t border-teal-200/70 pt-5 text-sm">
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-teal-600 text-white">
                    <Mail className="h-4 w-4" />
                  </div>
                  <div>
                    <span className="block text-xs font-bold uppercase tracking-wider text-slate-500 rtl:normal-case rtl:tracking-normal">
                      {t('HR Department Email', 'بريد الموارد البشرية')}
                    </span>
                    <a
                      href={`mailto:${siteConfig.contact.hrEmail}`}
                      className="font-mono font-extrabold text-teal-700 hover:underline"
                    >
                      {siteConfig.contact.hrEmail}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-800 text-white">
                    <ShieldCheck className="h-4 w-4" />
                  </div>
                  <div className="text-xs leading-relaxed text-slate-600">
                    <strong className="block text-slate-900">
                      {t('PDF Security Requirements', 'شروط ملف السيرة الذاتية')}
                    </strong>
                    {t(
                      `PDF format only (.pdf), maximum ${Math.round(MAX_CV_BYTES / (1024 * 1024))} MB, unencrypted, without scripts or embedded executables.`,
                      'ملف PDF فقط بحد أقصى ٥ ميجابايت، غير محمي بكلمة مرور وخالٍ من السكربتات أو الملفات المضمنة.'
                    )}
                  </div>
                </div>
              </div>

              <div className="mt-6 border-t border-teal-200/70 pt-4 text-xs text-slate-600">
                {t('Looking for sales or supplier procurement?', 'هل تبحث عن المبيعات أو المشتريات؟')}{' '}
                <Link href="/contact" className="font-bold text-teal-700 hover:underline">
                  {t('Go to Contact Page →', 'الانتقال لصفحة التواصل ←')}
                </Link>
              </div>
            </div>
          </Reveal>

          <Reveal className="lg:col-span-7">
            <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm sm:p-10">
              <h3 className="text-2xl font-bold text-slate-900">
                {t('Job Application Form', 'نموذج التقديم على وظيفة')}
              </h3>
              <p className="mt-2 text-sm text-slate-500">
                {t(
                  `Applications and PDF CVs are sent directly to ${siteConfig.contact.hrEmail}.`,
                  `يتم إرسال الطلب والسيرة الذاتية مباشرة إلى ${siteConfig.contact.hrEmail}.`
                )}
              </p>

              {successReference ? (
                <div className="mt-8 rounded-2xl border border-emerald-200 bg-emerald-50 p-8 text-center">
                  <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                    <CheckCircle2 className="h-8 w-8" />
                  </div>
                  <h4 className="text-xl font-bold text-emerald-950">
                    {t('Application Sent to HR', 'تم إرسال طلبك إلى الموارد البشرية')}
                  </h4>
                  <p className="mt-2 text-sm text-emerald-800">
                    {t(
                      `Your application and CV have been submitted to ${siteConfig.contact.hrEmail}.`,
                      `تم استلام طلب التوظيف وإرسال سيرتك الذاتية إلى ${siteConfig.contact.hrEmail}.`
                    )}
                  </p>
                  <div className="mt-4 inline-block rounded-lg border border-emerald-300 bg-white px-4 py-2">
                    <span className="block text-xs font-medium uppercase text-slate-500 rtl:normal-case">
                      {t('Application Reference', 'رقم المرجع')}
                    </span>
                    <span className="font-mono text-base font-bold text-emerald-700">
                      {successReference}
                    </span>
                  </div>
                  <div className="mt-6">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setSuccessReference(null)}
                      className="border-emerald-300 text-emerald-800 hover:bg-emerald-100"
                    >
                      {t('Submit Another Application', 'تقديم طلب آخر')}
                    </Button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-5">
                  <input
                    type="text"
                    className="hidden"
                    tabIndex={-1}
                    autoComplete="off"
                    aria-hidden="true"
                    {...register('website_url_hp')}
                  />

                  {errorMessage && (
                    <div
                      role="alert"
                      className="flex items-start gap-3 rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800"
                    >
                      <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
                      <span>{errorMessage}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-700 rtl:normal-case rtl:tracking-normal">
                        {t('Full Name *', 'الاسم الكامل *')}
                      </label>
                      <Input
                        placeholder={t('e.g. Ahmed Hassan', 'مثال: أحمد حسن')}
                        leftIcon={<User className="h-4 w-4" />}
                        error={errors.full_name?.message}
                        {...register('full_name', {
                          required: t('Full name is required', 'الاسم الكامل مطلوب'),
                          minLength: {
                            value: 2,
                            message: t('Name must be at least 2 characters', 'الاسم قصير جداً'),
                          },
                        })}
                      />
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-700 rtl:normal-case rtl:tracking-normal">
                        {t('Email Address *', 'البريد الإلكتروني *')}
                      </label>
                      <Input
                        type="email"
                        placeholder="name@example.com"
                        leftIcon={<Mail className="h-4 w-4" />}
                        error={errors.email?.message}
                        {...register('email', {
                          required: t('Email is required', 'البريد الإلكتروني مطلوب'),
                          pattern: {
                            value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                            message: t('Invalid email address', 'صيغة البريد الإلكتروني غير صحيحة'),
                          },
                        })}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-700 rtl:normal-case rtl:tracking-normal">
                        {t('Phone / Mobile *', 'رقم الهاتف / المحمول *')}
                      </label>
                      <Input
                        placeholder="010 0000 0000"
                        leftIcon={<Phone className="h-4 w-4" />}
                        error={errors.phone?.message}
                        {...register('phone', {
                          required: t('Phone number is required', 'رقم الهاتف مطلوب'),
                          minLength: {
                            value: 7,
                            message: t('Please enter a valid phone number', 'يرجى إدخال رقم صحيح'),
                          },
                        })}
                      />
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-700 rtl:normal-case rtl:tracking-normal">
                        {t('Position / Department *', 'الوظيفة أو القسم المطلوب *')}
                      </label>
                      <Input
                        placeholder={t('e.g. Regulatory Affairs Specialist', 'مثال: أخصائي مبيعات دوائية')}
                        leftIcon={<Briefcase className="h-4 w-4" />}
                        error={errors.position?.message}
                        {...register('position', {
                          required: t('Position of interest is required', 'يرجى تحديد الوظيفة المطلوبة'),
                          minLength: {
                            value: 2,
                            message: t('Position is too short', 'اسم الوظيفة قصير جداً'),
                          },
                        })}
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="career-cv-upload"
                      className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-700 rtl:normal-case rtl:tracking-normal"
                    >
                      {t('CV / Resume (PDF Only, Max 5 MB) *', 'السيرة الذاتية (PDF فقط، بحد أقصى ٥ ميجابايت) *')}
                    </label>
                    <label
                      htmlFor="career-cv-upload"
                      className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-6 text-center transition ${
                        fileError
                          ? 'border-rose-400 bg-rose-50/60'
                          : selectedFile
                          ? 'border-teal-500 bg-teal-50/50'
                          : 'border-slate-300 bg-slate-50 hover:border-teal-500'
                      }`}
                    >
                      {selectedFile ? (
                        <div className="flex items-center gap-2.5 text-sm font-bold text-teal-800">
                          <FileText className="h-5 w-5 shrink-0 text-teal-600" />
                          <span className="truncate max-w-xs">{selectedFile.name}</span>
                          <span className="font-mono text-xs text-slate-500">
                            ({(selectedFile.size / 1024).toFixed(0)} KB)
                          </span>
                        </div>
                      ) : (
                        <>
                          <Upload className="mb-2 h-6 w-6 text-teal-600" />
                          <span className="text-sm font-semibold text-slate-700">
                            {t('Click to select your PDF CV', 'اضغط لاختيار ملف السيرة الذاتية (PDF)')}
                          </span>
                          <span className="mt-1 text-xs text-slate-500">
                            {t('.pdf up to 5 MB', 'صيغة PDF بحد أقصى ٥ ميجابايت')}
                          </span>
                        </>
                      )}
                      <input
                        key={cvInputKey}
                        id="career-cv-upload"
                        type="file"
                        accept=".pdf,application/pdf"
                        onChange={handleFileChange}
                        className="sr-only"
                      />
                    </label>
                    {fileError && (
                      <p role="alert" className="mt-1.5 text-xs font-medium text-rose-600">
                        {fileError}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-700 rtl:normal-case rtl:tracking-normal">
                      {t('Cover Note / Experience Summary (Optional)', 'نبذة مختصرة أو رسالة إضافية (اختياري)')}
                    </label>
                    <Textarea
                      rows={3}
                      placeholder={t(
                        'Briefly share your years of experience, specialization, or availability...',
                        'اذكر بإيجاز سنوات الخبرة أو التخصص أو موعد التفرغ المتاح...'
                      )}
                      error={errors.message?.message}
                      {...register('message')}
                    />
                  </div>

                  <Button
                    type="submit"
                    variant="teal"
                    size="lg"
                    isLoading={isSubmitting}
                    className="w-full font-bold"
                  >
                    {t('Send Application to HR', 'إرسال الطلب إلى الموارد البشرية')}
                    <Send className="h-4 w-4 rtl:rotate-180" />
                  </Button>
                </form>
              )}
            </div>
          </Reveal>
        </div>
      </SectionShell>
    </>
  );
};
