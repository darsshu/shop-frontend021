export interface MediaRef {
  url: string;
  alt: string;
  publicId?: string;
}

export interface GalleryItem extends MediaRef {
  caption?: string;
  category?: 'product' | 'application' | 'company';
}

export interface FeatureItem {
  title: string;
  description: string;
  icon: string;
}

export interface BenefitItem {
  title: string;
  description: string;
}

export interface SpecificationItem {
  label: string;
  value: string;
  group?: string;
}

export interface ApplicationItem {
  title: string;
  description: string;
  industry?: string;
  benefit?: string;
  image?: MediaRef;
}

export interface WhyChooseItem {
  title: string;
  description: string;
  icon?: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface ProductData {
  _id?: string | null;
  name: string;
  slug: string;
  tagline: string;
  shortDescription: string;
  fullDescription: string;
  mainImage: MediaRef;
  galleryImages: GalleryItem[];
  features: FeatureItem[];
  benefits: BenefitItem[];
  specifications: SpecificationItem[];
  applications: ApplicationItem[];
  whyChooseUs: WhyChooseItem[];
  faqs: FaqItem[];
  brochureUrl: string;
  brochurePublicId?: string;
  seoTitle: string;
  seoDescription: string;
  isPublished: boolean;
  updatedAt?: string;
}

export interface SiteSettingsData {
  companyName: string;
  companyTagline: string;
  logoUrl: string;
  logoPublicId?: string;
  logoText: string;
  email: string;
  phone: string;
  whatsappNumber: string;
  address: string;
  city: string;
  country: string;
  businessHours: string;
  socialLinks: {
    linkedin: string;
    instagram: string;
    facebook: string;
    youtube: string;
    twitter: string;
  };
  about: {
    story: string;
    background: string;
    mission: string;
    vision: string;
    qualityCommitment: string;
    values: BenefitItem[];
    companyImages: GalleryItem[];
  };
  seo: {
    defaultTitle: string;
    defaultDescription: string;
    ogImageUrl: string;
    siteName: string;
  };
  footerNote: string;
}

export interface PublicSitePayload {
  product: ProductData | null;
  settings: SiteSettingsData;
  source?: string;
}

export type InquiryStatus =
  | 'New'
  | 'Contacted'
  | 'In Progress'
  | 'Converted'
  | 'Rejected';

export const INQUIRY_STATUSES: InquiryStatus[] = [
  'New',
  'Contacted',
  'In Progress',
  'Converted',
  'Rejected',
];

export interface InquiryRecord {
  _id: string;
  name: string;
  phone: string;
  email: string;
  company: string;
  subject: string;
  message: string;
  productId?: string;
  productName: string;
  source: string;
  status: InquiryStatus;
  adminNotes: string;
  followUpWhatsAppUrl?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface InquiryCounts {
  Total: number;
  New: number;
  Contacted: number;
  'In Progress': number;
  Converted: number;
  Rejected: number;
}

export interface AdminContactSettings {
  address: string;
  city: string;
  country: string;
  whatsappNumber: string;
}

export interface AdminProfile {
  id: string;
  email: string;
  name: string;
  role: 'admin';
  lastLoginAt?: string;
}
