import { Suspense } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { fetchPublicSiteData } from '@/lib/public-api';
import { DisclaimerBar } from '@/components/public/DisclaimerBar';
import { ProductsCatalogClient } from '@/components/public/ProductsCatalogClient';
import {
  EditorialEyebrow,
  MaskReveal,
  MotionReveal,
} from '@/components/public/MotionPrimitives';

export const metadata: Metadata = {
  title: 'Products | Tile Adhesives, Grouts, SBR & Tile Cleaner',
  description:
    'SUPER POWER, HORSE POWER, BULL POWER and EXTRA POWER tile adhesives, epoxy grout, tile grout, grout admix, SBR waterproofing liquid and tile cleaner.',
  alternates: { canonical: '/products' },
};

export default async function ProductsPage() {
  const { settings } = await fetchPublicSiteData();
  const companyName = settings.companyName || settings.logoText || 'the company';

  return (
    <>
      <section className="relative bg-white border-b border-line page-hero-pad overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-grid-subtle mask-radial-fade"
        />
        <div className="relative container-page space-y-5">
          <nav aria-label="Breadcrumb" className="text-xs uppercase tracking-[0.16em] text-muted">
            <Link href="/" className="hover:text-ink transition-colors">
              Home
            </Link>
            <span className="mx-2 text-silver">/</span>
            <span className="text-ink">Products</span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:items-end">
            <div className="lg:col-span-7 space-y-3">
              <MotionReveal immediate y={10}>
                <EditorialEyebrow label="Products" />
              </MotionReveal>
              <MaskReveal immediate delay={0.08}>
                <h1 className="text-hero font-semibold text-ink">
                  Our product{' '}
                  <span className="italic font-normal text-muted">range.</span>
                </h1>
              </MaskReveal>
            </div>
            <p className="lg:col-span-5 text-lead text-muted">
              From tile fixing and joint filling to protection against water and moisture.
            </p>
          </div>
        </div>
      </section>

      <section className="bg-surface section-pad">
        <div className="container-page">
          <Suspense
            fallback={
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {[0, 1, 2, 3, 4, 5].map((i) => (
                  <div
                    key={i}
                    className="h-96 skeleton-shimmer border border-line"
                  />
                ))}
              </div>
            }
          >
            <ProductsCatalogClient />
          </Suspense>
        </div>
      </section>

      <DisclaimerBar companyName={companyName} />
    </>
  );
}
