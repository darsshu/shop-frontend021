import type { ProductData, SiteSettingsData } from '@/types';
import { CATALOG_META, RELEXBOND_PRODUCTS } from './relexbond-catalog';

/**
 * Clean fallback defaults rendered only if the backend API is unreachable.
 * Personal contact details (phone, email, address, logo) stay blank so
 * live backend `settings` always remain the single source of truth.
 */
export const FALLBACK_PRODUCT: ProductData = {
  _id: null,
  name: 'Tile Adhesives, Epoxy Grout & Waterproofing Chemicals',
  slug: 'tile-adhesives-range',
  tagline: CATALOG_META.tagline,
  shortDescription:
    'High-quality Tile Adhesives, Epoxy Grouts, and Waterproofing Chemicals for modern construction and tiling applications.',
  fullDescription:
    'Driven by a commitment to quality, performance, and reliability, our EN 12004 classified adhesives (TYPE-1-C1T through TYPE-4-C2TE S1), resin-based Epoxy Grout, Polymer Tile Grout, Grout Admix, SBR waterproofing liquid, and heavy-duty Tile Cleaner deliver confidence at every stage of construction.',
  mainImage: {
    url: CATALOG_META.bannerImage,
    alt: 'Tile Adhesives, Epoxy Grout & Waterproofing Chemicals',
  },
  galleryImages: [
    {
      url: '/images/catalog/application-tile-fixing.webp',
      alt: 'Tile fixing application on wall and floor',
      caption: 'Tile Fixing Solutions',
      category: 'product',
    },
    {
      url: '/images/catalog/about.webp',
      alt: 'Tile adhesive applied with notched trowel',
      caption: 'Polymer Modified Bond',
      category: 'product',
    },
    {
      url: '/images/catalog/application-wet-areas.webp',
      alt: 'Wet area bathroom and pool tiling',
      caption: 'Wet Areas',
      category: 'application',
    },
    {
      url: '/images/catalog/application-waterproofing.webp',
      alt: 'Waterproofing and repair plaster',
      caption: 'Repair & Waterproofing',
      category: 'application',
    },
    {
      url: '/images/catalog/application-high-traffic.webp',
      alt: 'High traffic commercial tiling',
      caption: 'High Traffic Areas',
      category: 'application',
    },
  ],
  features: [
    {
      title: 'Consistent product quality',
      description: 'Driven by a commitment to quality, performance, and reliability.',
      icon: 'ShieldCheck',
    },
    {
      title: 'Dependable performance',
      description:
        'Strong bonding, durable finishes, effective waterproofing, and long-lasting protection.',
      icon: 'Layers',
    },
    {
      title: 'EN 12004 classified range',
      description: 'Complete C1T, C2T, C2TE, and C2TE S1 adhesive grades.',
      icon: 'Award',
    },
    {
      title: 'Customer-focused approach',
      description:
        'Lasting relationships with dealers, distributors, contractors, architects, and construction professionals.',
      icon: 'Headphones',
    },
  ],
  benefits: [
    {
      title: 'EN 12004 Certified Grades',
      description: 'Complete C1T, C2T, C2TE, and C2TE S1 portfolio for interior and heavy-duty exterior projects.',
    },
    {
      title: 'Complete Tiling System',
      description: 'Adhesives, Epoxy & Tile Grouts, Grout Admix, SBR Waterproofing Liquid, and Tile Cleaner.',
    },
    {
      title: 'Direct Project & Dealer Support',
      description: 'Fast quotations, test reports, and technical selection guidance via inquiry form or WhatsApp.',
    },
  ],
  specifications: RELEXBOND_PRODUCTS[0].specs.map((s) => ({
    group: 'SUPER POWER (TYPE-1-C1T)',
    label: s.property,
    value: s.result,
  })),
  applications: [
    {
      title: 'Tile fixing',
      industry: 'Walls & Floors',
      description:
        'Ceramic and vitrified tiles, marble, granite and natural stone on walls and floors.',
      benefit: 'Strong polymer-modified bond across interior and exterior installations.',
      image: {
        url: '/images/catalog/application-tile-fixing.webp',
        alt: 'Tile fixing application',
      },
    },
    {
      title: 'Wet areas',
      industry: 'Water Resistance',
      description: 'Kitchens, bathrooms, swimming pools and fountains.',
      benefit: 'Reliable adhesion and stain-free epoxy grout protection in moisture-heavy zones.',
      image: {
        url: '/images/catalog/application-wet-areas.webp',
        alt: 'Wet area application',
      },
    },
    {
      title: 'Repair & waterproofing',
      industry: 'Protection',
      description: 'Bond coating, waterproof repair plaster and crack repair.',
      benefit: 'Prevents leakage and dampness while boosting repair mortar durability.',
      image: {
        url: '/images/catalog/application-waterproofing.webp',
        alt: 'Waterproofing repair application',
      },
    },
    {
      title: 'High traffic areas',
      industry: 'Commercial',
      description: 'Hospitals, operation theatres, restaurants and cafeterias.',
      benefit: 'High compressive strength, chemical resistance and easy maintenance.',
      image: {
        url: '/images/catalog/application-high-traffic.webp',
        alt: 'High traffic commercial tiling',
      },
    },
  ],
  whyChooseUs: [],
  faqs: [],
  brochureUrl: '',
  seoTitle: 'Tile Adhesive, Epoxy Grout & Waterproofing Chemicals',
  seoDescription:
    'Manufacturer and supplier of high-quality tile adhesives, epoxy grouts, waterproofing chemicals and tile cleaners for modern construction and tiling applications.',
  isPublished: true,
};

export const FALLBACK_SETTINGS: SiteSettingsData = {
  companyName: '',
  companyTagline: CATALOG_META.tagline,
  logoUrl: '',
  logoText: '',
  email: '',
  phone: '',
  whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '',
  address: '',
  city: '',
  country: '',
  businessHours: '',
  socialLinks: {
    linkedin: '',
    instagram: '',
    facebook: '',
    youtube: '',
    twitter: '',
  },
  about: {
    story: '',
    background: '',
    mission: '',
    vision: '',
    qualityCommitment: '',
    values: [],
    companyImages: [
      {
        url: CATALOG_META.aboutImage,
        alt: 'Tile adhesive application with notched trowel',
        caption: 'Precision Tile Fixing',
      },
    ],
  },
  seo: {
    defaultTitle: 'Tile Adhesive, Epoxy Grout & Waterproofing Chemicals',
    defaultDescription:
      'High-quality tile adhesives, epoxy grouts, waterproofing chemicals and tile cleaners for modern construction and tiling applications.',
    ogImageUrl: CATALOG_META.bannerImage,
    siteName: '',
  },
  footerNote: '',
};
