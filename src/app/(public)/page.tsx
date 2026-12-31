import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, MessageCircle, Check } from 'lucide-react';
import { fetchPublicSiteData } from '@/lib/public-api';
import { FALLBACK_PRODUCT } from '@/lib/fallback-content';
import { SITE_URL, buildWhatsAppUrl, getDisplayPhone } from '@/lib/utils';
import dynamic from 'next/dynamic';
import { IconRenderer } from '@/components/public/IconRenderer';
import { ProductCarousel } from '@/components/public/ProductCarousel';
import { LazySection } from '@/components/public/LazySection';
import { JsonLd } from '@/components/public/JsonLd';
import {
  EditorialEyebrow,
  EditorialMarquee,
  HeroMediaReveal,
  MaskReveal,
  MotionReveal,
  RevealLine,
  SpecimenFrame,
  StaggerContainer,
  StaggerItem,
} from '@/components/public/MotionPrimitives';
import type { GalleryItem } from '@/types';

const ProductGallery = dynamic(
  () => import('@/components/public/ProductGallery').then((m) => m.ProductGallery),
  {
    loading: () => (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="sm:col-span-2 aspect-[16/10] skeleton-shimmer border border-line" />
        <div className="aspect-[4/3] skeleton-shimmer border border-line" />
      </div>
    ),
  }
);

const FaqAccordion = dynamic(
  () => import('@/components/public/FaqAccordion').then((m) => m.FaqAccordion),
  {
    loading: () => (
      <div className="space-y-3 border-t border-line pt-4">
        <div className="h-14 skeleton-shimmer border border-line" />
        <div className="h-14 skeleton-shimmer border border-line" />
      </div>
    ),
  }
);

