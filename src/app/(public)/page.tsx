import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, FileCheck2, MessageCircle } from 'lucide-react';
import { fetchPublicSiteData } from '@/lib/public-api';
import {
  CATALOG_META,
  RELEXBOND_APPLICATIONS,
  RELEXBOND_CERTIFICATES,
  RELEXBOND_PRODUCTS,
  TICKER_QUALITIES,
  WHY_CHOOSE_PILLARS,
} from '@/lib/relexbond-catalog';
import {
  SITE_URL,
  buildWhatsAppUrl,
  formatFullAddress,
  getDisplayPhone,
} from '@/lib/utils';
import dynamic from 'next/dynamic';
import { HeroShowcaseCarousel } from '@/components/public/HeroShowcaseCarousel';
import { ProductRangeTabs } from '@/components/public/ProductRangeTabs';
import { ProductPackVisual } from '@/components/public/ProductPackVisual';
import { IconRenderer } from '@/components/public/IconRenderer';
import { JsonLd } from '@/components/public/JsonLd';
import {
  EditorialEyebrow,
  EditorialMarquee,
  MaskReveal,
  MotionReveal,
  SpecimenFrame,
  StaggerContainer,
  StaggerItem,
} from '@/components/public/MotionPrimitives';

const InquiryForm = dynamic(
  () => import('@/components/public/InquiryForm').then((m) => m.InquiryForm),
  {
    loading: () => <div className="h-96 skeleton-shimmer border border-line" />,
  }
);

export async function generateMetadata(): Promise<Metadata> {
  const { settings } = await fetchPublicSiteData();
  const brand = settings.companyName || settings.logoText || '';
  const title =
    settings.seo?.defaultTitle ||
    (brand
      ? `${brand} | Tile Adhesive, Epoxy Grout & Waterproofing`
      : 'Tile Adhesive, Epoxy Grout & Waterproofing Chemicals');
  const description =
    settings.seo?.defaultDescription ||
    'High-quality tile adhesives, epoxy grouts, waterproofing chemicals and tile cleaners for modern construction and tiling applications.';

  return {
    title,
    description,
    alternates: { canonical: '/' },
    openGraph: {
      title,
      description,
      url: SITE_URL,
      siteName: brand || undefined,
      type: 'website',
      images: [{ url: CATALOG_META.bannerImage, alt: title }],
    },
  };
}

