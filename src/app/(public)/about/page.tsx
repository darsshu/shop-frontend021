import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, MessageCircle } from 'lucide-react';
import { fetchPublicSiteData } from '@/lib/public-api';
import { CATALOG_META, EN_12004_STANDARDS } from '@/lib/relexbond-catalog';
import { SITE_URL, buildWhatsAppUrl } from '@/lib/utils';
import { DisclaimerBar } from '@/components/public/DisclaimerBar';
import { JsonLd } from '@/components/public/JsonLd';
import {
  EditorialEyebrow,
  HeroMediaReveal,
  MaskReveal,
  MotionReveal,
  SpecimenFrame,
  StaggerContainer,
  StaggerItem,
} from '@/components/public/MotionPrimitives';

export async function generateMetadata(): Promise<Metadata> {
  const { settings } = await fetchPublicSiteData();
  const brand = settings.companyName || settings.logoText || '';
  return {
    title: brand ? `About Us | ${brand}` : 'About Us',
    description:
      settings.about?.background ||
      'High-quality tile adhesives, epoxy grouts, waterproofing chemicals and tile cleaners engineered for strong bonding, durable finishes and long-lasting protection.',
    alternates: { canonical: '/about' },
  };
}

const DEFAULT_MISSION_PILLARS = [
  {
    index: '01',
    title: 'Our mission',
    description:
      'To develop construction chemical solutions designed to provide strong bonding, durable finishes, effective waterproofing, and long-lasting protection.',
  },
  {
    index: '02',
    title: 'Our vision',
    description:
      'To build lasting relationships with dealers, distributors, contractors, architects, and construction professionals.',
  },
  {
    index: '03',
    title: 'Our focus',
    description:
      'Consistent product quality, dependable performance, and practical solutions that make installation easier and more efficient for professionals.',
  },
  {
    index: '04',
    title: 'Our approach',
    description:
      'A customer-focused approach and a dedication to continuous improvement.',
  },
];

