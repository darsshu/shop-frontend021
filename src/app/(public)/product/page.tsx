import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { Download, MessageCircle, ArrowRight, Check } from 'lucide-react';
import { fetchPublicSiteData } from '@/lib/public-api';
import { FALLBACK_PRODUCT } from '@/lib/fallback-content';
import { SITE_URL, buildWhatsAppUrl } from '@/lib/utils';
import dynamic from 'next/dynamic';
import { IconRenderer } from '@/components/public/IconRenderer';
import { ProductCarousel } from '@/components/public/ProductCarousel';
import { LazySection } from '@/components/public/LazySection';
import { JsonLd } from '@/components/public/JsonLd';
import {
  EditorialEyebrow,
  HeroMediaReveal,
  MaskReveal,
  MotionReveal,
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
    loading: () => <div className="h-40 skeleton-shimmer border border-line" />,
  }
);

const InquiryForm = dynamic(
  () => import('@/components/public/InquiryForm').then((m) => m.InquiryForm),
  {
    loading: () => <div className="h-80 skeleton-shimmer border border-line" />,
  }
);

export async function generateMetadata(): Promise<Metadata> {
  const { product, settings } = await fetchPublicSiteData();
  const title = product?.seoTitle || `${product?.name || 'Product'} Details`;
  const description =
    product?.seoDescription ||
    product?.shortDescription ||
    'Detailed product information, specifications, applications, and inquiry.';

  return {
    title,
    description,
    alternates: { canonical: '/product' },
    openGraph: {
      title,
      description,
      url: `${SITE_URL}/product`,
      siteName: settings.companyName,
      images: product?.mainImage?.url ? [{ url: product.mainImage.url }] : undefined,
    },
  };
}

