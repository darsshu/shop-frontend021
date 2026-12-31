import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { fetchPublicSiteData } from '@/lib/public-api';
import {
  EN_12004_STANDARDS,
  RELEXBOND_PRODUCTS,
} from '@/lib/relexbond-catalog';
import { ProductPackVisual } from '@/components/public/ProductPackVisual';
import { DisclaimerBar } from '@/components/public/DisclaimerBar';
import {
  EditorialEyebrow,
  MaskReveal,
  MotionReveal,
  StaggerContainer,
  StaggerItem,
} from '@/components/public/MotionPrimitives';

export const metadata: Metadata = {
  title: 'EN 12004 Tile Adhesive Comparison Guide',
  description:
    'Compare SUPER POWER (C1T), HORSE POWER (C2T), BULL POWER (C2TE), and EXTRA POWER (C2TE S1) tile adhesives side by side.',
  alternates: { canonical: '/product' },
};

const ADHESIVES = RELEXBOND_PRODUCTS.filter((p) => p.category === 'tile-adhesives');

const COMPARISON_ROWS = [
  'EN 12004 Standards',
  'Colour',
  'Pot life @ 25°C, minutes',
  'Open time, minutes',
  'Adjustability time, minutes',
  'Trafficable time, Hrs',
  'Shear adhesion, Mpa',
  'Tensile adhesion strength, 14 days',
];

export default async function ProductGuidePage() {
  const { settings } = await fetchPublicSiteData();
  const companyName = settings.companyName || settings.logoText || 'the company';

  return (
    <>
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
            <span className="text-ink">EN 12004 Guide</span>
          </nav>

          <div className="max-w-3xl space-y-4">
            <MotionReveal immediate y={10}>
              <EditorialEyebrow label="Technical Comparison" />
            </MotionReveal>
            <MaskReveal immediate delay={0.08}>
              <h1 className="text-hero font-semibold text-ink">
                EN 12004{' '}
                <span className="italic font-normal text-muted">Adhesive Matrix.</span>
              </h1>
            </MaskReveal>
            <p className="text-lead text-muted">
              Compare tensile strength, coverage, and application zones across all four tile
              adhesives to choose the right grade for your site.
            </p>
          </div>
        </div>
      </section>

      {/* Visual Grade Cards */}
      <section className="bg-surface border-b border-line py-12 sm:py-16">
        <div className="container-page">
          <StaggerContainer className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {ADHESIVES.map((product) => {
              const std = EN_12004_STANDARDS.find((s) => s.productSlug === product.slug);
              return (
                <StaggerItem key={product.slug} className="h-full">
                  <Link
                    href={`/products/${product.slug}`}
                    className="box-elevated corner-brackets group h-full p-5 flex flex-col justify-between gap-5 bg-white"
                  >
                    <div className="flex flex-col items-center gap-4">
                      <span
                        className="self-start px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em]"
                        style={{
                          backgroundColor: product.accentColor,
                          color: product.accentText,
                        }}
                      >
                        {product.grade}
                      </span>
                      <div className="py-2 transition-transform duration-500 group-hover:-translate-y-1.5">
                        <ProductPackVisual product={product} size="sm" />
                      </div>
                      <div className="text-center space-y-1">
                        <h2 className="font-display text-lg font-semibold text-ink">
                          {product.name}
                        </h2>
                        <p className="text-xs text-muted">{std?.summary}</p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between pt-3 border-t border-line text-xs font-medium uppercase tracking-[0.14em] text-ink">
                      <span>{std?.tensileForce}</span>
                      <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
                    </div>
                  </Link>
                </StaggerItem>
              );
            })}
          </StaggerContainer>
        </div>
      </section>

      {/* Side-by-Side Technical Comparison Table */}
      <section className="bg-white border-b border-line py-12 sm:py-20">
        <div className="container-page space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
            <h2 className="text-section font-semibold text-ink">
              Specifications side by side
            </h2>
            <Link
              href="/products"
              className="btn-sweep-dark inline-flex items-center justify-center gap-2 min-h-[46px] px-6 bg-ink text-white text-xs font-medium uppercase tracking-[0.14em]"
            >
              <span>Browse full 9-product catalog</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="corner-brackets border border-line bg-white shadow-[0_18px_46px_-26px_rgba(10,10,10,0.2)] overflow-x-auto">
            <table className="w-full min-w-[740px] border-collapse text-sm">
              <thead>
                <tr className="bg-ink text-white">
                  <th className="text-left px-5 py-4 text-[11px] uppercase tracking-[0.16em] font-medium">
                    Property
                  </th>
                  {ADHESIVES.map((p) => (
                    <th key={p.slug} className="text-left px-5 py-4">
                      <span className="flex items-center gap-2 font-display text-xs uppercase tracking-[0.14em]">
                        <span
                          className="h-2.5 w-2.5 shrink-0"
                          style={{ backgroundColor: p.accentColor }}
                        />
                        {p.name}
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                <tr className="hover:bg-surface/70 transition-colors">
                  <td className="px-5 py-3.5 font-medium text-muted">Pack Size</td>
                  {ADHESIVES.map((p) => (
                    <td key={p.slug} className="px-5 py-3.5 font-medium text-ink">
                      {p.packSize}
                    </td>
                  ))}
                </tr>
                <tr className="hover:bg-surface/70 transition-colors">
                  <td className="px-5 py-3.5 font-medium text-muted">Coverage (@3mm)</td>
                  {ADHESIVES.map((p) => (
                    <td key={p.slug} className="px-5 py-3.5 text-ink text-xs leading-snug">
                      {p.coverage}
                    </td>
                  ))}
                </tr>
                {COMPARISON_ROWS.map((rowProp) => (
                  <tr key={rowProp} className="hover:bg-surface/70 transition-colors">
                    <td className="px-5 py-3.5 font-medium text-muted">{rowProp}</td>
                    {ADHESIVES.map((p) => {
                      const val =
                        p.specs.find((s) => s.property === rowProp)?.result || '—';
                      return (
                        <td
                          key={p.slug}
                          className={`px-5 py-3.5 ${
                            rowProp.includes('Tensile') || rowProp.includes('EN 12004')
                              ? 'font-semibold text-ink'
                              : 'text-ink'
                          }`}
                        >
                          {val}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
      <DisclaimerBar companyName={companyName} />
    </>
  );
}
