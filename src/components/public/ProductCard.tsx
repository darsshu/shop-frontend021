import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { CatalogProduct } from '@/lib/relexbond-catalog';
import { ProductPackVisual } from './ProductPackVisual';

interface ProductCardProps {
  product: CatalogProduct;
}

export function ProductCard({ product }: ProductCardProps) {
  return (
    <Link
      href={`/products/${product.slug}`}
      className="group box-elevated corner-brackets flex flex-col h-full overflow-hidden"
    >
      {/* Consistent Studio Pack Stage */}
      <div
        className="image-sheen relative h-[272px] sm:h-[296px] flex items-center justify-center px-5 pt-10 pb-6 border-b border-line overflow-hidden shrink-0"
        style={{
          background: `radial-gradient(circle at 50% 45%, #ffffff 0%, ${product.accentTint} 96%)`,
        }}
      >
        {/* Top Accent Hairline */}
        <span
          aria-hidden="true"
          className="absolute top-0 inset-x-0 h-[3px]"
          style={{ backgroundColor: product.accentColor }}
        />

        {/* Top-left Grade Badge (always distinct from pack size) */}
        <span
          className="badge-solid absolute top-3 left-3 z-10"
          style={{
            backgroundColor: product.accentColor,
            color: product.accentText,
          }}
        >
          {product.grade}
        </span>

        {/* Top-right Pack Size Badge */}
        <span className="badge-outline absolute top-3 right-3 z-10">
          {product.packSize}
        </span>

        <div className="transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-1.5 group-hover:scale-[1.04]">
          <ProductPackVisual product={product} size="md" />
        </div>
      </div>

      {/* Product Details */}
      <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between gap-5 bg-white">
        <div className="space-y-2.5">
          <div className="flex items-center gap-2">
            <span
              className="h-1.5 w-1.5 rounded-full shrink-0"
              style={{ backgroundColor: product.accentColor }}
              aria-hidden="true"
            />
            <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-muted">
              {product.categoryLabel}
            </p>
          </div>
          <h3 className="font-display text-xl font-semibold text-ink tracking-tight leading-snug">
            {product.name}
          </h3>
          <p className="text-sm leading-relaxed text-muted line-clamp-2">
            {product.shortDescription}
          </p>

          <ul className="space-y-1.5 pt-3 border-t border-line/80">
            {product.features.slice(0, 3).map((feat, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2 text-xs text-muted leading-snug"
              >
                <span
                  aria-hidden="true"
                  className="mt-1.5 h-1 w-1 shrink-0 rounded-full"
                  style={{ backgroundColor: product.accentColor }}
                />
                <span className="line-clamp-2">{feat}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex items-center justify-between pt-3.5 border-t border-line text-[11px] font-semibold uppercase tracking-[0.16em] text-ink">
          <span>View details</span>
          <ArrowRight
            className="h-4 w-4 transition-transform duration-300 ease-out group-hover:translate-x-1.5"
            aria-hidden="true"
          />
        </div>
      </div>
    </Link>
  );
}