export default async function ProductPage() {
  const { product: fetchedProduct, settings } = await fetchPublicSiteData();
  const product = fetchedProduct || FALLBACK_PRODUCT;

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
    message: 'Hello, I am interested in your product and would like technical details & pricing.',
  });

  // Group specifications by group name
  const groupedSpecs = new Map<string, typeof product.specifications>();
  for (const spec of product.specifications || []) {
    const grp = spec.group || 'General';
    if (!groupedSpecs.has(grp)) groupedSpecs.set(grp, []);
    groupedSpecs.get(grp)!.push(spec);
  }

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
      { '@type': 'ListItem', position: 2, name: product.name, item: `${SITE_URL}/product` },
    ],
  };

  const productSchema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.fullDescription || product.shortDescription,
    image: product.mainImage?.url ? [product.mainImage.url] : undefined,
    brand: { '@type': 'Brand', name: settings.companyName },
  };

  return (
    <>
      <JsonLd data={breadcrumbSchema} />
      <JsonLd data={productSchema} />

      {/* Product Hero */}
      <section className="relative bg-white border-b border-line py-7 sm:py-14 lg:py-20 overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-grid-subtle mask-radial-fade"
        />
        <div className="relative container-page space-y-5 sm:space-y-8">
          <nav aria-label="Breadcrumb" className="text-xs uppercase tracking-[0.16em] text-muted">
            <Link href="/" className="hover:text-ink transition-colors">
              Home
            </Link>
            <span className="mx-2 text-silver">/</span>
            <span className="text-ink">{product.name}</span>
          </nav>

          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12 lg:items-center">
            <div className="lg:col-span-6 space-y-6">
              {product.tagline && (
                <MotionReveal immediate y={10} delay={0.04}>
                  <EditorialEyebrow label={product.tagline} />
                </MotionReveal>
              )}
              <MaskReveal immediate delay={0.08}>
                <h1 className="text-hero font-medium text-ink">{product.name}</h1>
              </MaskReveal>
              <MotionReveal immediate y={12} delay={0.18}>
                <p className="text-lead text-muted">{product.shortDescription}</p>
              </MotionReveal>

              <MotionReveal immediate y={12} delay={0.26} className="flex flex-col sm:flex-row flex-wrap gap-3 pt-2">
                {whatsappUrl && (
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-sweep-dark group inline-flex items-center justify-center gap-2 min-h-[52px] px-7 bg-ink text-white text-xs font-medium uppercase tracking-[0.16em]"
                  >
                    <MessageCircle
                      className="h-4 w-4 transition-transform duration-300 group-hover:scale-110"
                      aria-hidden="true"
                    />
                    <span>WhatsApp Inquiry</span>
                  </a>
                )}

                <a
                  href="#product-inquiry"
                  className="btn-sweep-light group inline-flex items-center justify-center gap-2 min-h-[52px] px-7 border border-ink text-ink text-xs font-medium uppercase tracking-[0.16em]"
                >
                  <span>Request Quote</span>
                  <ArrowRight
                    className="h-4 w-4 transition-transform duration-300 ease-out group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </a>

                {product.brochureUrl && (
                  <a
                    href={product.brochureUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    download
                    className="btn-sweep-light inline-flex items-center justify-center gap-2 min-h-[52px] px-6 border border-line bg-surface text-ink text-xs font-medium uppercase tracking-[0.16em] hover:border-ink"
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                    <span>Brochure PDF</span>
                  </a>
                )}
              </MotionReveal>
            </div>

            <HeroMediaReveal className="lg:col-span-6">
              <ProductCarousel
                images={carouselSlides}
                productName={product.name}
                priorityFirst
                showThumbnails
                aspectClass="aspect-[16/10] sm:aspect-[4/3]"
              />
            </HeroMediaReveal>
          </div>
        </div>
      </section>

      {/* Full Description & Benefits */}
      <section className="bg-surface border-b border-line py-9 sm:py-20">
        <LazySection variant="fade-up" className="container-page grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-5">
            <h2 className="text-section font-medium text-ink">Product Overview</h2>
            <div className="space-y-4 text-sm sm:text-base leading-relaxed text-muted whitespace-pre-line max-w-2xl">
              {product.fullDescription}
            </div>
          </div>

          <div className="lg:col-span-5 space-y-5">
            <h3 className="text-xs font-medium uppercase tracking-[0.2em] text-ink border-b border-line pb-3">
              Key Benefits
            </h3>
            <ul className="space-y-4">
              {product.benefits?.map((benefit, idx) => (
                <li key={`${benefit.title}-${idx}`} className="flex items-start gap-3">
                  <span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center bg-ink text-white">
                    <Check className="h-3 w-3" aria-hidden="true" />
                  </span>
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-ink">{benefit.title}</p>
                    <p className="text-sm text-muted leading-relaxed">{benefit.description}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </LazySection>
      </section>

      {/* Features */}
      {product.features?.length > 0 && (
        <section className="bg-white border-b border-line py-9 sm:py-20">
          <div className="container-page space-y-6 sm:space-y-10">
            <MaskReveal>
              <h2 className="text-section font-medium text-ink">Features</h2>
            </MaskReveal>
            <StaggerContainer
              className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5"
              stagger={0.07}
            >
              {product.features.map((feature, idx) => (
                <StaggerItem key={`${feature.title}-${idx}`} className="h-full">
                  <article className="card-architectural box-elevated corner-brackets group h-full p-4 sm:p-7 overflow-hidden space-y-3 sm:space-y-4">
                    <span
                      aria-hidden="true"
                      className="pointer-events-none select-none absolute -top-2 right-2 font-display text-5xl font-semibold leading-none text-ink/[0.035] transition-colors duration-300 group-hover:text-ink/[0.07]"
                    >
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="relative inline-flex h-10 w-10 items-center justify-center border border-line bg-surface text-ink transition-all duration-300 group-hover:bg-ink group-hover:text-white group-hover:border-ink">
                      <IconRenderer name={feature.icon} className="h-5 w-5" />
                    </span>
                    <h3 className="relative font-display text-base sm:text-lg font-medium text-ink">
                      {feature.title}
                    </h3>
                    <p className="relative text-xs sm:text-sm leading-relaxed text-muted">
                      {feature.description}
                    </p>
                  </article>
                </StaggerItem>
              ))}
            </StaggerContainer>
          </div>
        </section>
      )}

      {/* Technical Specifications */}
      {product.specifications?.length > 0 && (
        <section
          id="specifications"
          className="scroll-mt-20 bg-surface border-b border-line py-14 sm:py-20"
        >
          <LazySection variant="fade-up" className="container-page space-y-10">
            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
              <div className="space-y-2">
                <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-muted">
                  Technical Datasheet
                </p>
                <h2 className="text-section font-medium text-ink">Specifications</h2>
              </div>
              {product.brochureUrl && (
                <a
                  href={product.brochureUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  download
                  className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 bg-ink text-white text-xs font-medium uppercase tracking-[0.14em]"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  Download Brochure
                </a>
              )}
            </div>

            <div className="space-y-8">
              {Array.from(groupedSpecs.entries()).map(([group, specs]) => (
                <div
                  key={group}
                  className="corner-brackets bg-white border border-line shadow-[0_14px_36px_-24px_rgba(10,10,10,0.2)]"
                >
                  <div className="px-5 py-3.5 bg-ink text-white flex items-center justify-between text-xs font-medium uppercase tracking-[0.18em]">
                    <span>{group}</span>
                    <span className="text-[10px] text-silver tabular-nums">
                      {String(specs.length).padStart(2, '0')} ITEMS
                    </span>
                  </div>
                  <dl className="divide-y divide-line">
                    {specs.map((spec, idx) => (
                      <div
                        key={`${spec.label}-${idx}`}
                        className="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4 px-5 py-4 hover:bg-surface/80 transition-colors border-l-2 border-l-transparent hover:border-l-ink"
                      >
                        <dt className="sm:col-span-5 text-xs sm:text-sm font-medium uppercase sm:normal-case tracking-[0.08em] sm:tracking-normal text-muted">
                          {spec.label}
                        </dt>
                        <dd className="sm:col-span-7 text-sm font-medium text-ink break-words">
                          {spec.value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
              ))}
            </div>
          </LazySection>
        </section>
      )}

      {/* Applications */}
      {product.applications?.length > 0 && (
        <section className="bg-white border-b border-line py-9 sm:py-20">
          <LazySection className="container-page space-y-6 sm:space-y-10">
            <h2 className="text-section font-medium text-ink">Applications</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
              {product.applications.map((app, idx) => (
                <article
                  key={`${app.title}-${idx}`}
                  className="card-architectural box-elevated corner-brackets group p-2 flex flex-col"
                >
                  {app.image?.url && (
                    <div className="image-sheen relative aspect-[4/3] w-full overflow-hidden bg-surface">
                      <Image
                        src={app.image.url}
                        alt={app.image.alt || app.title}
                        fill
                        loading="lazy"
                        decoding="async"
                        sizes="(max-width: 768px) 100vw, 50vw"
                        className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.06]"
                      />
                      <span
                        aria-hidden="true"
                        className="absolute top-3 left-3 z-10 inline-flex items-center gap-1.5 px-2.5 py-1 bg-black/70 backdrop-blur-md border border-white/15 text-[10px] font-medium uppercase tracking-[0.18em] text-white/95 tabular-nums"
                      >
                        <span className="h-1 w-1 rounded-full bg-white/80" />
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      {app.industry && (
                        <span className="absolute top-3 right-3 z-10 px-2.5 py-1 bg-white/90 backdrop-blur-md border border-line text-[10px] font-medium uppercase tracking-[0.16em] text-ink">
                          {app.industry}
                        </span>
                      )}
                    </div>
                  )}
                  <div className="p-5 sm:p-6 space-y-3 flex-1 flex flex-col justify-between">
                    <div className="space-y-2.5">
                      <h3 className="font-display text-xl font-medium text-ink">{app.title}</h3>
                      <p className="text-sm leading-relaxed text-muted">{app.description}</p>
                    </div>
                    {app.benefit && (
                      <p className="text-xs font-medium text-ink p-3 bg-surface border border-line">
                        Benefit: <span className="font-normal text-muted">{app.benefit}</span>
                      </p>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </LazySection>
        </section>
      )}

      {/* Gallery */}
      {product.galleryImages?.length > 0 && (
        <section className="bg-surface border-b border-line py-9 sm:py-20">
          <div className="container-page space-y-6 sm:space-y-10">
            <LazySection variant="fade-up">
              <h2 className="text-section font-medium text-ink">Product Gallery</h2>
            </LazySection>
            <LazySection variant="zoom-in" deferContent skeletonHeightClass="min-h-[300px]">
              <ProductGallery images={product.galleryImages} />
            </LazySection>
          </div>
        </section>
      )}

      {/* FAQs */}
      {product.faqs?.length > 0 && (
        <section className="bg-white border-b border-line py-9 sm:py-20">
          <LazySection variant="fade-up" className="container-page grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-4 space-y-2">
              <h2 className="text-section font-medium text-ink">Product FAQs</h2>
              <p className="text-sm text-muted">
                Common questions regarding ordering, documentation, and support.
              </p>
            </div>
            <div className="lg:col-span-8">
              <FaqAccordion items={product.faqs} />
            </div>
          </LazySection>
        </section>
      )}

      {/* Direct Product Inquiry */}
      <section id="product-inquiry" className="scroll-mt-20 bg-surface py-9 sm:py-20">
        <LazySection variant="fade-up" className="container-page grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
          <div className="lg:col-span-5 space-y-5">
            <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-muted">
              Direct Inquiry
            </p>
            <h2 className="text-section font-medium text-ink">Inquire about {product.name}</h2>
            <p className="text-sm leading-relaxed text-muted">
              Complete the form to log your inquiry directly in our database. After saving, you
              can continue instantly on WhatsApp with a prefilled message.
            </p>
            {whatsappUrl && (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 border border-ink text-ink text-xs font-medium uppercase tracking-[0.14em] hover:bg-ink hover:text-white transition-colors"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                Chat Directly on WhatsApp
              </a>
            )}
          </div>
          <div className="lg:col-span-7 frame-plate pb-2.5 pr-2.5 sm:pb-3 sm:pr-3">
            <div className="corner-brackets bg-white border border-line p-6 sm:p-8 shadow-[0_22px_50px_-28px_rgba(10,10,10,0.22)]">
              <InquiryForm
                productId={product._id}
                productName={product.name}
                whatsappNumber={settings.whatsappNumber}
                source="product"
              />
            </div>
          </div>
        </LazySection>
      </section>
    </>
  );
}
