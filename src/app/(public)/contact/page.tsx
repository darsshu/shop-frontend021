import type { Metadata } from 'next';
import Link from 'next/link';
import { Mail, Phone, MapPin, Clock, MessageCircle } from 'lucide-react';
import { fetchPublicSiteData } from '@/lib/public-api';
import { SITE_URL, buildWhatsAppUrl, formatFullAddress, getDisplayPhone } from '@/lib/utils';
import dynamic from 'next/dynamic';
import { JsonLd } from '@/components/public/JsonLd';
import { LazySection } from '@/components/public/LazySection';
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
  return {
    title: 'Contact & Product Inquiry',
    description: `Contact ${settings.companyName} for product specifications, quotations, and direct WhatsApp inquiry support.`,
    alternates: { canonical: '/contact' },
  };
}

export default async function ContactPage() {
  const { settings, product } = await fetchPublicSiteData();
  const productName = product?.name || settings.companyName;
  const displayPhone = getDisplayPhone(settings.phone, settings.whatsappNumber);
  const fullAddress = formatFullAddress(settings.address, settings.city, settings.country);

  const whatsappUrl = buildWhatsAppUrl({
    whatsappNumber: settings.whatsappNumber,
    productName,
    message: 'Hello, I would like to inquire about your product.',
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

      <section className="relative bg-white border-b border-line py-8 sm:py-16 lg:py-24 overflow-hidden">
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
            <MotionReveal immediate y={10} delay={0.04}>
              <EditorialEyebrow label="Customer Inquiries" />
            </MotionReveal>
            <MaskReveal immediate delay={0.08}>
              <h1 className="text-hero font-medium text-ink">Get in touch</h1>
            </MaskReveal>
            <MotionReveal immediate y={12} delay={0.18}>
              <p className="text-lead text-muted">
                Share your requirement below. Every inquiry is saved securely and ready for direct
                WhatsApp follow-up.
              </p>
            </MotionReveal>
          </div>
        </div>
      </section>

      <section id="inquiry-form" className="scroll-mt-20 bg-surface py-9 sm:py-20 lg:py-24">
        <div className="container-page grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
          {/* Contact Details */}
          <LazySection variant="fade-left" className="lg:col-span-5 space-y-6">
            <div className="grid grid-cols-1 gap-3.5">
              {displayPhone && (
                <div className="card-architectural box-elevated group flex items-start gap-4 p-4 sm:p-5">
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center border border-line bg-surface text-ink transition-all duration-300 group-hover:bg-ink group-hover:text-white group-hover:border-ink">
                    <Phone className="h-4.5 w-4.5" aria-hidden="true" />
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
                <div className="card-architectural box-elevated group flex items-start gap-4 p-4 sm:p-5">
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center border border-line bg-surface text-ink transition-all duration-300 group-hover:bg-ink group-hover:text-white group-hover:border-ink">
                    <Mail className="h-4.5 w-4.5" aria-hidden="true" />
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

              {fullAddress && (
                <div className="card-architectural box-elevated group flex items-start gap-4 p-4 sm:p-5">
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center border border-line bg-surface text-ink transition-all duration-300 group-hover:bg-ink group-hover:text-white group-hover:border-ink">
                    <MapPin className="h-4.5 w-4.5" aria-hidden="true" />
                  </span>
                  <div className="space-y-1">
                    <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-muted">
                      Address
                    </p>
                    <p className="text-sm leading-relaxed text-ink">{fullAddress}</p>
                  </div>
                </div>
              )}

              {settings.businessHours && (
                <div className="card-architectural box-elevated group flex items-start gap-4 p-4 sm:p-5">
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center border border-line bg-surface text-ink transition-all duration-300 group-hover:bg-ink group-hover:text-white group-hover:border-ink">
                    <Clock className="h-4.5 w-4.5" aria-hidden="true" />
                  </span>
                  <div className="space-y-1">
                    <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-muted">
                      Business Hours
                    </p>
                    <p className="text-sm text-ink">{settings.businessHours}</p>
                  </div>
                </div>
              )}
            </div>

            {whatsappUrl && (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-sweep-dark group flex w-full sm:w-auto items-center justify-center gap-2 min-h-[52px] px-7 bg-ink text-white text-xs font-medium uppercase tracking-[0.16em]"
              >
                <MessageCircle
                  className="h-4 w-4 transition-transform duration-300 group-hover:scale-110"
                  aria-hidden="true"
                />
                <span>Direct WhatsApp Inquiry</span>
              </a>
            )}
          </LazySection>

          {/* Form Card */}
          <LazySection variant="fade-right" delay={100} className="lg:col-span-7">
            <div className="frame-plate pb-2.5 pr-2.5 sm:pb-3 sm:pr-3">
              <div className="corner-brackets bg-white border border-line p-6 sm:p-8 lg:p-10 shadow-[0_24px_56px_-30px_rgba(10,10,10,0.24)]">
                <div className="flex items-center justify-between gap-4 border-b border-line pb-4 mb-6">
                  <h2 className="font-display text-2xl font-medium text-ink">
                    Send an Inquiry
                  </h2>
                  <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-silver">
                    Direct Form
                  </span>
                </div>
                <InquiryForm
                  productId={product?._id}
                  productName={productName}
                  whatsappNumber={settings.whatsappNumber}
                  source="contact"
                />
              </div>
            </div>
          </LazySection>
        </div>
      </section>
    </>
  );
}
