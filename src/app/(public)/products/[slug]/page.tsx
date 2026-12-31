import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { AlertTriangle, ArrowRight, Check, MessageCircle, Package } from 'lucide-react';
import dynamic from 'next/dynamic';
import { fetchPublicSiteData } from '@/lib/public-api';
import {
  RELEXBOND_PRODUCTS,
  getProductBySlug,
} from '@/lib/relexbond-catalog';
import { SITE_URL, buildWhatsAppUrl, formatFullAddress, getDisplayPhone } from '@/lib/utils';
import { ProductDetailGallery } from '@/components/public/ProductDetailGallery';
import { ProductCard } from '@/components/public/ProductCard';
import { DisclaimerBar } from '@/components/public/DisclaimerBar';
import { JsonLd } from '@/components/public/JsonLd';
import {
  EditorialEyebrow,
  HeroMediaReveal,
  MaskReveal,
  MotionReveal,
  SpecimenFrame,
} from '@/components/public/MotionPrimitives';

const InquiryForm = dynamic(
  () => import('@/components/public/InquiryForm').then((m) => m.InquiryForm),
  {
    loading: () => <div className="h-80 skeleton-shimmer border border-line" />,
  }
);

export function generateStaticParams() {
  return RELEXBOND_PRODUCTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) {
    return { title: 'Product Not Found' };
  }
  const title = `${product.name} ${product.grade}`;
  const description = `${product.name}: ${product.shortDescription}. Pack size: ${product.packSize}.`;

  return {
    title,
    description,
    alternates: { canonical: `/products/${product.slug}` },
    openGraph: {
      title,
      description,
      url: `${SITE_URL}/products/${product.slug}`,
      images: [{ url: product.packImage, alt: product.name }],
    },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) notFound();

  const { settings, product: backendProduct } = await fetchPublicSiteData();
  const companyName = settings.companyName || settings.logoText || '';
  const fullAddress = formatFullAddress(settings.address, settings.city, settings.country);
  const displayPhone = getDisplayPhone(settings.phone, settings.whatsappNumber);

  const related = product.relatedSlugs
    .map((s) => getProductBySlug(s))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  const whatsappUrl = buildWhatsAppUrl({
    whatsappNumber: settings.whatsappNumber,
    productName: `${product.name} (${product.grade})`,
    message: `Hello, I am interested in ${product.name} (${product.packSize}). Please share pricing and technical details.`,
  });

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
      { '@type': 'ListItem', position: 2, name: 'Products', item: `${SITE_URL}/products` },
      {
        '@type': 'ListItem',
        position: 3,
        name: product.name,
        item: `${SITE_URL}/products/${product.slug}`,
      },
    ],
  };

  const productSchema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: `${product.name} ${product.grade}`,
    description: product.fullDescription.join(' '),
    image: [product.packImage],
    brand: companyName ? { '@type': 'Brand', name: companyName } : undefined,
    category: product.categoryLabel,
  };

  return (
    <>
      <JsonLd data={breadcrumbSchema} />
      <JsonLd data={productSchema} />

      {/* Product Hero */}
      <section className="relative bg-white border-b border-line page-hero-pad overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-grid-subtle mask-radial-fade"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-0 top-0 bottom-0 w-full lg:w-[44%] opacity-60"
          style={{ backgroundColor: product.accentTint }}
        />

        <div className="relative container-page space-y-6 sm:space-y-8">
          <nav aria-label="Breadcrumb" className="text-xs uppercase tracking-[0.16em] text-muted">
            <Link href="/" className="hover:text-ink transition-colors">
              Home
            </Link>
            <span className="mx-2 text-silver">/</span>
            <Link
              href={`/products?category=${product.category}`}
              className="hover:text-ink transition-colors"
            >
              {product.categoryLabel}
            </Link>
            <span className="mx-2 text-silver">/</span>
            <span className="text-ink">{product.name}</span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Interactive Real Product Gallery */}
            <HeroMediaReveal className="lg:col-span-5">
              <ProductDetailGallery
                images={product.gallery}
                productName={product.name}
                accentColor={product.accentColor}
                accentText={product.accentText}
                accentTint={product.accentTint}
                packBadge={product.packBadge}
              />
            </HeroMediaReveal>

            {/* Details Column */}
            <div className="lg:col-span-7 space-y-6">
              <MotionReveal immediate y={10}>
                <EditorialEyebrow label={product.categoryLabel} />
              </MotionReveal>

              <MaskReveal immediate delay={0.08}>
                <h1 className="text-hero font-semibold text-ink leading-[1.02]">
                  {product.name}{' '}
                  <span
                    className="block italic font-normal text-3xl sm:text-4xl lg:text-5xl mt-1"
                    style={{ color: product.accentColor }}
                  >
                    {product.grade}
                  </span>
                </h1>
              </MaskReveal>

              <p className="text-lead text-muted max-w-2xl">
                {product.shortDescription}
              </p>

              {/* Key Fact Boxes */}
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div className="box-elevated p-4 space-y-1">
                  <dt className="text-[10px] font-medium uppercase tracking-[0.18em] text-muted">
                    Pack size
                  </dt>
                  <dd className="font-display text-lg font-semibold text-ink">
                    {product.packSize}
                  </dd>
                </div>
                {product.coverage && (
                  <div className="box-elevated p-4 space-y-1">
                    <dt className="text-[10px] font-medium uppercase tracking-[0.18em] text-muted">
                      Coverage
                    </dt>
                    <dd className="text-sm font-medium text-ink leading-snug">
                      {product.coverage}
                    </dd>
                  </div>
                )}
              </dl>

              <div className="flex flex-col sm:flex-row flex-wrap gap-3 pt-2">
                <a
                  href="#inquiry-form"
                  className="btn-sweep-dark group inline-flex items-center justify-center gap-2 min-h-[52px] px-7 bg-ink text-white text-xs font-medium uppercase tracking-[0.16em]"
                >
                  <span>Inquire now</span>
                  <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                </a>
                {whatsappUrl && (
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-sweep-light inline-flex items-center justify-center gap-2 min-h-[52px] px-7 border border-ink bg-white text-ink text-xs font-medium uppercase tracking-[0.16em]"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>WhatsApp Quote</span>
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Description, Features, Applications & Technical Table */}
      <section className="bg-surface border-b border-line py-12 sm:py-20">
        <div className="container-page grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
          {/* Left Narrative Column */}
          <div className="lg:col-span-6 space-y-8">
            <div className="space-y-4">
              <h2 className="text-section font-semibold text-ink">Description</h2>
              {product.fullDescription.map((para, i) => (
                <p key={i} className="text-sm sm:text-base leading-relaxed text-muted">
                  {para}
                </p>
              ))}
            </div>

            {product.components && product.components.length > 0 && (
              <div className="box-elevated corner-brackets p-5 sm:p-6 space-y-3">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-ink">
                  <Package className="h-4 w-4" />
                  <span>Supplied 3-Part System</span>
                </div>
                <ul className="space-y-2">
                  {product.components.map((comp) => (
                    <li
                      key={comp}
                      className="flex items-center gap-2.5 text-sm text-ink"
                    >
                      <span
                        className="h-1.5 w-1.5 rounded-full shrink-0"
                        style={{ backgroundColor: product.accentColor }}
                      />
                      {comp}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="space-y-3">
              <h2 className="font-display text-2xl font-medium text-ink">
                Application areas
              </h2>
              <ul className="space-y-2.5">
                {product.applications.map((app, i) => (
                  <li
                    key={i}
                    className="box-elevated p-4 flex items-start gap-3 text-sm text-ink leading-relaxed"
                  >
                    <span
                      className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center text-white text-[10px] font-bold"
                      style={{ backgroundColor: product.accentColor }}
                    >
                      {i + 1}
                    </span>
                    <span>{app}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-3">
              <h2 className="font-display text-2xl font-medium text-ink">Features</h2>
              <ul className="space-y-2.5">
                {product.features.map((feat, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm text-muted leading-relaxed">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center bg-ink text-white">
                      <Check className="h-3 w-3" aria-hidden="true" />
                    </span>
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            {product.safetyNotes && product.safetyNotes.length > 0 && (
              <div className="border border-amber-500/50 bg-amber-50 p-5 space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-amber-900">
                  <AlertTriangle className="h-4 w-4 text-amber-700" />
                  <span>Important Safety Notes</span>
                </div>
                <ul className="space-y-1.5 text-sm text-amber-950">
                  {product.safetyNotes.map((note, i) => (
                    <li key={i}>• {note}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Right Technical Table + Scene Column */}
          <div className="lg:col-span-6 space-y-8">
            <div className="space-y-4">
              <h2 className="text-section font-semibold text-ink">
                Technical information
              </h2>
              <div className="corner-brackets bg-white border border-line shadow-[0_18px_46px_-26px_rgba(10,10,10,0.22)] overflow-hidden">
                <div className="px-5 py-3.5 bg-ink text-white flex items-center justify-between text-xs font-semibold uppercase tracking-[0.18em]">
                  <span>Properties</span>
                  <span className="text-silver">Results</span>
                </div>
                <dl className="divide-y divide-line">
                  {product.specs.map((row) => (
                    <div
                      key={row.property}
                      className="grid grid-cols-12 gap-3 px-5 py-3.5 hover:bg-surface/80 transition-colors border-l-2 border-l-transparent hover:border-l-ink"
                    >
                      <dt className="col-span-7 text-xs sm:text-sm text-muted">
                        {row.property}
                      </dt>
                      <dd className="col-span-5 text-xs sm:text-sm font-semibold text-ink text-right break-words">
                        {row.result}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>

            <SpecimenFrame
              indexLabel="IN APPLICATION"
              label={`${product.name} — ${product.categoryLabel}`}
              aspectClass="aspect-[16/10]"
              parallaxOffset={16}
            >
              <Image
                src={product.heroScene}
                alt={`${product.name} application`}
                fill
                loading="lazy"
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </SpecimenFrame>
          </div>
        </div>
      </section>

      {/* Product Enquiry Form (Dynamic Address & Phone) */}
      <section
        id="inquiry-form"
        className="scroll-mt-24 bg-white border-b border-line py-12 sm:py-20"
      >
        <div className="container-page grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
          <div className="lg:col-span-5 space-y-5">
            <EditorialEyebrow label="Product enquiry" />
            <h2 className="text-section font-semibold text-ink">
              Inquire about{' '}
              <span className="italic font-normal" style={{ color: product.accentColor }}>
                {product.name}.
              </span>
            </h2>
            <p className="text-sm leading-relaxed text-muted">
              Share your quantity, project or dealer requirement for {product.name}{' '}
              {product.grade}.
            </p>
            {(companyName || fullAddress || displayPhone) && (
              <address className="not-italic box-elevated p-5 space-y-1.5 text-sm text-muted">
                {companyName && (
                  <strong className="font-display font-semibold text-ink block">
                    {companyName}
                  </strong>
                )}
                {fullAddress && <span className="block">{fullAddress}</span>}
                {displayPhone && (
                  <a
                    href={`tel:${displayPhone.replace(/\s+/g, '')}`}
                    className="block font-medium text-ink hover:underline"
                  >
                    {displayPhone}
                  </a>
                )}
              </address>
            )}
          </div>

          <div className="lg:col-span-7 frame-plate pb-2.5 pr-2.5 sm:pb-3 sm:pr-3">
            <div className="corner-brackets bg-white border border-line p-6 sm:p-8 shadow-[0_24px_56px_-30px_rgba(10,10,10,0.22)]">
              <InquiryForm
                productId={backendProduct?._id}
                productName={`${product.name} ${product.grade}`}
                whatsappNumber={settings.whatsappNumber}
                source="product"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="bg-surface border-b border-line py-12 sm:py-20">
          <div className="container-page space-y-8">
            <div className="space-y-3">
              <EditorialEyebrow label="More products" />
              <h2 className="text-section font-semibold text-ink">
                Related <span className="italic font-normal text-muted">products.</span>
              </h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
              {related.map((item) => (
                <ProductCard key={item.slug} product={item} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Warranty Disclaimer */}
      <DisclaimerBar companyName={companyName} />
    </>
  );
}
