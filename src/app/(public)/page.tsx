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
import type { GalleryItem } from '@/types';

const ProductGallery = dynamic(
  () => import('@/components/public/ProductGallery').then((m) => m.ProductGallery),
  {
    loading: () => (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="sm:col-span-2 aspect-[16/10] bg-white border border-line animate-pulse" />
        <div className="aspect-[4/3] bg-white border border-line animate-pulse" />
      </div>
    ),
  }
);

const FaqAccordion = dynamic(
  () => import('@/components/public/FaqAccordion').then((m) => m.FaqAccordion),
  {
    loading: () => (
      <div className="space-y-3 border-t border-line pt-4">
        <div className="h-14 bg-white border border-line animate-pulse" />
        <div className="h-14 bg-white border border-line animate-pulse" />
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

  return (
    <>
      <JsonLd data={organizationSchema} />
      <JsonLd data={productSchema} />

      {/* 1. HERO SECTION — Mobile-First Visual Focus */}
      <section className="relative bg-white border-b border-line">
        <div className="container-page pt-5 pb-9 sm:pt-12 sm:pb-16 lg:pt-16 lg:pb-24">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center lg:gap-12">
            {/* Hero Copy */}
            <div className="lg:col-span-5 order-2 lg:order-1 space-y-6 fade-in-up">
              <div className="inline-flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.2em] text-muted">
                <span className="h-px w-8 bg-ink" aria-hidden="true" />
                <span>{product.tagline || settings.companyName}</span>
              </div>

              <h1 className="text-hero font-medium text-ink">
                {product.name}
              </h1>

              <p className="text-lead text-muted max-w-xl">
                {product.shortDescription}
              </p>

              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <Link
                  href="/product"
                  className="inline-flex items-center justify-center gap-2 min-h-[52px] px-7 bg-ink text-white text-xs font-medium uppercase tracking-[0.16em] hover:bg-graphite transition-colors"
                >
                  Explore Product
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                {whatsappUrl ? (
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 min-h-[52px] px-7 border border-ink text-ink text-xs font-medium uppercase tracking-[0.16em] hover:bg-surface transition-colors"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    WhatsApp Inquiry
                  </a>
                ) : (
                  <Link
                    href="/contact#inquiry-form"
                    className="inline-flex items-center justify-center gap-2 min-h-[52px] px-7 border border-ink text-ink text-xs font-medium uppercase tracking-[0.16em] hover:bg-surface transition-colors"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    Send Inquiry
                  </Link>
                )}
              </div>
            </div>

            {/* Hero Product Carousel — Primary Visual Focus */}
            <div className="lg:col-span-7 order-1 lg:order-2">
              <ProductCarousel
                images={carouselSlides}
                productName={product.name}
                priorityFirst
                showThumbnails
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. PRODUCT INTRODUCTION */}
      <section className="bg-surface border-b border-line py-10 sm:py-20 lg:py-28">
        <LazySection className="container-page">
          <div className="grid grid-cols-1 gap-6 sm:gap-10 lg:grid-cols-12 lg:gap-16 lg:items-center">
            <div className="lg:col-span-6">
              <div className="relative aspect-[16/10] sm:aspect-[4/3] w-full overflow-hidden bg-white border border-line">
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
                  className="object-cover"
                />
              </div>
            </div>

            <div className="lg:col-span-6 space-y-6">
              <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-muted">
                01 / Product Introduction
              </p>
              <h2 className="text-section font-medium text-ink">
                Engineered around {product.name}
              </h2>
              <p className="text-sm sm:text-base leading-relaxed text-muted whitespace-pre-line">
                {product.fullDescription?.split('\n\n')[0] || product.shortDescription}
              </p>

              {product.benefits?.length > 0 && (
                <ul className="space-y-3 pt-2 border-t border-line">
                  {product.benefits.slice(0, 3).map((benefit, idx) => (
                    <li key={`${benefit.title}-${idx}`} className="flex items-start gap-3">
                      <span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center bg-ink text-white">
                        <Check className="h-3 w-3" aria-hidden="true" />
                      </span>
                      <div>
                        <p className="text-sm font-medium text-ink">{benefit.title}</p>
                        <p className="text-xs sm:text-sm text-muted mt-0.5">
                          {benefit.description}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}

              <div className="pt-2">
                <Link
                  href="/product"
                  className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 border border-ink text-ink text-xs font-medium uppercase tracking-[0.16em] hover:bg-ink hover:text-white transition-colors"
                >
                  View Product Details
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </LazySection>
      </section>

      {/* 3. KEY FEATURES */}
      {product.features?.length > 0 && (
        <section className="bg-white border-b border-line py-10 sm:py-20 lg:py-28">
          <div className="container-page space-y-7 sm:space-y-12">
            <LazySection variant="fade-up" className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
              <div className="space-y-3 max-w-2xl">
                <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-muted">
                  02 / Key Features
                </p>
                <h2 className="text-section font-medium text-ink">
                  Core product capabilities
                </h2>
              </div>
              {product.specifications?.length > 0 && (
                <Link
                  href="/product#specifications"
                  className="inline-flex items-center gap-1.5 min-h-[44px] text-xs font-medium uppercase tracking-[0.16em] text-ink border-b border-ink self-start md:self-auto"
                >
                  Technical Specifications
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              )}
            </LazySection>

            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 border-t border-l border-line">
              {product.features.map((feature, idx) => (
                <LazySection
                  key={`${feature.title}-${idx}`}
                  variant="fade-up"
                  delay={idx * 80}
                  className="h-full"
                >
                  <article className="h-full p-4 sm:p-8 border-r border-b border-line bg-white hover:bg-surface transition-colors space-y-3 sm:space-y-5">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex h-11 w-11 items-center justify-center border border-line bg-surface text-ink">
                        <IconRenderer name={feature.icon} className="h-5 w-5" />
                      </span>
                      <span className="text-[11px] font-medium tracking-[0.16em] text-silver">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                    </div>
                    <div className="space-y-2">
                      <h3 className="font-display text-lg font-medium text-ink">
                        {feature.title}
                      </h3>
                      <p className="text-sm leading-relaxed text-muted">
                        {feature.description}
                      </p>
                    </div>
                  </article>
                </LazySection>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 4. PRODUCT APPLICATIONS */}
      {product.applications?.length > 0 && (
        <section
          id="applications"
          className="scroll-mt-20 bg-charcoal text-white border-b border-line-dark py-10 sm:py-20 lg:py-28"
        >
          <div className="container-page space-y-7 sm:space-y-12">
            <LazySection variant="fade-up" className="space-y-3 max-w-2xl">
              <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-silver">
                03 / Applications
              </p>
              <h2 className="text-section font-medium text-white">
                Built for real-world environments
              </h2>
            </LazySection>

            <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
              {product.applications.map((app, idx) => (
                <LazySection
                  key={`${app.title}-${idx}`}
                  variant={idx % 2 === 0 ? 'fade-left' : 'fade-right'}
                  delay={idx * 100}
                  className="h-full"
                >
                  <article className="h-full border border-line-dark bg-graphite/40 flex flex-col">
                    {app.image?.url && (
                      <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-line-dark">
                        <Image
                          src={app.image.url}
                          alt={app.image.alt || app.title}
                          fill
                          loading="lazy"
                          decoding="async"
                          sizes="(max-width: 768px) 100vw, 50vw"
                          className="object-cover"
                        />
                      </div>
                    )}
                    <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between gap-5">
                      <div className="space-y-3">
                        {app.industry && (
                          <p className="text-[11px] uppercase tracking-[0.18em] text-silver">
                            {app.industry}
                          </p>
                        )}
                        <h3 className="font-display text-xl sm:text-2xl font-medium text-white">
                          {app.title}
                        </h3>
                        <p className="text-sm leading-relaxed text-white/75">
                          {app.description}
                        </p>
                      </div>
                      {app.benefit && (
                        <p className="pt-4 border-t border-line-dark text-xs uppercase tracking-[0.12em] text-silver">
                          Key Benefit: <span className="text-white normal-case tracking-normal text-sm ml-1">{app.benefit}</span>
                        </p>
                      )}
                    </div>
                  </article>
                </LazySection>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 5. WHY CHOOSE OUR PRODUCT */}
      {product.whyChooseUs?.length > 0 && (
        <section className="bg-white border-b border-line py-10 sm:py-20 lg:py-28">
          <div className="container-page space-y-7 sm:space-y-12">
            <LazySection variant="fade-up" className="space-y-3 max-w-2xl">
              <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-muted">
                04 / Why Choose Our Product
              </p>
              <h2 className="text-section font-medium text-ink">
                Standards that guide every inquiry
              </h2>
            </LazySection>

            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-px bg-line border border-line">
              {product.whyChooseUs.map((item, idx) => (
                <LazySection
                  key={`${item.title}-${idx}`}
                  variant="fade-up"
                  delay={idx * 70}
                  className="bg-white h-full"
                >
                  <div className="bg-white p-4 sm:p-8 space-y-2.5 sm:space-y-4 h-full">
                    <IconRenderer name={item.icon || 'ShieldCheck'} className="h-5 w-5 text-ink" />
                    <h3 className="font-display text-lg font-medium text-ink">{item.title}</h3>
                    <p className="text-sm leading-relaxed text-muted">{item.description}</p>
                  </div>
                </LazySection>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 6. PRODUCT GALLERY */}
      {product.galleryImages?.length > 0 && (
        <section className="bg-surface border-b border-line py-10 sm:py-20 lg:py-28">
          <div className="container-page space-y-6 sm:space-y-10">
            <LazySection variant="fade-up" className="space-y-3">
              <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-muted">
                05 / Gallery
              </p>
              <h2 className="text-section font-medium text-ink">Visual overview</h2>
            </LazySection>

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
            <LazySection variant="fade-left" className="lg:col-span-6 space-y-6">
              <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-muted">
                06 / About {settings.companyName}
              </p>
              <h2 className="text-section font-medium text-ink">
                Committed to clear documentation and direct service
              </h2>
              <p className="text-sm sm:text-base leading-relaxed text-muted">
                {settings.about?.background || settings.about?.story}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 border-t border-line">
                {settings.about?.mission && (
                  <div className="space-y-2">
                    <h3 className="text-xs font-medium uppercase tracking-[0.16em] text-ink">
                      Mission
                    </h3>
                    <p className="text-sm leading-relaxed text-muted">
                      {settings.about.mission}
                    </p>
                  </div>
                )}
                {settings.about?.vision && (
                  <div className="space-y-2">
                    <h3 className="text-xs font-medium uppercase tracking-[0.16em] text-ink">
                      Vision
                    </h3>
                    <p className="text-sm leading-relaxed text-muted">
                      {settings.about.vision}
                    </p>
                  </div>
                )}
              </div>

              {settings.about?.qualityCommitment && (
                <div className="p-5 border-l-2 border-ink bg-surface space-y-1.5">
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
                className="inline-flex items-center gap-2 min-h-[48px] px-6 border border-ink text-ink text-xs font-medium uppercase tracking-[0.16em] hover:bg-ink hover:text-white transition-colors"
              >
                Read Our Story
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </LazySection>

            <LazySection variant="fade-right" delay={120} className="lg:col-span-6">
              <div className="relative aspect-[16/10] lg:aspect-[4/3] w-full overflow-hidden bg-surface border border-line">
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
                  className="object-cover"
                />
              </div>
            </LazySection>
          </div>
        </div>
      </section>

      {/* 8. FAQ ACCORDION */}
      {product.faqs?.length > 0 && (
        <section className="bg-surface border-b border-line py-10 sm:py-20 lg:py-28">
          <LazySection variant="fade-up" className="container-page">
            <div className="grid grid-cols-1 gap-6 sm:gap-10 lg:grid-cols-12">
              <div className="lg:col-span-4 space-y-3">
                <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-muted">
                  07 / FAQ
                </p>
                <h2 className="text-section font-medium text-ink">
                  Frequently asked questions
                </h2>
                <p className="text-sm text-muted max-w-sm">
                  Have a specific technical or project question? Reach out directly through our
                  inquiry form or WhatsApp.
                </p>
              </div>
              <div className="lg:col-span-8">
                <FaqAccordion items={product.faqs} />
              </div>
            </div>
          </LazySection>
        </section>
      )}

      {/* 9. INQUIRY CTA */}
      <section className="bg-ink text-white py-10 sm:py-20 lg:py-24">
        <LazySection variant="fade-up" className="container-page">
          <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <div className="space-y-4 max-w-2xl">
              <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-silver">
                Direct Inquiry
              </p>
              <h2 className="text-section font-medium text-white">
                Request specifications, pricing, or project guidance
              </h2>
              <p className="text-sm sm:text-base text-white/75 leading-relaxed">
                Submit your requirement online or start a direct WhatsApp conversation with our
                team.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 shrink-0">
              {whatsappUrl && (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 min-h-[52px] px-7 bg-white text-ink text-xs font-medium uppercase tracking-[0.16em] hover:bg-surface transition-colors"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  WhatsApp Inquiry
                </a>
              )}
              <Link
                href="/contact#inquiry-form"
                className="inline-flex items-center justify-center gap-2 min-h-[52px] px-7 border border-white/40 text-white text-xs font-medium uppercase tracking-[0.16em] hover:bg-white hover:text-ink transition-colors"
              >
                Open Inquiry Form
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </LazySection>
      </section>
    </>
  );
}