export default async function AboutPage() {
  const { settings } = await fetchPublicSiteData();
  const companyName = settings.companyName || settings.logoText || 'Our Company';
  const whatsappUrl = buildWhatsAppUrl({
    whatsappNumber: settings.whatsappNumber,
    productName: companyName,
    message: 'Hello, I would like to connect with your team.',
  });

  const pillars = [
    {
      index: '01',
      title: 'Our mission',
      description: settings.about?.mission || DEFAULT_MISSION_PILLARS[0].description,
    },
    {
      index: '02',
      title: 'Our vision',
      description: settings.about?.vision || DEFAULT_MISSION_PILLARS[1].description,
    },
    {
      index: '03',
      title: 'Our focus',
      description:
        settings.about?.qualityCommitment || DEFAULT_MISSION_PILLARS[2].description,
    },
    DEFAULT_MISSION_PILLARS[3],
  ];

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
      { '@type': 'ListItem', position: 2, name: 'About Us', item: `${SITE_URL}/about` },
    ],
  };

  return (
    <>
      <JsonLd data={breadcrumbSchema} />

      {/* Hero */}
      <section className="relative bg-white border-b border-line page-hero-pad overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-grid-subtle mask-radial-fade"
        />
        <div className="relative container-page space-y-6 sm:space-y-8">
          <nav aria-label="Breadcrumb" className="text-xs uppercase tracking-[0.16em] text-muted">
            <Link href="/" className="hover:text-ink transition-colors">
              Home
            </Link>
            <span className="mx-2 text-silver">/</span>
            <span className="text-ink">About Us</span>
          </nav>

          <div className="space-y-4 max-w-3xl">
            <MotionReveal immediate y={10}>
              <EditorialEyebrow label="About us" />
            </MotionReveal>
            <MaskReveal immediate delay={0.08}>
              <h1 className="text-hero font-semibold text-ink">
                {companyName}
              </h1>
            </MaskReveal>
            <p className="text-lead text-muted">
              {settings.companyTagline || CATALOG_META.tagline}
            </p>
          </div>

          <HeroMediaReveal>
            <SpecimenFrame
              indexLabel={settings.city || 'QUALITY'}
              label={CATALOG_META.tagline}
              aspectClass="aspect-[16/9]"
              parallaxOffset={22}
            >
              <Image
                src={CATALOG_META.aboutBannerImage}
                alt={`${companyName} construction chemical solutions`}
                fill
                priority
                sizes="100vw"
                className="object-cover"
              />
            </SpecimenFrame>
          </HeroMediaReveal>
        </div>
      </section>

      {/* Story */}
      <section className="bg-surface border-b border-line py-12 sm:py-20 lg:py-24">
        <div className="container-page grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
          <MotionReveal y={22} className="lg:col-span-5">
            <SpecimenFrame
              indexLabel="APPLICATION"
              label="Tile adhesive being applied with a notched trowel"
              aspectClass="aspect-[4/3]"
              parallaxOffset={18}
            >
              <Image
                src={CATALOG_META.aboutImage}
                alt="Tile adhesive being applied with a notched trowel"
                fill
                loading="lazy"
                sizes="(max-width: 1024px) 100vw, 42vw"
                className="object-cover"
              />
            </SpecimenFrame>
          </MotionReveal>

          <MotionReveal y={20} delay={0.08} className="lg:col-span-7 space-y-5">
            {settings.about?.story ? (
              <div className="space-y-4 text-sm sm:text-base leading-relaxed text-muted whitespace-pre-line">
                {settings.about.story}
              </div>
            ) : (
              <>
                <p className="text-sm sm:text-base leading-relaxed text-ink">
                  Specializing in high-quality Tile Adhesives, Epoxy Grouts, and Waterproofing
                  Chemicals for modern construction and tiling applications.
                </p>
                <p className="text-sm sm:text-base leading-relaxed text-muted">
                  Driven by a commitment to quality, performance, and reliability, we develop
                  construction chemical solutions designed to provide strong bonding, durable
                  finishes, effective waterproofing, and long-lasting protection across
                  residential, commercial, and industrial projects.
                </p>
                <p className="text-sm sm:text-base leading-relaxed text-muted">
                  From tile fixing and joint filling to protection against water and moisture, our
                  complete product range is created to deliver confidence at every stage of
                  construction.
                </p>
              </>
            )}
            <div className="pt-2">
              <Link
                href="/products"
                className="btn-sweep-dark group inline-flex items-center justify-center gap-2 min-h-[50px] px-7 bg-ink text-white text-xs font-medium uppercase tracking-[0.16em]"
              >
                <span>See our products</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
            </div>
          </MotionReveal>
        </div>
      </section>

      {/* Mission & Vision 01–04 */}
      <section className="bg-white border-b border-line py-12 sm:py-20 lg:py-24">
        <div className="container-page grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-4 space-y-4">
            <EditorialEyebrow label="Mission & vision" />
            <MaskReveal>
              <h2 className="text-section font-semibold text-ink">
                What we <span className="italic font-normal text-muted">work for.</span>
              </h2>
            </MaskReveal>
            <p className="text-sm text-muted leading-relaxed">
              Driven by a commitment to quality, performance, and reliability.
            </p>
          </div>

          <StaggerContainer className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {pillars.map((pillar) => (
              <StaggerItem key={pillar.index} className="h-full">
                <div className="card-architectural box-elevated corner-brackets h-full p-6 space-y-3">
                  <span className="text-[11px] font-medium uppercase tracking-[0.2em] text-silver tabular-nums">
                    {pillar.index}
                  </span>
                  <h3 className="font-display text-xl font-medium text-ink">{pillar.title}</h3>
                  <p className="text-sm leading-relaxed text-muted">{pillar.description}</p>
                </div>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>
      </section>

      {/* EN 12004 Standards */}
      <section className="relative bg-charcoal text-white border-b border-line-dark py-12 sm:py-20 lg:py-24 overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-grid-dark mask-radial-fade"
        />
        <div className="relative container-page space-y-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:items-end">
            <div className="lg:col-span-7 space-y-3">
              <EditorialEyebrow label="Standards" inverted />
              <MaskReveal>
                <h2 className="text-section font-semibold text-white">
                  Tile adhesives by{' '}
                  <span className="italic font-normal text-silver">EN 12004 type.</span>
                </h2>
              </MaskReveal>
            </div>
            <p className="lg:col-span-5 text-sm sm:text-base text-white/75 leading-relaxed">
              Every tile adhesive is listed with its EN 12004 classification and ISO adhesive
              specification.
            </p>
          </div>

          <StaggerContainer className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {EN_12004_STANDARDS.map((std) => (
              <StaggerItem key={std.code} className="h-full">
                <Link
                  href={`/products/${std.productSlug}`}
                  className="card-architectural-dark box-elevated-dark corner-brackets corner-brackets-light group h-full p-6 flex flex-col justify-between gap-5"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-medium tracking-[0.18em] text-silver tabular-nums">
                        {std.index}
                      </span>
                      <span
                        className="px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-white"
                        style={{ backgroundColor: std.accentColor }}
                      >
                        {std.tensileForce}
                      </span>
                    </div>
                    <h3 className="font-display text-xl font-semibold text-white">
                      {std.code}
                    </h3>
                    <p className="text-xs font-medium uppercase tracking-[0.14em] text-silver">
                      {std.productName}
                    </p>
                    <p className="text-sm leading-relaxed text-white/75">{std.summary}</p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.14em] text-white/90 pt-3 border-t border-white/10">
                    <span>View {std.productName}</span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
                  </span>
                </Link>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>
      </section>

      {/* Warranty Disclaimer */}
      <DisclaimerBar companyName={companyName} />

      {/* Contact CTA */}
      <section className="bg-white py-10 sm:py-16">
        <div className="container-page flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
          <div className="space-y-2">
            <h2 className="font-display text-2xl sm:text-3xl font-medium text-ink">
              Start a conversation with our team
            </h2>
            <p className="text-sm text-muted">
              Ask about dealer terms, bulk project supply, or technical reports.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <Link
              href="/contact#inquiry-form"
              className="btn-sweep-dark group inline-flex items-center justify-center gap-2 min-h-[52px] px-7 bg-ink text-white text-xs font-medium uppercase tracking-[0.16em]"
            >
              <span>Contact Us</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
            {whatsappUrl && (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-sweep-light inline-flex items-center justify-center gap-2 min-h-[52px] px-7 border border-ink text-ink text-xs font-medium uppercase tracking-[0.16em]"
              >
                <MessageCircle className="h-4 w-4" />
                <span>WhatsApp</span>
              </a>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
