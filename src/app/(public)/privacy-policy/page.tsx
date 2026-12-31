import type { Metadata } from 'next';
import Link from 'next/link';
import { fetchPublicSiteData } from '@/lib/public-api';
import { formatFullAddress } from '@/lib/utils';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'How customer inquiry information is collected, stored, and protected.',
  alternates: { canonical: '/privacy-policy' },
};

export default async function PrivacyPolicyPage() {
  const { settings } = await fetchPublicSiteData();
  const companyName = settings.companyName || settings.logoText || 'our company';
  const fullAddress = formatFullAddress(settings.address, settings.city, settings.country);

  return (
    <article className="bg-white py-14 sm:py-20">
      <div className="container-page max-w-3xl space-y-8">
        <nav aria-label="Breadcrumb" className="text-xs uppercase tracking-[0.16em] text-muted">
          <Link href="/" className="hover:text-ink transition-colors">
            Home
          </Link>
          <span className="mx-2 text-silver">/</span>
          <span className="text-ink">Privacy Policy</span>
        </nav>

        <header className="space-y-3 border-b border-line pb-6">
          <h1 className="text-section font-medium text-ink">Privacy Policy</h1>
          <p className="text-sm text-muted">Applicable to {companyName}.</p>
        </header>

        <div className="space-y-6 text-sm sm:text-base leading-relaxed text-muted">
          <section className="space-y-2">
            <h2 className="font-display text-xl font-medium text-ink">1. Information We Collect</h2>
            <p>
              When you submit a product inquiry form, we collect the details you voluntarily
              provide: name, phone number, email address (optional), company name (optional),
              subject, and message.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-xl font-medium text-ink">2. How Information Is Used</h2>
            <p>
              Inquiry information is used strictly to respond to your request, share relevant
              product details or quotations, and coordinate follow-up communication via phone,
              email, or WhatsApp.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-xl font-medium text-ink">3. Data Storage &amp; Security</h2>
            <p>
              Submitted inquiries are stored securely in our protected database and accessible only
              to authorized administrators. We do not sell customer inquiry records to third
              parties.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-xl font-medium text-ink">4. Contact</h2>
            <p>
              To request correction or removal of your submitted inquiry details, contact us at{' '}
              <span className="text-ink font-medium">{settings.email || 'our contact page'}</span>
              {fullAddress ? ` — ${fullAddress}` : ''}.
            </p>
          </section>
        </div>
      </div>
    </article>
  );
}
