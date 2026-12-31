import type { Metadata } from 'next';
import Link from 'next/link';
import { Mail, Phone, MapPin, Clock, MessageCircle } from 'lucide-react';
import { fetchPublicSiteData } from '@/lib/public-api';
import { SITE_URL, buildWhatsAppUrl, formatFullAddress, getDisplayPhone } from '@/lib/utils';
import dynamic from 'next/dynamic';
import { JsonLd } from '@/components/public/JsonLd';
import {
  EditorialEyebrow,
  MaskReveal,
  MotionReveal,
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
  return {
    title: brand ? `Contact ${brand}` : 'Contact & Product Inquiry',
    description:
      'Share your product requirement, project or dealer enquiry for tile adhesives, epoxy grouts, waterproofing chemicals and tile cleaners.',
    alternates: { canonical: '/contact' },
  };
}

export default async function ContactPage() {
  const { settings, product } = await fetchPublicSiteData();
  const companyName = settings.companyName || settings.logoText || '';
  const displayPhone = getDisplayPhone(settings.phone, settings.whatsappNumber);
  const fullAddress = formatFullAddress(settings.address, settings.city, settings.country);

  const mapEmbedUrl = fullAddress
    ? `https://www.google.com/maps?q=${encodeURIComponent(fullAddress)}&output=embed`
    : null;

  const whatsappUrl = buildWhatsAppUrl({
    whatsappNumber: settings.whatsappNumber,
    productName: companyName || 'Tile Adhesives & Construction Chemicals',
    message:
      'Hello, I would like to request pricing and details for your products.',
  });

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
      { '@type': 'ListItem', position: 2, name: 'Contact', item: `${SITE_URL}/contact` },
    ],
  };

  return (
    <>
      <JsonLd data={breadcrumbSchema} />

      <section className="relative bg-white border-b border-line page-hero-pad overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-grid-subtle mask-radial-fade"
        />
        <div className="relative container-page space-y-6">
          <nav aria-label="Breadcrumb" className="text-xs uppercase tracking-[0.16em] text-muted">
            <Link href="/" className="hover:text-ink transition-colors">
              Home
            </Link>
            <span className="mx-2 text-silver">/</span>
            <span className="text-ink">Contact</span>
          </nav>

          <div className="space-y-4 max-w-2xl">
            <MotionReveal immediate y={10}>
              <EditorialEyebrow label="Contact us" />
            </MotionReveal>
            <MaskReveal immediate delay={0.08}>
              <h1 className="text-hero font-semibold text-ink">
                Tell us what you’re{' '}
                <span className="italic font-normal text-muted">building.</span>
              </h1>
            </MaskReveal>
            <MotionReveal immediate y={12} delay={0.18}>
              <p className="text-lead text-muted">
                Share your product requirement, project or dealer enquiry for tile adhesives,
                epoxy grouts and waterproofing chemicals.
              </p>
            </MotionReveal>
          </div>
        </div>
      </section>

      <section
        id="inquiry-form"
        className="scroll-mt-24 bg-surface py-12 sm:py-20 lg:py-24 border-b border-line"
      >
        <div className="container-page grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
          {/* Dynamic Contact Cards */}
          <MotionReveal x={-16} y={0} className="lg:col-span-5 space-y-4">
            {fullAddress && (
              <div className="card-architectural box-elevated group flex items-start gap-4 p-5">
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center border border-line bg-surface text-ink transition-all duration-300 group-hover:bg-ink group-hover:text-white group-hover:border-ink">
                  <MapPin className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="space-y-1">
                  <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-muted">
                    Visit us
                  </p>
                  {companyName && (
                    <p className="font-display font-semibold text-ink text-sm">
                      {companyName}
                    </p>
                  )}
                  <p className="text-sm leading-relaxed text-muted">{fullAddress}</p>
                </div>
              </div>
            )}

            {displayPhone && (
              <div className="card-architectural box-elevated group flex items-start gap-4 p-5">
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center border border-line bg-surface text-ink transition-all duration-300 group-hover:bg-ink group-hover:text-white group-hover:border-ink">
                  <Phone className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="space-y-1">
                  <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-muted">
                    Phone / WhatsApp
                  </p>
                  <a
                    href={`tel:${displayPhone.replace(/\s+/g, '')}`}
                    className="text-base font-medium text-ink hover:underline"
                  >
                    {displayPhone}
                  </a>
                </div>
              </div>
            )}

            {settings.email && (
              <div className="card-architectural box-elevated group flex items-start gap-4 p-5">
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center border border-line bg-surface text-ink transition-all duration-300 group-hover:bg-ink group-hover:text-white group-hover:border-ink">
                  <Mail className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="space-y-1 min-w-0">
                  <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-muted">
                    Email
                  </p>
                  <a
                    href={`mailto:${settings.email}`}
                    className="text-base font-medium text-ink hover:underline break-all"
                  >
                    {settings.email}
                  </a>
                </div>
              </div>
            )}

            {settings.businessHours && (
              <div className="card-architectural box-elevated group flex items-start gap-4 p-5">
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center border border-line bg-surface text-ink transition-all duration-300 group-hover:bg-ink group-hover:text-white group-hover:border-ink">
                  <Clock className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="space-y-1">
                  <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-muted">
                    Business Hours
                  </p>
                  <p className="text-sm text-ink">{settings.businessHours}</p>
                </div>
              </div>
            )}

            {whatsappUrl && (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-sweep-dark group flex w-full items-center justify-center gap-2 min-h-[52px] px-7 bg-ink text-white text-xs font-medium uppercase tracking-[0.16em]"
              >
                <MessageCircle className="h-4 w-4 transition-transform duration-300 group-hover:scale-110" />
                <span>Direct WhatsApp Inquiry</span>
              </a>
            )}
          </MotionReveal>

          {/* Form Box */}
          <MotionReveal x={16} y={0} delay={0.08} className="lg:col-span-7">
            <div className="frame-plate pb-2.5 pr-2.5 sm:pb-3 sm:pr-3">
              <div className="corner-brackets bg-white border border-line p-6 sm:p-8 lg:p-10 shadow-[0_24px_56px_-30px_rgba(10,10,10,0.24)]">
                <div className="flex items-center justify-between gap-4 border-b border-line pb-4 mb-6">
                  <h2 className="font-display text-2xl font-medium text-ink">
                    Send an Enquiry
                  </h2>
                  <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-silver">
                    Dealer / Project
                  </span>
                </div>
                <InquiryForm
                  productId={product?._id}
                  productName={companyName || 'Tile Adhesives & Construction Chemicals'}
                  whatsappNumber={settings.whatsappNumber}
                  source="contact"
                />
              </div>
            </div>
          </MotionReveal>
        </div>
      </section>

      {/* Dynamic Embedded Google Map (rendered strictly from settings address) */}
      {mapEmbedUrl && (
        <section className="bg-white py-10 sm:py-16">
          <div className="container-page space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <EditorialEyebrow label="Location Map" />
              <span className="text-xs uppercase tracking-[0.14em] text-muted">
                {[settings.city, settings.country].filter(Boolean).join(', ')}
              </span>
            </div>
            <div className="corner-brackets bg-white border border-line p-1.5 sm:p-2 shadow-[0_20px_50px_-28px_rgba(10,10,10,0.22)]">
              <div className="relative aspect-[16/9] sm:aspect-[21/9] w-full overflow-hidden bg-surface">
                <iframe
                  src={mapEmbedUrl}
                  title={`Map: ${companyName || fullAddress}`}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                  className="w-full h-full border-0 grayscale-[25%] contrast-[1.04]"
                />
              </div>
            </div>
          </div>
        </section>
      )}
    </>
  );
}
