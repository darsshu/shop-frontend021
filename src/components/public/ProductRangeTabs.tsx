'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  PRODUCT_CATEGORIES,
  RELEXBOND_PRODUCTS,
  type ProductCategorySlug,
} from '@/lib/relexbond-catalog';
import { ProductCard } from './ProductCard';
import { ARCHITECTURAL_EASE } from './MotionPrimitives';

export function ProductRangeTabs() {
  const [activeCategory, setActiveCategory] =
    useState<ProductCategorySlug>('tile-adhesives');

  const filtered = RELEXBOND_PRODUCTS.filter(
    (p) => p.category === activeCategory
  );

  const gridClass =
    filtered.length === 1
      ? 'grid grid-cols-1 max-w-md'
      : filtered.length === 3
        ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
        : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4';

  return (
    <div className="space-y-8">
      {/* Category Tab Bar */}
      <div
        role="tablist"
        aria-label="Product range categories"
        className="flex flex-wrap gap-2 border-b border-line pb-4"
      >
        {PRODUCT_CATEGORIES.map((cat) => {
          const isActive = cat.slug === activeCategory;
          const count = RELEXBOND_PRODUCTS.filter(
            (p) => p.category === cat.slug
          ).length;

          return (
            <button
              key={cat.slug}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveCategory(cat.slug)}
              className={`relative px-4 sm:px-5 min-h-[44px] text-[11px] font-semibold uppercase tracking-[0.14em] transition-colors ${
                isActive ? 'text-white' : 'text-muted hover:text-ink border border-line bg-white hover:border-ink/40'
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="range-tab-bg"
                  transition={{ duration: 0.36, ease: ARCHITECTURAL_EASE }}
                  className="absolute inset-0 bg-ink"
                  aria-hidden="true"
                />
              )}
              <span className="relative z-10 inline-flex items-center gap-2">
                <span>{cat.name}</span>
                <span
                  className={`text-[10px] tabular-nums ${
                    isActive ? 'text-silver' : 'text-silver'
                  }`}
                >
                  {String(count).padStart(2, '0')}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      {/* Animated Product Grid */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeCategory}
          role="tabpanel"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.36, ease: ARCHITECTURAL_EASE }}
          className={`${gridClass} gap-5 sm:gap-6`}
        >
          {filtered.map((product) => (
            <ProductCard key={product.slug} product={product} />
          ))}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
