import React from 'react';

interface SectionHeaderProps {
  eyebrow: string;
  title: string;
  description?: string;
  /** Semantic heading level. Use 'h1' once per page for hero headers. */
  as?: 'h1' | 'h2';
  /** Use on dark/forest/navy backgrounds */
  onDark?: boolean;
  align?: 'start' | 'center';
  className?: string;
  children?: React.ReactNode;
}

/** Clean, spacious section header with optical typography and bilingual tracking. */
export const SectionHeader: React.FC<SectionHeaderProps> = ({
  eyebrow,
  title,
  description,
  as = 'h2',
  onDark = false,
  align = 'start',
  className = '',
  children,
}) => {
  const Heading = as;
  return (
  <div
    className={`flex flex-col gap-3.5 ${align === 'center' ? 'items-center text-center' : 'items-start'} ${className}`}
  >
    <span
      className={`inline-flex items-center gap-3 text-xs font-extrabold uppercase tracking-[0.16em] rtl:normal-case rtl:tracking-normal ${
        onDark ? 'text-teal-400' : 'text-teal-600'
      }`}
    >
      <span aria-hidden="true" className="h-0.5 w-8 rounded-full bg-amber-500" />
      {eyebrow}
    </span>

    <Heading
      className={`text-[clamp(1.65rem,1.2rem+1.8vw,2.75rem)] font-extrabold leading-[1.15] tracking-tight rtl:tracking-normal ${
        onDark ? 'text-white' : 'text-slate-900'
      }`}
    >
      {title}
    </Heading>

    {description && (
      <p
        className={`max-w-2xl text-base leading-relaxed lg:text-lg ${
          onDark ? 'text-slate-200' : 'text-slate-600'
        }`}
      >
        {description}
      </p>
    )}

    {children}
  </div>
  );
};
