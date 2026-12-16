import { z } from 'zod';

export const INQUIRY_TYPES = [
  'product_quote',
  'buffer_stock',
  'regulatory_dossier',
  'principal_agency',
  'general',
] as const;

export type InquiryType = (typeof INQUIRY_TYPES)[number];

export const contactInquirySchema = z.object({
  company_name: z
    .string()
    .trim()
    .min(2, { message: 'Company name must be at least 2 characters.' })
    .max(120, { message: 'Company name is too long.' }),
  contact_person: z
    .string()
    .trim()
    .min(2, { message: 'Contact person name must be at least 2 characters.' })
    .max(80, { message: 'Contact name is too long.' }),
  email: z
    .string()
    .trim()
    .email({ message: 'Please enter a valid corporate or business email address.' }),
  phone: z
    .string()
    .trim()
    .min(7, { message: 'Please enter a valid telephone or mobile number.' })
    .max(25, { message: 'Telephone number is too long.' }),
  inquiry_type: z.enum(INQUIRY_TYPES),
  message: z
    .string()
    .trim()
    .min(5, { message: 'Please provide details for your inquiry (at least 5 characters).' })
    .max(4000, { message: 'Message is too long.' }),
  website_url_hp: z.string().max(0, { message: 'Spam detected.' }).optional(),
});

export type ContactInquiryValues = z.infer<typeof contactInquirySchema>;

export const careerApplicationSchema = z.object({
  full_name: z
    .string()
    .trim()
    .min(2, { message: 'Full name must be at least 2 characters.' })
    .max(100, { message: 'Full name is too long.' }),
  email: z
    .string()
    .trim()
    .email({ message: 'Please enter a valid email address.' }),
  phone: z
    .string()
    .trim()
    .min(7, { message: 'Please enter a valid phone or mobile number.' })
    .max(25, { message: 'Phone number is too long.' }),
  position: z
    .string()
    .trim()
    .min(2, { message: 'Please specify the position or department of interest.' })
    .max(120, { message: 'Position name is too long.' }),
  message: z
    .string()
    .trim()
    .max(3000, { message: 'Message is too long.' })
    .optional(),
  website_url_hp: z.string().max(0, { message: 'Spam detected.' }).optional(),
});

export type CareerApplicationValues = z.infer<typeof careerApplicationSchema>;