export async function generateMetadata(): Promise<Metadata> {
  const { product, settings } = await fetchPublicSiteData();
  const title =
    settings.seo?.defaultTitle ||
    product?.seoTitle ||
    `${settings.companyName} | Flagship Product`;
  const description =
    settings.seo?.defaultDescription ||
    product?.seoDescription ||
    product?.shortDescription ||
    'Explore our flagship product and submit a direct inquiry.';
  const ogImage = settings.seo?.ogImageUrl || product?.mainImage?.url || '/images/hero-product.jpg';

  return {
    title,
    description,
    alternates: { canonical: '/' },
    openGraph: {
      title,
      description,
      url: SITE_URL,
      siteName: settings.seo?.siteName || settings.companyName,
      type: 'website',
      images: [{ url: ogImage, alt: product?.mainImage?.alt || title }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [ogImage],
    },
  };
}

export default async function HomePage() {
  const { product: fetchedProduct, settings } = await fetchPublicSiteData();
  const product = fetchedProduct || FALLBACK_PRODUCT;

  // Build deduplicated carousel slides with mainImage first
  const carouselSlides: GalleryItem[] = [];
  if (product.mainImage?.url) {
    carouselSlides.push({
      url: product.mainImage.url,
      alt: product.mainImage.alt || product.name,
      caption: product.tagline || product.name,
      category: 'product',
    });
  }
  for (const img of product.galleryImages || []) {
    if (img?.url && !carouselSlides.some((s) => s.url === img.url)) {
      carouselSlides.push(img);
    }
  }

  const whatsappUrl = buildWhatsAppUrl({
    whatsappNumber: settings.whatsappNumber,
    productName: product.name,
    message: 'Hello, I am interested in your product and would like more details.',
  });

  const organizationSchema = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: settings.companyName,
    url: SITE_URL,
    logo: settings.logoUrl || `${SITE_URL}/images/hero-product.jpg`,
    email: settings.email || undefined,
    telephone: getDisplayPhone(settings.phone, settings.whatsappNumber) || undefined,
    address: settings.address
      ? {
          '@type': 'PostalAddress',
          streetAddress: settings.address,
          addressLocality: settings.city || undefined,
          addressCountry: settings.country || undefined,
        }
      : undefined,
  };

  const productSchema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.shortDescription,
    image: product.mainImage?.url ? [product.mainImage.url] : undefined,
    brand: {
      '@type': 'Brand',
      name: settings.companyName,
    },
  };

  // Build real marquee highlights from live product data (zero fabricated claims)
  const marqueeItems: string[] = Array.from(
    new Set(
      [
        product.tagline,
        product.name,
        ...(product.features || []).map((f) => f.title),
        ...(product.whyChooseUs || []).map((w) => w.title),
        settings.companyName,
      ]
        .map((item) => (item || '').trim())
        .filter(Boolean)
    )
  ).slice(0, 8);

  return (
    <>
      <JsonLd data={organizationSchema} />
      <JsonLd data={productSchema} />

      {/* 1. HERO SECTION — Mobile-First Visual Focus */}
      <section className="relative bg-white border-b border-line overflow-hidden">
        {/* Subtle architectural grid backdrop */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-grid-subtle mask-radial-fade"
        />

        <div className="relative container-page pt-5 pb-9 sm:pt-12 sm:pb-16 lg:pt-16 lg:pb-24">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center lg:gap-12">
            {/* Hero Copy */}
            <div className="lg:col-span-5 order-2 lg:order-1 space-y-6">
              <MotionReveal immediate y={10} delay={0.04} className="inline-flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.22em] text-muted">
                <RevealLine immediate widthClass="w-8" className="bg-ink" />
                <span>{product.tagline || settings.companyName}</span>
              </MotionReveal>

              <MaskReveal immediate delay={0.1}>
                <h1 className="text-hero font-medium text-ink">
                  {product.name}
                </h1>
              </MaskReveal>

              <MotionReveal immediate y={14} delay={0.22}>
                <p className="text-lead text-muted max-w-xl">
                  {product.shortDescription}
                </p>
              </MotionReveal>

              <MotionReveal immediate y={14} delay={0.32} className="flex flex-col sm:flex-row gap-3 pt-2">
                <Link
                  href="/product"
                  className="btn-sweep-dark group inline-flex items-center justify-center gap-2 min-h-[52px] px-7 bg-ink text-white text-xs font-medium uppercase tracking-[0.16em]"
                >
                  <span>Explore Product</span>
                  <ArrowRight
                    className="h-4 w-4 transition-transform duration-300 ease-out group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </Link>
                {whatsappUrl ? (
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-sweep-light group inline-flex items-center justify-center gap-2 min-h-[52px] px-7 border border-ink text-ink text-xs font-medium uppercase tracking-[0.16em]"
                  >
                    <MessageCircle
                      className="h-4 w-4 transition-transform duration-300 ease-out group-hover:scale-110"
                      aria-hidden="true"
                    />
                    <span>WhatsApp Inquiry</span>
                  </a>
                ) : (
                  <Link
                    href="/contact#inquiry-form"
                    className="btn-sweep-light group inline-flex items-center justify-center gap-2 min-h-[52px] px-7 border border-ink text-ink text-xs font-medium uppercase tracking-[0.16em]"
                  >
                    <MessageCircle
                      className="h-4 w-4 transition-transform duration-300 ease-out group-hover:scale-110"
                      aria-hidden="true"
                    />
                    <span>Send Inquiry</span>
                  </Link>
                )}
              </MotionReveal>
            </div>

            {/* Hero Product Carousel — Primary Visual Focus */}
            <HeroMediaReveal className="lg:col-span-7 order-1 lg:order-2">
              <ProductCarousel
                images={carouselSlides}
                productName={product.name}
                priorityFirst
                showThumbnails
              />
            </HeroMediaReveal>
          </div>
        </div>
      </section>

      {/* Editorial Ticker Strip */}
      <EditorialMarquee items={marqueeItems} inverted />

      {/* 2. PRODUCT INTRODUCTION */}
      <section className="bg-surface border-b border-line py-10 sm:py-20 lg:py-28">
        <div className="container-page">
          <div className="grid grid-cols-1 gap-6 sm:gap-10 lg:grid-cols-12 lg:gap-16 lg:items-center">
            <MotionReveal y={24} className="lg:col-span-6">
              <SpecimenFrame
                indexLabel="FIG. 01"
                label={product.galleryImages?.[1]?.caption || `${product.name} Detail`}
                aspectClass="aspect-[16/10] sm:aspect-[4/3]"
                parallaxOffset={22}
              >
                <Image
                  src={
                    product.galleryImages?.[1]?.url ||
                    product.mainImage?.url ||
                    '/images/product-detail.jpg'
                  }
                  alt={product.galleryImages?.[1]?.alt || `${product.name} detail view`}
                  fill
                  loading="lazy"
                  decoding="async"
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
                />
              </SpecimenFrame>
            </MotionReveal>

            <div className="lg:col-span-6 space-y-6">
              <EditorialEyebrow number="01" label="Product Introduction" />

              <MaskReveal delay={0.06}>
                <h2 className="text-section font-medium text-ink">
                  Engineered around {product.name}
                </h2>
              </MaskReveal>

              <MotionReveal y={14} delay={0.12}>
                <p className="text-sm sm:text-base leading-relaxed text-muted whitespace-pre-line">
                  {product.fullDescription?.split('\n\n')[0] || product.shortDescription}
                </p>
              </MotionReveal>

              {product.benefits?.length > 0 && (
                <StaggerContainer className="space-y-3 pt-4 border-t border-line" stagger={0.08}>
                  {product.benefits.slice(0, 3).map((benefit, idx) => (
                    <StaggerItem key={`${benefit.title}-${idx}`}>
                      <div className="flex items-start gap-3 group">
                        <span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center bg-ink text-white transition-transform duration-300 group-hover:scale-110">
                          <Check className="h-3 w-3" aria-hidden="true" />
                        </span>
                        <div>
                          <p className="text-sm font-medium text-ink">{benefit.title}</p>
                          <p className="text-xs sm:text-sm text-muted mt-0.5">
                            {benefit.description}
                          </p>
                        </div>
                      </div>
                    </StaggerItem>
                  ))}
                </StaggerContainer>
              )}

              <MotionReveal y={12} delay={0.16} className="pt-2">
                <Link
                  href="/product"
                  className="btn-sweep-light group inline-flex items-center justify-center gap-2 min-h-[48px] px-6 border border-ink text-ink text-xs font-medium uppercase tracking-[0.16em]"
                >
                  <span>View Product Details</span>
                  <ArrowUpRight
                    className="h-4 w-4 transition-transform duration-300 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </Link>
              </MotionReveal>
            </div>
          </div>
        </div>
      </section>

      {/* 3. KEY FEATURES */}
      {product.features?.length > 0 && (
        <section className="bg-white border-b border-line py-10 sm:py-20 lg:py-28">
          <div className="container-page space-y-7 sm:space-y-12">
            <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
              <div className="space-y-3 max-w-2xl">
                <EditorialEyebrow number="02" label="Key Features" />
                <MaskReveal delay={0.05}>
                  <h2 className="text-section font-medium text-ink">
                    Core product capabilities
                  </h2>
                </MaskReveal>
              </div>
              {product.specifications?.length > 0 && (
                <Link
                  href="/product#specifications"
                  className="link-underline group gap-1.5 min-h-[44px] text-xs font-medium uppercase tracking-[0.16em] text-ink self-start md:self-auto"
                >
                  <span>Technical Specifications</span>
                  <ArrowRight
                    className="h-3.5 w-3.5 transition-transform duration-300 ease-out group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </Link>
              )}
            </div>

            <StaggerContainer
              className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5"
              stagger={0.07}
            >
              {product.features.map((feature, idx) => (
                <StaggerItem key={`${feature.title}-${idx}`} className="h-full">
                  <article className="card-architectural box-elevated corner-brackets group h-full p-4 sm:p-7 overflow-hidden space-y-4 sm:space-y-6">
                    <span
                      aria-hidden="true"
                      className="pointer-events-none select-none absolute -top-2 right-2 font-display text-5xl sm:text-6xl font-semibold leading-none text-ink/[0.035] transition-colors duration-300 group-hover:text-ink/[0.07]"
                    >
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <div className="relative flex items-center justify-between">
                      <span className="inline-flex h-11 w-11 items-center justify-center border border-line bg-surface text-ink transition-all duration-300 group-hover:bg-ink group-hover:text-white group-hover:border-ink">
                        <IconRenderer name={feature.icon} className="h-5 w-5" />
                      </span>
                      <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-silver tabular-nums transition-colors duration-300 group-hover:text-ink">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                    </div>
                    <div className="relative space-y-2">
                      <h3 className="font-display text-base sm:text-lg font-medium text-ink">
                        {feature.title}
                      </h3>
                      <p className="text-xs sm:text-sm leading-relaxed text-muted">
                        {feature.description}
                      </p>
                    </div>
                  </article>
                </StaggerItem>
              ))}
            </StaggerContainer>
          </div>
        </section>
      )}

      {/* 4. PRODUCT APPLICATIONS */}
      {product.applications?.length > 0 && (
        <section
          id="applications"
          className="relative scroll-mt-20 bg-charcoal text-white border-b border-line-dark py-10 sm:py-20 lg:py-28 overflow-hidden"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-grid-dark mask-radial-fade"
          />

          <div className="relative container-page space-y-7 sm:space-y-12">
            <div className="space-y-3 max-w-2xl">
              <EditorialEyebrow number="03" label="Applications" inverted />
              <MaskReveal delay={0.05}>
                <h2 className="text-section font-medium text-white">
                  Built for real-world environments
                </h2>
              </MaskReveal>
            </div>

            <div className="grid grid-cols-1 gap-7 md:grid-cols-2">
              {product.applications.map((app, idx) => (
                <MotionReveal
                  key={`${app.title}-${idx}`}
                  y={24}
                  delay={idx * 0.1}
                  className="h-full"
                >
                  <article className="card-architectural-dark box-elevated-dark corner-brackets corner-brackets-light group h-full p-2 sm:p-2.5 flex flex-col">
                    {app.image?.url && (
                      <div className="image-sheen relative aspect-[4/3] w-full overflow-hidden border border-white/10 bg-ink">
                        <Image
                          src={app.image.url}
                          alt={app.image.alt || app.title}
                          fill
                          loading="lazy"
                          decoding="async"
                          sizes="(max-width: 768px) 100vw, 50vw"
                          className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.06]"
                        />
                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/20" />
                        <span
                          aria-hidden="true"
                          className="absolute top-3 left-3 z-10 inline-flex items-center gap-1.5 px-2.5 py-1 bg-black/75 backdrop-blur-md border border-white/15 text-[10px] font-medium uppercase tracking-[0.2em] text-white/95 tabular-nums"
                        >
                          <span className="h-1 w-1 rounded-full bg-white/80" />
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        {app.industry && (
                          <span className="absolute top-3 right-3 z-10 px-2.5 py-1 bg-white/12 backdrop-blur-md border border-white/20 text-[10px] font-medium uppercase tracking-[0.16em] text-white">
                            {app.industry}
                          </span>
                        )}
                      </div>
                    )}
                    <div className="p-5 sm:p-7 flex-1 flex flex-col justify-between gap-5">
                      <div className="space-y-2.5">
                        <h3 className="font-display text-xl sm:text-2xl font-medium text-white">
                          {app.title}
                        </h3>
                        <p className="text-sm leading-relaxed text-white/75">
                          {app.description}
                        </p>
                      </div>
                      {app.benefit && (
                        <div className="px-4 py-3 border border-white/10 bg-white/[0.04] flex items-start gap-2.5">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rotate-45 bg-white/70" aria-hidden="true" />
                          <p className="text-xs sm:text-sm text-white/85 leading-relaxed">
                            <span className="text-[10px] uppercase tracking-[0.18em] text-silver mr-2">
                              Benefit
                            </span>
                            {app.benefit}
                          </p>
                        </div>
                      )}
                    </div>
                  </article>
                </MotionReveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 5. WHY CHOOSE OUR PRODUCT */}
      {product.whyChooseUs?.length > 0 && (
        <section className="bg-white border-b border-line py-10 sm:py-20 lg:py-28">
          <div className="container-page space-y-7 sm:space-y-12">
            <div className="space-y-3 max-w-2xl">
              <EditorialEyebrow number="04" label="Why Choose Our Product" />
              <MaskReveal delay={0.05}>
                <h2 className="text-section font-medium text-ink">
                  Standards that guide every inquiry
                </h2>
              </MaskReveal>
            </div>

            <StaggerContainer
              className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5"
              stagger={0.06}
            >
              {product.whyChooseUs.map((item, idx) => (
                <StaggerItem key={`${item.title}-${idx}`} className="h-full">
                  <div className="card-architectural box-elevated group relative overflow-hidden p-4 sm:p-7 space-y-3 sm:space-y-4 h-full">
                    <span
                      aria-hidden="true"
                      className="pointer-events-none select-none absolute -bottom-3 right-2 font-display text-6xl font-semibold leading-none text-ink/[0.03] transition-colors duration-300 group-hover:text-ink/[0.065]"
                    >
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <div className="flex items-center justify-between">
                      <span className="inline-flex h-10 w-10 items-center justify-center border border-line bg-surface text-ink transition-all duration-300 group-hover:bg-ink group-hover:text-white group-hover:border-ink">
                        <IconRenderer
                          name={item.icon || 'ShieldCheck'}
                          className="h-4.5 w-4.5"
                        />
                      </span>
                      <span className="text-[10px] font-medium tracking-[0.2em] text-silver tabular-nums">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                    </div>
                    <h3 className="relative font-display text-base sm:text-lg font-medium text-ink">
                      {item.title}
                    </h3>
                    <p className="relative text-xs sm:text-sm leading-relaxed text-muted">
                      {item.description}
                    </p>
                  </div>
                </StaggerItem>
              ))}
            </StaggerContainer>
          </div>
        </section>
      )}

      {/* 6. PRODUCT GALLERY */}
      {product.galleryImages?.length > 0 && (
        <section className="bg-surface border-b border-line py-10 sm:py-20 lg:py-28">
          <div className="container-page space-y-6 sm:space-y-10">
            <div className="space-y-3">
              <EditorialEyebrow number="05" label="Gallery" />
              <MaskReveal delay={0.05}>
                <h2 className="text-section font-medium text-ink">Visual overview</h2>
              </MaskReveal>
            </div>

            <LazySection
              variant="zoom-in"
              deferContent
              skeletonHeightClass="min-h-[320px]"
            >
              <ProductGallery images={product.galleryImages} />
            </LazySection>
          </div>
        </section>
      )}

      {/* 7. ABOUT COMPANY */}
      <section className="bg-white border-b border-line py-10 sm:py-20 lg:py-28">
        <div className="container-page">
          <div className="grid grid-cols-1 gap-7 sm:gap-10 lg:grid-cols-12 lg:gap-16 lg:items-center">
            <MotionReveal x={-18} y={0} className="lg:col-span-6 space-y-6">
              <EditorialEyebrow number="06" label={`About ${settings.companyName}`} />
              <MaskReveal delay={0.05}>
                <h2 className="text-section font-medium text-ink">
                  Committed to clear documentation and direct service
                </h2>
              </MaskReveal>
              <p className="text-sm sm:text-base leading-relaxed text-muted">
                {settings.about?.background || settings.about?.story}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                {settings.about?.mission && (
                  <div className="box-elevated p-5 space-y-2">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-medium uppercase tracking-[0.16em] text-ink">
                        Mission
                      </h3>
                      <span className="text-[10px] tracking-[0.18em] text-silver tabular-nums">
                        M / 01
                      </span>
                    </div>
                    <p className="text-sm leading-relaxed text-muted">
                      {settings.about.mission}
                    </p>
                  </div>
                )}
                {settings.about?.vision && (
                  <div className="box-elevated p-5 space-y-2">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-medium uppercase tracking-[0.16em] text-ink">
                        Vision
                      </h3>
                      <span className="text-[10px] tracking-[0.18em] text-silver tabular-nums">
                        V / 02
                      </span>
                    </div>
                    <p className="text-sm leading-relaxed text-muted">
                      {settings.about.vision}
                    </p>
                  </div>
                )}
              </div>

              {settings.about?.qualityCommitment && (
                <div className="p-5 border border-line border-l-2 border-l-ink bg-surface space-y-1.5">
                  <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-ink">
                    Quality Commitment
                  </p>
                  <p className="text-sm leading-relaxed text-muted">
                    {settings.about.qualityCommitment}
                  </p>
                </div>
              )}

              <Link
                href="/about"
                className="btn-sweep-light group inline-flex items-center gap-2 min-h-[48px] px-6 border border-ink text-ink text-xs font-medium uppercase tracking-[0.16em]"
              >
                <span>Read Our Story</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-300 ease-out group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </Link>
            </MotionReveal>

            <MotionReveal x={18} y={0} delay={0.12} className="lg:col-span-6">
              <SpecimenFrame
                indexLabel="STUDIO"
                label={
                  settings.about?.companyImages?.[0]?.caption ||
                  `${settings.companyName} Studio`
                }
                aspectClass="aspect-[16/10] lg:aspect-[4/3]"
                parallaxOffset={20}
              >
                <Image
                  src={
                    settings.about?.companyImages?.[0]?.url || '/images/company-studio.jpg'
                  }
                  alt={
                    settings.about?.companyImages?.[0]?.alt ||
                    `${settings.companyName} studio interior`
                  }
                  fill
                  loading="lazy"
                  decoding="async"
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
                />
              </SpecimenFrame>
            </MotionReveal>
          </div>
        </div>
      </section>

      {/* 8. FAQ ACCORDION */}
      {product.faqs?.length > 0 && (
        <section className="bg-surface border-b border-line py-10 sm:py-20 lg:py-28">
          <div className="container-page">
            <div className="grid grid-cols-1 gap-6 sm:gap-10 lg:grid-cols-12">
              <MotionReveal y={18} className="lg:col-span-4 space-y-3">
                <EditorialEyebrow number="07" label="FAQ" />
                <MaskReveal delay={0.05}>
                  <h2 className="text-section font-medium text-ink">
                    Frequently asked questions
                  </h2>
                </MaskReveal>
                <p className="text-sm text-muted max-w-sm">
                  Have a specific technical or project question? Reach out directly through our
                  inquiry form or WhatsApp.
                </p>
              </MotionReveal>
              <MotionReveal y={18} delay={0.1} className="lg:col-span-8">
                <FaqAccordion items={product.faqs} />
              </MotionReveal>
            </div>
          </div>
        </section>
      )}

      {/* 9. INQUIRY CTA */}
      <section className="relative bg-ink text-white py-12 sm:py-20 lg:py-28 overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-grid-dark mask-radial-fade"
        />

        <div className="relative container-page">
          <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <div className="space-y-4 max-w-2xl">
              <EditorialEyebrow label="Direct Inquiry" inverted />
              <MaskReveal delay={0.05}>
                <h2 className="text-section font-medium text-white">
                  Request specifications, pricing, or project guidance
                </h2>
              </MaskReveal>
              <MotionReveal y={12} delay={0.12}>
                <p className="text-sm sm:text-base text-white/75 leading-relaxed">
                  Submit your requirement online or start a direct WhatsApp conversation with our
                  team.
                </p>
              </MotionReveal>
            </div>

            <MotionReveal y={14} delay={0.18} className="flex flex-col sm:flex-row gap-3 shrink-0">
              {whatsappUrl && (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-sweep-light group inline-flex items-center justify-center gap-2 min-h-[52px] px-7 bg-white text-ink border border-white text-xs font-medium uppercase tracking-[0.16em]"
                >
                  <MessageCircle
                    className="h-4 w-4 transition-transform duration-300 group-hover:scale-110"
                    aria-hidden="true"
                  />
                  <span>WhatsApp Inquiry</span>
                </a>
              )}
              <Link
                href="/contact#inquiry-form"
                className="btn-sweep-inverted group inline-flex items-center justify-center gap-2 min-h-[52px] px-7 border border-white/40 text-white text-xs font-medium uppercase tracking-[0.16em]"
              >
                <span>Open Inquiry Form</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-300 ease-out group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </Link>
            </MotionReveal>
          </div>
        </div>
      </section>
    </>
  );
}
