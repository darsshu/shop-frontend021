'use client';

import { useState, useMemo, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { Search, X } from 'lucide-react';
import {
  PRODUCT_CATEGORIES,
  RELEXBOND_PRODUCTS,
} from '@/lib/relexbond-catalog';
import { ProductCard } from './ProductCard';
import { ARCHITECTURAL_EASE } from './MotionPrimitives';

export function ProductsCatalogClient() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const urlCategory = searchParams.get('category') || 'all';
  const urlQuery = searchParams.get('q') || '';

  const [category, setCategory] = useState(urlCategory);
  const [query, setQuery] = useState(urlQuery);

  useEffect(() => {
    setCategory(urlCategory);
  }, [urlCategory]);

  const handleCategoryChange = (next: string) => {
    setCategory(next);
    const params = new URLSearchParams();
    if (next !== 'all') params.set('category', next);
    if (query.trim()) params.set('q', query.trim());
    const qs = params.toString();
    router.replace(qs ? `/products?${qs}` : '/products', { scroll: false });
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return RELEXBOND_PRODUCTS.filter((p) => {
      const catOk = category === 'all' || p.category === category;
      if (!catOk) return false;
      if (!q) return true;
      const haystack = [
        p.name,
        p.grade,
        p.categoryLabel,
        p.shortDescription,
        p.packSize,
        ...p.features,
        ...p.applications,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [category, query]);

  return (
    <div className="space-y-8">
      {/* Filter & Search Toolbar */}
      <div className="box-elevated corner-brackets p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div
          role="tablist"
          aria-label="Filter products by category"
          className="flex flex-wrap gap-2"
        >
          <button
            type="button"
            role="tab"
            aria-selected={category === 'all'}
            onClick={() => handleCategoryChange('all')}
            className={`relative px-4 min-h-[44px] text-[11px] font-semibold uppercase tracking-[0.14em] transition-colors ${
              category === 'all'
                ? 'text-white'
                : 'border border-line bg-white text-muted hover:text-ink hover:border-ink/40'
            }`}
          >
            {category === 'all' && (
              <motion.span
                layoutId="catalog-filter-bg"
                transition={{ duration: 0.34, ease: ARCHITECTURAL_EASE }}
                className="absolute inset-0 bg-ink"
                aria-hidden="true"
              />
            )}
            <span className="relative z-10 inline-flex items-center gap-1.5">
              <span>All</span>
              <span className="text-[10px] text-silver tabular-nums">
                {String(RELEXBOND_PRODUCTS.length).padStart(2, '0')}
              </span>
            </span>
          </button>

          {PRODUCT_CATEGORIES.map((cat) => {
            const count = RELEXBOND_PRODUCTS.filter(
              (p) => p.category === cat.slug
            ).length;
            const active = category === cat.slug;
            return (
              <button
                key={cat.slug}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleCategoryChange(cat.slug)}
                className={`relative px-4 min-h-[44px] text-[11px] font-semibold uppercase tracking-[0.14em] transition-colors ${
                  active
                    ? 'text-white'
                    : 'border border-line bg-white text-muted hover:text-ink hover:border-ink/40'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="catalog-filter-bg"
                    transition={{ duration: 0.34, ease: ARCHITECTURAL_EASE }}
                    className="absolute inset-0 bg-ink"
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-10 inline-flex items-center gap-1.5">
                  <span>{cat.name}</span>
                  <span className="text-[10px] text-silver tabular-nums">
                    {String(count).padStart(2, '0')}
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        {/* Search Input */}
        <div className="relative w-full lg:w-80 shrink-0">
          <Search
            className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-silver pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search C1T, C2TE, Epoxy, SBR..."
            aria-label="Search products"
            className="w-full min-h-[44px] pl-10 pr-9 bg-surface border border-line text-sm text-ink placeholder:text-silver focus:bg-white focus:border-ink focus:outline-none transition-colors"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-silver hover:text-ink"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between text-xs uppercase tracking-[0.16em] text-muted">
        <span className="tabular-nums">
          Showing {filtered.length} of {RELEXBOND_PRODUCTS.length} products
        </span>
        {(category !== 'all' || query.trim()) && (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              handleCategoryChange('all');
            }}
            className="underline hover:text-ink"
          >
            Reset filters
          </button>
        )}
      </div>

      {/* Product Grid */}
      <AnimatePresence mode="wait">
        {filtered.length > 0 ? (
          <motion.div
            key={`${category}-${query}`}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.3, ease: ARCHITECTURAL_EASE }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6"
          >
            {filtered.map((product) => (
              <ProductCard key={product.slug} product={product} />
            ))}
          </motion.div>
        ) : (
          <motion.div
            key="empty"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="box-elevated p-10 text-center space-y-3"
          >
            <p className="font-display text-xl font-medium text-ink">
              No matching products found
            </p>
            <p className="text-sm text-muted">
              Try searching for C1T, C2T, C2TE, C2TE S1, Epoxy, Grout, SBR, or Tile Cleaner.
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
