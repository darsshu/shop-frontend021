import type { ProductData, SiteSettingsData } from '@/types';

/**
 * Clean fallback defaults rendered strictly if the backend API is unreachable
 * during static build. Contains zero fabricated specs and zero Admin CMS instructions.
 */
export const FALLBACK_PRODUCT: ProductData = {
  _id: null,
  name: 'Series One',
  slug: 'series-one',
  tagline: 'Precision Industrial Product',
  shortDescription:
    'Built for dependable everyday performance with direct manufacturer inquiry, clear documentation, and responsive customer support.',
  fullDescription:
    'Designed with focus and durability in mind, our flagship product serves architectural and industrial requirements directly.\n\nReach out via our inquiry form or WhatsApp for verified specifications, availability, and project-specific guidance.',
  mainImage: {
    url: '/images/hero-product.jpg',
    alt: 'Studio monochrome photograph of the flagship product',
  },
  galleryImages: [
    {
      url: '/images/hero-product.jpg',
      alt: 'Primary studio front profile view',
      caption: 'Primary Studio View',
      category: 'product',
    },
    {
      url: '/images/product-detail.jpg',
      alt: 'Macro finish and edge detail view',
      caption: 'Surface & Detail Study',
      category: 'product',
    },
    {
      url: '/images/app-architecture.jpg',
      alt: 'Architectural environment application view',
      caption: 'Architectural Setting',
      category: 'application',
    },
    {
      url: '/images/app-industrial.jpg',
      alt: 'Industrial assembly workspace view',
      caption: 'Assembly & Integration',
      category: 'application',
    },
    {
      url: '/images/company-studio.jpg',
      alt: 'Minimalist design and engineering studio',
      caption: 'Studio Environment',
      category: 'company',
    },
  ],
  features: [
    {
      title: 'Precision Construction',
      description: 'Focused industrial build engineered for clean fit and consistent finish.',
      icon: 'Layers',
    },
    {
      title: 'Consistent Output',
      description: 'Maintains reliable performance across routine and project-scale requirements.',
      icon: 'Target',
    },
    {
      title: 'Clean Integration',
      description: 'Adapts smoothly into architectural, workshop, and OEM assembly setups.',
      icon: 'Maximize2',
    },
    {
      title: 'Direct Support',
      description: 'Direct communication via inquiry form, phone, and WhatsApp.',
      icon: 'Headphones',
    },
  ],
  benefits: [
    {
      title: 'Straightforward Ordering',
      description: 'Direct communication with our team for quotations, availability, and lead times.',
    },
    {
      title: 'Verified Documentation',
      description: 'Request official specifications and technical guidance directly upon inquiry.',
    },
    {
      title: 'Responsive Follow-Up',
      description: 'Fast assistance through structured inquiry tracking and WhatsApp support.',
    },
  ],
  specifications: [],
  applications: [
    {
      title: 'Architectural Installations',
      industry: 'Architecture & Interiors',
      description:
        'Suitable for modern commercial and residential architectural projects requiring clean visual integration.',
      benefit: 'Clean finish and dependable fit for structured installations.',
      image: {
        url: '/images/app-architecture.jpg',
        alt: 'Minimalist architectural facade application',
      },
    },
    {
      title: 'Industrial & Workshop Use',
      industry: 'Manufacturing & Assembly',
      description:
        'Designed for practical workshop workflows, structured assembly, and OEM applications.',
      benefit: 'Consistent handling across repeat project requirements.',
      image: {
        url: '/images/app-industrial.jpg',
        alt: 'Precision industrial workspace application',
      },
    },
  ],
  whyChooseUs: [
    {
      title: 'Quality',
      description: 'Careful attention to material handling, finishing, and final dispatch.',
      icon: 'Award',
    },
    {
      title: 'Reliability',
      description: 'Clear communication on stock availability, timelines, and delivery.',
      icon: 'ShieldCheck',
    },
    {
      title: 'Performance',
      description: 'Built for steady day-to-day operation across intended use cases.',
      icon: 'Gauge',
    },
    {
      title: 'Durability',
      description: 'Thoughtful construction suited for long-term service environments.',
      icon: 'HardHat',
    },
    {
      title: 'Customer Support',
      description: 'Direct access to our team by phone, inquiry form, and WhatsApp.',
      icon: 'MessageSquare',
    },
  ],
  faqs: [
    {
      question: 'How do I request pricing or a formal quotation?',
      answer:
        'Submit the inquiry form on our Contact or Product page with your required quantity and location, or reach out directly via WhatsApp for a prompt response.',
    },
    {
      question: 'How can I receive technical specifications?',
      answer:
        'Contact our team through the inquiry form or WhatsApp and we will share the official technical details relevant to your requirement.',
    },
    {
      question: 'Do you support bulk or project-specific inquiries?',
      answer:
        'Yes. Include your company name, project scope, and timeline in the inquiry form so our team can respond with accurate availability and guidance.',
    },
  ],
  brochureUrl: '',
  seoTitle: 'Series One | Product Showcase',
  seoDescription:
    'Explore product overview, applications, gallery, and direct WhatsApp or inquiry form contact.',
  isPublished: true,
};

export const FALLBACK_SETTINGS: SiteSettingsData = {
  companyName: 'KOVA',
  companyTagline: 'Focused single-product engineering and direct customer inquiries.',
  logoUrl: '',
  logoText: 'KOVA',
  email: '',
  phone: '',
  whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '',
  address: '',
  city: '',
  country: '',
  businessHours: 'Mon – Sat, 09:30 – 18:30',
  socialLinks: {
    linkedin: '',
    instagram: '',
    facebook: '',
    youtube: '',
    twitter: '',
  },
  about: {
    story:
      'Focused on delivering a single flagship product with transparent communication, dependable supply, and attentive customer support.',
    background:
      'Dedicated to presenting our flagship product clearly with direct inquiry and WhatsApp assistance.',
    mission:
      'To provide dependable product quality backed by clear documentation and responsive customer service.',
    vision:
      'To build long-term customer trust through consistency, honesty, and straightforward support.',
    qualityCommitment:
      'Every inquiry, shipment, and support request is handled directly with attention to detail and accountability.',
    values: [
      {
        title: 'Clarity',
        description: 'Clear product information, honest specifications, and direct communication.',
      },
      {
        title: 'Consistency',
        description: 'Disciplined execution across every inquiry and shipment.',
      },
      {
        title: 'Accountability',
        description: 'Responsive support before and after your inquiry is received.',
      },
    ],
    companyImages: [
      {
        url: '/images/company-studio.jpg',
        alt: 'Minimalist concrete and glass studio interior',
        caption: 'Design & Inquiry Studio',
      },
    ],
  },
  seo: {
    defaultTitle: 'KOVA | Single-Product Business Website',
    defaultDescription:
      'Explore our flagship product, applications, and submit an inquiry directly via form or WhatsApp.',
    ogImageUrl: '/images/hero-product.jpg',
    siteName: 'KOVA',
  },
  footerNote: '',
};