export default async function HomePage() {
  const { settings, product } = await fetchPublicSiteData();
  const companyName = settings.companyName || settings.logoText || '';
  const fullAddress = formatFullAddress(settings.address, settings.city, settings.country);
  const displayPhone = getDisplayPhone(settings.phone, settings.whatsappNumber);

  const whatsappUrl = buildWhatsAppUrl({
    whatsappNumber: settings.whatsappNumber,
    productName: companyName || 'Tile Adhesives & Construction Chemicals',
    message:
      'Hello, I am interested in your Tile Adhesives, Epoxy Grout & Waterproofing Chemicals.',
  });

  const organizationSchema = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: companyName || undefined,
    url: SITE_URL,
    logo: settings.logoUrl || undefined,
    email: settings.email || undefined,
    telephone: displayPhone || undefined,
    address: settings.address
      ? {
          '@type': 'PostalAddress',
          streetAddress: settings.address,
          addressLocality: settings.city || undefined,
          addressCountry: settings.country || undefined,
        }
      : undefined,
  };

  return (
    <>
      <JsonLd data={organizationSchema} />

      {/* 1. HERO SHOWCASE CAROUSEL */}
      <HeroShowcaseCarousel companyName={companyName} whatsappUrl={whatsappUrl} />

      {/* 2. PRODUCT QUALITIES MARQUEE */}
      <EditorialMarquee items={TICKER_QUALITIES} inverted />

      {/* 3. PRODUCT RANGE WITH CATEGORY TABS */}
      <section
        id="products"
        className="scroll-mt-24 bg-white border-b border-line section-pad"
      >
        <div className="container-page space-y-8 sm:space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:items-end">
            <div className="lg:col-span-7 space-y-3">
              <EditorialEyebrow number="01" label="Our product range" />
              <MaskReveal>
                <h2 className="text-section font-semibold text-ink">
                  Confidence at <span className="italic font-normal text-muted">every stage.</span>
                </h2>
              </MaskReveal>
            </div>
            <p className="lg:col-span-5 text-sm sm:text-base leading-relaxed text-muted">
              From tile fixing and joint filling to protection against water and moisture, our
              product range is created to deliver confidence at every stage of construction.
            </p>
          </div>

          <ProductRangeTabs />

          <div className="pt-2 flex flex-col sm:flex-row gap-3">
            <Link
              href="/products"
              className="btn-sweep-light group inline-flex items-center justify-center gap-2 min-h-[50px] px-7 border border-ink text-ink text-xs font-medium uppercase tracking-[0.16em]"
            >
              <span>View all products</span>
              <ArrowRight
                className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </Link>
            <Link
              href="/product"
              className="btn-sweep-light inline-flex items-center justify-center gap-2 min-h-[50px] px-7 border border-line bg-surface text-ink text-xs font-medium uppercase tracking-[0.16em] hover:border-ink"
            >
              <span>Compare EN 12004 Types</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* 4. ABOUT SECTION */}
      <section
        id="about"
        className="scroll-mt-24 bg-surface border-b border-line section-pad"
      >
        <div className="container-page grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16 items-center">
          <MotionReveal y={24} className="lg:col-span-6">
            <SpecimenFrame
              indexLabel="PRECISION"
              label="Tile adhesive application with notched trowel"
              aspectClass="aspect-[16/10] sm:aspect-[4/3]"
              parallaxOffset={22}
            >
              <Image
                src={CATALOG_META.aboutImage}
                alt="Tile adhesive being applied with a notched trowel"
                fill
                loading="lazy"
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
              />
            </SpecimenFrame>
          </MotionReveal>

          <MotionReveal x={18} y={0} delay={0.08} className="lg:col-span-6 space-y-6">
            <EditorialEyebrow
              number="02"
              label={companyName ? `About ${companyName}` : 'About Us'}
            />
            <MaskReveal>
              <h2 className="text-section font-semibold text-ink">
                Quality, performance &amp;{' '}
                <span className="italic font-normal text-muted">reliability.</span>
              </h2>
            </MaskReveal>
            <p className="text-sm sm:text-base leading-relaxed text-muted">
              {settings.about?.background ||
                'Specializing in high-quality Tile Adhesives, Epoxy Grouts, and Waterproofing Chemicals for modern construction and tiling applications.'}
            </p>
            <p className="text-sm sm:text-base leading-relaxed text-muted">
              Driven by a commitment to quality, performance, and reliability, we develop
              construction chemical solutions designed to provide strong bonding, durable finishes,
              effective waterproofing, and long-lasting protection for residential, commercial, and
              industrial projects.
            </p>
            <div className="pt-2">
              <Link
                href="/about"
                className="btn-sweep-dark group inline-flex items-center justify-center gap-2 min-h-[50px] px-7 bg-ink text-white text-xs font-medium uppercase tracking-[0.16em]"
              >
                <span>More about us</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </Link>
            </div>
          </MotionReveal>
        </div>
      </section>

      {/* 5. APPLICATION AREAS */}
      <section
        id="applications"
        className="relative scroll-mt-24 bg-charcoal text-white border-b border-line-dark section-pad overflow-hidden"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-grid-dark mask-radial-fade"
        />

        <div className="relative container-page space-y-8 sm:space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:items-end">
            <div className="lg:col-span-7 space-y-3">
              <EditorialEyebrow number="03" label="Application areas" inverted />
              <MaskReveal>
                <h2 className="text-section font-semibold text-white">
                  Interior &amp; <span className="italic font-normal text-silver">exterior use.</span>
                </h2>
              </MaskReveal>
            </div>
            <p className="lg:col-span-5 text-sm sm:text-base leading-relaxed text-white/75">
              Developed to meet the evolving requirements of residential, commercial, and
              industrial projects.
            </p>
          </div>

          <StaggerContainer className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {RELEXBOND_APPLICATIONS.map((app) => (
              <StaggerItem key={app.index} className="h-full">
                <article className="card-architectural-dark box-elevated-dark corner-brackets corner-brackets-light group h-full p-2 flex flex-col">
                  <div className="image-sheen relative aspect-[4/3] w-full overflow-hidden border border-white/10 bg-ink">
                    <Image
                      src={app.image}
                      alt={app.title}
                      fill
                      loading="lazy"
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-[1.06]"
                    />
                    <span className="absolute top-3 left-3 z-10 px-2 py-0.5 bg-black/75 border border-white/15 text-[10px] font-medium uppercase tracking-[0.18em] text-white tabular-nums">
                      {app.index}
                    </span>
                  </div>
                  <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-4">
                    <div className="space-y-2">
                      <h3 className="font-display text-lg font-medium text-white">
                        {app.title}
                      </h3>
                      <p className="text-xs sm:text-sm leading-relaxed text-white/72">
                        {app.description}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-1.5 pt-2 border-t border-white/10">
                      {app.tags.map((tag) => (
                        <span
                          key={tag}
                          className="px-2 py-0.5 bg-white/[0.06] border border-white/10 text-[10px] uppercase tracking-[0.12em] text-silver"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </article>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>
      </section>

      {/* 6. CERTIFICATES & TEST REPORTS */}
      <section
        id="certificates"
        className="scroll-mt-24 bg-white border-b border-line section-pad"
      >
        <div className="container-page space-y-8 sm:space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:items-end">
            <div className="lg:col-span-7 space-y-3">
              <EditorialEyebrow number="04" label="Certificates & Test Reports" />
              <MaskReveal>
                <h2 className="text-section font-semibold text-ink">
                  Verified quality{' '}
                  <span className="italic font-normal text-muted">documentation.</span>
                </h2>
              </MaskReveal>
            </div>
            <p className="lg:col-span-5 text-sm sm:text-base leading-relaxed text-muted">
              ISO 9001:2015 certification plus Type 2 &amp; Type 3 bond strength and slip test
              reports available upon request.
            </p>
          </div>

          <StaggerContainer className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {RELEXBOND_CERTIFICATES.map((cert, idx) => (
              <StaggerItem key={cert.id} className="h-full">
                <Link
                  href="/contact#inquiry-form"
                  className="card-architectural box-elevated corner-brackets group h-full p-5 flex flex-col justify-between gap-5"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex h-11 w-11 items-center justify-center border border-line bg-surface text-ink transition-all duration-300 group-hover:bg-ink group-hover:text-white group-hover:border-ink">
                        <FileCheck2 className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <span className="px-2 py-0.5 bg-surface border border-line text-[10px] font-semibold uppercase tracking-[0.14em] text-ink">
                        {cert.badge}
                      </span>
                    </div>
                    <div className="space-y-1.5">
                      <p className="text-[10px] uppercase tracking-[0.16em] text-silver tabular-nums">
                        DOC {String(idx + 1).padStart(2, '0')}
                      </p>
                      <h3 className="font-display text-base font-semibold text-ink">
                        {cert.title}
                      </h3>
                      <p className="text-xs leading-relaxed text-muted">
                        {cert.summary}
                      </p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.14em] text-ink pt-3 border-t border-line">
                    <span>Request PDF</span>
                    <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </span>
                </Link>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>
      </section>

      {/* 7. WHY CHOOSE US */}
      <section className="bg-surface border-b border-line section-pad">
        <div className="container-page space-y-8 sm:space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:items-end">
            <div className="lg:col-span-7 space-y-3">
              <EditorialEyebrow number="05" label="Why choose us" />
              <MaskReveal>
                <h2 className="text-section font-semibold text-ink">
                  Easier, more{' '}
                  <span className="italic font-normal text-muted">efficient work.</span>
                </h2>
              </MaskReveal>
            </div>
            <p className="lg:col-span-5 text-sm sm:text-base leading-relaxed text-muted">
              Practical solutions that make installation easier and more efficient for
              professionals.
            </p>
          </div>

          <StaggerContainer className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {WHY_CHOOSE_PILLARS.map((item, idx) => (
              <StaggerItem key={item.title} className="h-full">
                <article className="card-architectural box-elevated corner-brackets group h-full p-6 overflow-hidden space-y-4">
                  <span
                    aria-hidden="true"
                    className="pointer-events-none select-none absolute -top-2 right-2 font-display text-6xl font-semibold leading-none text-ink/[0.035] transition-colors duration-300 group-hover:text-ink/[0.07]"
                  >
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span className="relative inline-flex h-11 w-11 items-center justify-center border border-line bg-surface text-ink transition-all duration-300 group-hover:bg-ink group-hover:text-white group-hover:border-ink">
                    <IconRenderer name={item.icon} className="h-5 w-5" />
                  </span>
                  <h3 className="relative font-display text-lg font-medium text-ink">
                    {item.title}
                  </h3>
                  <p className="relative text-sm leading-relaxed text-muted">
                    {item.description}
                  </p>
                </article>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>
      </section>

      {/* 8. PORTFOLIO 2026 CATALOGUE BANNER */}
      <section className="relative bg-ink text-white border-b border-line-dark py-12 sm:py-20 overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-grid-dark mask-radial-fade"
        />
        <div className="relative container-page space-y-10">
          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <EditorialEyebrow label="Need the complete range?" inverted />
              <MaskReveal>
                <h2 className="text-section font-semibold text-white">
                  Tile adhesive{' '}
                  <span className="italic font-normal text-silver">portfolio 2026.</span>
                </h2>
              </MaskReveal>
            </div>
            <Link
              href="/contact#inquiry-form"
              className="btn-sweep-light group inline-flex items-center justify-center gap-2 min-h-[52px] px-7 bg-white text-ink border border-white text-xs font-medium uppercase tracking-[0.16em] shrink-0"
            >
              <span>Request catalogue</span>
              <ArrowRight
                className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </Link>
          </div>

          {/* Complete 9-Product Real Photo Lineup */}
          <div className="overflow-x-auto pb-3 pt-2">
            <div className="flex items-end justify-start lg:justify-center gap-3 sm:gap-5 min-w-max px-2">
              {RELEXBOND_PRODUCTS.map((p) => (
                <Link
                  key={p.slug}
                  href={`/products/${p.slug}`}
                  className="group flex flex-col items-center gap-2 transition-transform duration-300 hover:-translate-y-2"
                >
                  <div className="p-1.5 bg-white/95 border border-white/15">
                    <ProductPackVisual product={p} size="xs" />
                  </div>
                  <span className="text-[9px] font-medium uppercase tracking-[0.14em] text-silver group-hover:text-white transition-colors">
                    {p.name}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 9. CONTACT & ENQUIRY SECTION (Dynamic Address & Phone) */}
      <section id="contact" className="scroll-mt-24 bg-white section-pad">
        <div className="container-page grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
          <MotionReveal x={-18} y={0} className="lg:col-span-5 space-y-6">
            <EditorialEyebrow
              number="06"
              label={companyName ? `Contact ${companyName}` : 'Contact Us'}
            />
            <MaskReveal>
              <h2 className="text-section font-semibold text-ink">
                Tell us what you’re{' '}
                <span className="italic font-normal text-muted">building.</span>
              </h2>
            </MaskReveal>
            <p className="text-sm sm:text-base leading-relaxed text-muted">
              Share your product requirement, project or dealer enquiry for tile adhesives, epoxy
              grouts and waterproofing chemicals.
            </p>

            {(companyName || fullAddress || displayPhone || settings.email) && (
              <address className="not-italic box-elevated corner-brackets p-5 space-y-2 text-sm text-ink">
                {companyName && (
                  <strong className="font-display text-base font-semibold block">
                    {companyName}
                  </strong>
                )}
                {fullAddress && <span className="block text-muted">{fullAddress}</span>}
                {displayPhone && (
                  <a
                    href={`tel:${displayPhone.replace(/\s+/g, '')}`}
                    className="block font-medium text-ink hover:underline"
                  >
                    {displayPhone}
                  </a>
                )}
                {settings.email && (
                  <a
                    href={`mailto:${settings.email}`}
                    className="block text-muted hover:text-ink hover:underline break-all"
                  >
                    {settings.email}
                  </a>
                )}
              </address>
            )}

            {whatsappUrl && (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-sweep-light inline-flex items-center justify-center gap-2 min-h-[50px] px-7 border border-ink text-ink text-xs font-medium uppercase tracking-[0.16em]"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>Direct WhatsApp Inquiry</span>
              </a>
            )}
          </MotionReveal>

          <MotionReveal x={18} y={0} delay={0.1} className="lg:col-span-7">
            <div className="frame-plate pb-2.5 pr-2.5 sm:pb-3 sm:pr-3">
              <div className="corner-brackets bg-white border border-line p-6 sm:p-8 shadow-[0_24px_56px_-30px_rgba(10,10,10,0.22)]">
                <InquiryForm
                  productId={product?._id}
                  productName={companyName || 'Tile Adhesives & Construction Chemicals'}
                  whatsappNumber={settings.whatsappNumber}
                  source="hero"
                />
              </div>
            </div>
          </MotionReveal>
        </div>
      </section>
    </>
  );
}
