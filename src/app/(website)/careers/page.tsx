import type { Metadata } from 'next';
import { CareersPageClient } from './CareersPageClient';

export const metadata: Metadata = {
  title: 'Work with Us | DELTACHEM Careers',
  description:
    'Join DELTACHEM in pharmaceutical, veterinary, cosmetic, and nutraceutical raw material distribution and logistics. Send your CV to Hr@deltachem.com.eg.',
};

export default function CareersPage() {
  return <CareersPageClient />;
}

