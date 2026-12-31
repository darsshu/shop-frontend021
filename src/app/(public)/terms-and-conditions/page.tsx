import type { Metadata } from 'next';
import Link from 'next/link';
import { CATALOG_META } from '@/lib/relexbond-catalog';
import { fetchPublicSiteData } from '@/lib/public-api';
import { formatFullAddress } from '@/lib/utils';

export const metadata: Metadata = {
  title: 'Terms & Conditions',
  description: 'Website terms of use and limited warranty disclaimer.',
  alternates: { canonical: '/terms-and-conditions' },
};

export default async function TermsPage() {
  const { settings } = await fetchPublicSiteData();
  const companyName = settings.companyName || settings.logoText || 'the company';
  const fullAddress = formatFullAddress(settings.address, settings.city, settings.country);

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
          <p className="text-sm text-muted">Applicable to {companyName}.</p>
        </header>

        <div className="space-y-6 text-sm sm:text-base leading-relaxed text-muted">
          <section className="space-y-2">
            <h2 className="font-display text-xl font-medium text-ink">1. Informational Purpose</h2>
            <p>
              This website presents product information for Tile Adhesives, Epoxy Grouts, Tile
              Grouts, SBR Waterproofing Chemicals, and Tile Cleaners and facilitates direct
              customer, dealer, and project enquiries.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-xl font-medium text-ink">2. Limited Warranty Disclaimer</h2>
            <p>{CATALOG_META.disclaimerTemplate(companyName)}</p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-xl font-medium text-ink">3. Specifications &amp; Availability</h2>
            <p>
              Final specifications, packaging, pricing, lead times, and commercial terms are
              confirmed solely through written quotation issued by {companyName}.
            </p>
          </section>

          {fullAddress && (
            <section className="space-y-2">
              <h2 className="font-display text-xl font-medium text-ink">4. Contact</h2>
              <p>{fullAddress}</p>
            </section>
          )}
        </div>
      </div>
    </article>
  );
}
