import { Metadata } from 'next';
import { ContactPageClient } from './ContactPageClient';

export const metadata: Metadata = {
  title: 'Contact DELTACHEM | Cairo Office, 10th of Ramadan HQ & Warehouse',
  description:
    'Contact DELTACHEM Cairo Head Office (64 Abdel Aziz Hegazy St, Gesr El-Suez, Tel: 0226988187 / 0226988217) and Headquarters & Warehouse (Block 3L06, Al Tajamouat Industrial Park, 10th of Ramadan City, Tel: 055 4334141 / 055 4334142).',
};

export default function ContactPage() {
  return <ContactPageClient />;
}
