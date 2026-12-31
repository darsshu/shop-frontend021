import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, MessageCircle } from 'lucide-react';
import { fetchPublicSiteData } from '@/lib/public-api';
import { SITE_URL, buildWhatsAppUrl } from '@/lib/utils';
import { JsonLd } from '@/components/public/JsonLd';
import { LazySection } from '@/components/public/LazySection';

export async function generateMetadata(): Promise<Metadata> {
  const { settings } = await fetchPublicSiteData();
  return {
    title: `About ${settings.companyName}`,
    description:
      settings.about?.background ||
      `Learn about ${settings.companyName}, our mission, vision, values, and quality commitment.`,
    alternates: { canonical: '/about' },
  };
}

export default async function AboutPage() {
  const { settings, product } = await fetchPublicSiteData();
  const whatsappUrl = buildWhatsAppUrl({
    whatsappNumber: settings.whatsappNumber,
    productName: product?.name || settings.companyName,
    message: 'Hello, I would like to connect with your team.',
  });

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
      { '@type': 'ListItem', position: 2, name: 'About', item: `${SITE_URL}/about` },
    ],
  };

  return (
    <>
      <JsonLd data={breadcrumbSchema} />

      <section className="bg-white border-b border-line py-8 sm:py-16 lg:py-24">
        <div className="container-page space-y-5 sm:space-y-8">
          <nav aria-label="Breadcrumb" className="text-xs uppercase tracking-[0.16em] text-muted">
            <Link href="/" className="hover:text-ink transition-colors">
              Home
            </Link>
            <span className="mx-2 text-silver">/</span>
            <span className="text-ink">About</span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:items-end">
            <div className="lg:col-span-8 space-y-5">
              <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-muted">
                About Our Company
              </p>
              <h1 className="text-hero font-medium text-ink">{settings.companyName}</h1>
              <p className="text-lead text-muted max-w-2xl">
                {settings.about?.background || settings.companyTagline}
              </p>
            </div>
          </div>

          {settings.about?.companyImages?.[0]?.url && (
            <div className="relative aspect-[16/9] w-full overflow-hidden bg-surface border border-line">
              <Image
                src={settings.about.companyImages[0].url}
                alt={settings.about.companyImages[0].alt || `${settings.companyName} studio`}
                fill
                priority
                sizes="100vw"
                className="object-cover"
              />
            </div>
          )}
        </div>
      </section>

      {/* Story + Mission + Vision */}
      <section className="bg-surface border-b border-line py-9 sm:py-20 lg:py-24">
        <LazySection variant="fade-up" className="container-page grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-6 space-y-5">
            <h2 className="text-section font-medium text-ink">Company Story</h2>
            <p className="text-sm sm:text-base leading-relaxed text-muted whitespace-pre-line">
              {settings.about?.story}
            </p>
          </div>

          <div className="lg:col-span-6 grid grid-cols-1 gap-px bg-line border border-line">
            <div className="bg-white p-6 sm:p-8 space-y-2.5">
              <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-muted">
                Mission
              </p>
              <p className="text-sm sm:text-base leading-relaxed text-ink">
                {settings.about?.mission}
              </p>
            </div>
            <div className="bg-white p-6 sm:p-8 space-y-2.5">
              <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-muted">
                Vision
              </p>
              <p className="text-sm sm:text-base leading-relaxed text-ink">
                {settings.about?.vision}
              </p>
            </div>
          </div>
        </LazySection>
      </section>

      {/* Core Values */}
      {settings.about?.values?.length > 0 && (
        <section className="bg-white border-b border-line py-9 sm:py-20 lg:py-24">
          <div className="container-page space-y-6 sm:space-y-10">
            <LazySection variant="fade-up">
              <h2 className="text-section font-medium text-ink">Company Values</h2>
            </LazySection>
            <div className="grid grid-cols-1 md:grid-cols-3 border-t border-l border-line">
              {settings.about.values.map((val, idx) => (
                <LazySection
                  key={`${val.title}-${idx}`}
                  variant="fade-up"
                  delay={idx * 90}
                  className="h-full"
                >
                  <div className="h-full p-6 sm:p-8 border-r border-b border-line space-y-3">
                    <span className="text-[11px] font-medium tracking-[0.18em] text-silver">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <h3 className="font-display text-xl font-medium text-ink">{val.title}</h3>
                    <p className="text-sm leading-relaxed text-muted">{val.description}</p>
                  </div>
                </LazySection>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Quality Commitment */}
      {settings.about?.qualityCommitment && (
        <section className="bg-charcoal text-white border-b border-line-dark py-9 sm:py-20">
          <LazySection variant="fade-up" className="container-page max-w-4xl space-y-5">
            <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-silver">
              Quality Commitment
            </p>
            <h2 className="text-section font-medium text-white">
              Accountable processes at every step
            </h2>
            <p className="text-sm sm:text-base leading-relaxed text-white/80">
              {settings.about.qualityCommitment}
            </p>
          </LazySection>
        </section>
      )}

      {/* Contact CTA */}
      <section className="bg-white py-9 sm:py-20">
        <div className="container-page flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
          <div className="space-y-2">
            <h2 className="font-display text-2xl sm:text-3xl font-medium text-ink">
              Start a conversation with our team
            </h2>
            <p className="text-sm text-muted">
              Ask about specifications, project support, or availability.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <Link
              href="/contact#inquiry-form"
              className="inline-flex items-center justify-center gap-2 min-h-[52px] px-7 bg-ink text-white text-xs font-medium uppercase tracking-[0.16em]"
            >
              Contact Us
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            {whatsappUrl && (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 min-h-[52px] px-7 border border-ink text-ink text-xs font-medium uppercase tracking-[0.16em]"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                WhatsApp
              </a>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
