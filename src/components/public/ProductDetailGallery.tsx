'use client';

import { useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion } from 'framer-motion';
import type { CatalogGalleryImage } from '@/lib/relexbond-catalog';
import { ARCHITECTURAL_EASE } from './MotionPrimitives';

interface ProductDetailGalleryProps {
  images: CatalogGalleryImage[];
  productName: string;
  accentColor: string;
  accentText: string;
  accentTint: string;
  packBadge: string;
}

export function ProductDetailGallery({
  images,
  productName,
  accentColor,
  accentText,
  accentTint,
  packBadge,
}: ProductDetailGalleryProps) {
  const [active, setActive] = useState(0);
  const current = images[active] || images[0];
  const isApplication = current.url.includes('application');

  return (
    <div className="space-y-3">
      <div className="frame-plate pb-2.5 pr-2.5 sm:pb-3 sm:pr-3">
        <div className="corner-brackets bg-white border border-line p-2 shadow-[0_26px_60px_-32px_rgba(10,10,10,0.28)]">
          <div
            className="image-sheen relative aspect-square sm:aspect-[10/9] w-full overflow-hidden flex items-center justify-center"
            style={{
              background: isApplication
                ? '#0a0a0a'
                : `radial-gradient(circle at 50% 44%, #ffffff 0%, ${accentTint} 95%)`,
            }}
          >
            <span
              className="absolute top-0 inset-x-0 z-20 h-[4px]"
              style={{ backgroundColor: accentColor }}
              aria-hidden="true"
            />
            <span
              className="badge-solid absolute top-3.5 left-3.5 z-20"
              style={{ backgroundColor: accentColor, color: accentText }}
            >
              {packBadge}
            </span>
            {images.length > 1 && (
              <span className="absolute top-3.5 right-3.5 z-20 inline-flex items-center min-h-[24px] px-2.5 bg-black/75 text-white text-[10px] font-medium uppercase tracking-[0.16em] tabular-nums backdrop-blur-sm">
                {String(active + 1).padStart(2, '0')} / {String(images.length).padStart(2, '0')}
              </span>
            )}

            <AnimatePresence mode="wait">
              <motion.div
                key={current.url}
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.02 }}
                transition={{ duration: 0.34, ease: ARCHITECTURAL_EASE }}
                className="relative h-full w-full"
              >
                <Image
                  src={current.url}
                  alt={current.alt || productName}
                  fill
                  priority={active === 0}
                  sizes="(max-width: 1024px) 100vw, 44vw"
                  className={
                    isApplication
                      ? 'object-cover'
                      : 'object-contain p-8 sm:p-11 drop-shadow-[0_18px_28px_rgba(10,10,10,0.22)]'
                  }
                />
              </motion.div>
            </AnimatePresence>

            {/* Bottom Caption Strip */}
            <div className="pointer-events-none absolute bottom-0 inset-x-0 z-20 px-4 pt-6 pb-3 bg-gradient-to-t from-black/75 via-black/30 to-transparent flex items-center justify-between gap-3">
              <span className="text-[11px] font-medium text-white/95 truncate tracking-[0.02em]">
                {current.alt || productName}
              </span>
              <span className="text-[10px] uppercase tracking-[0.16em] text-white/75 shrink-0">
                {isApplication ? 'Application' : 'Pack View'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {images.length > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-1">
          {images.map((img, idx) => {
            const isSelected = idx === active;
            return (
              <button
                key={img.url}
                type="button"
                onClick={() => setActive(idx)}
                aria-label={`View image ${idx + 1}: ${img.alt}`}
                aria-current={isSelected ? 'true' : undefined}
                className={`relative h-16 w-16 sm:h-[72px] sm:w-[72px] shrink-0 bg-white p-1 border transition-all duration-200 ${
                  isSelected
                    ? 'border-ink ring-1 ring-ink opacity-100 -translate-y-0.5'
                    : 'border-line opacity-60 hover:opacity-100 hover:-translate-y-0.5'
                }`}
              >
                <div className="relative h-full w-full overflow-hidden bg-surface">
                  <Image
                    src={img.url}
                    alt={img.alt}
                    fill
                    sizes="72px"
                    className={
                      img.url.includes('application')
                        ? 'object-cover'
                        : 'object-contain p-1'
                    }
                  />
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
