import type { Metadata } from 'next';
import Link from 'next/link';
import { fetchPublicSiteData } from '@/lib/public-api';

export const metadata: Metadata = {
  title: 'Terms & Conditions',
  description: 'Website terms of use for product inquiries and informational content.',
  alternates: { canonical: '/terms-and-conditions' },
};

export default async function TermsPage() {
  const { settings } = await fetchPublicSiteData();

  return (
    <article className="bg-white py-14 sm:py-20">
      <div className="container-page max-w-3xl space-y-8">
        <nav aria-label="Breadcrumb" className="text-xs uppercase tracking-[0.16em] text-muted">
          <Link href="/" className="hover:text-ink transition-colors">
            Home
          </Link>
          <span className="mx-2 text-silver">/</span>
          <span className="text-ink">Terms &amp; Conditions</span>
        </nav>

        <header className="space-y-3 border-b border-line pb-6">
          <h1 className="text-section font-medium text-ink">Terms &amp; Conditions</h1>
          <p className="text-sm text-muted">
            Applicable to {settings.companyName}. Customize this document with legal counsel as
            required for your jurisdiction.
          </p>
        </header>

        <div className="space-y-6 text-sm sm:text-base leading-relaxed text-muted">
          <section className="space-y-2">
            <h2 className="font-display text-xl font-medium text-ink">1. Informational Purpose</h2>
            <p>
              This website presents product information and facilitates direct customer inquiries.
              Submitting an inquiry does not constitute a binding purchase order or sales contract.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-xl font-medium text-ink">2. Specifications &amp; Availability</h2>
            <p>
              Final specifications, pricing, lead times, and commercial terms are confirmed solely
              through written quotation issued by {settings.companyName}.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-xl font-medium text-ink">3. Intellectual Property</h2>
            <p>
              All brand marks, product photography, text, and downloadable brochures remain the
              property of {settings.companyName} unless stated otherwise.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-xl font-medium text-ink">4. Contact</h2>
            <p>
              Questions regarding these terms may be directed to{' '}
              <span className="text-ink font-medium">{settings.email || 'our contact page'}</span>.
            </p>
          </section>
        </div>
      </div>
    </article>
  );
}
