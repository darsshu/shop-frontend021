'use client';

import { useState, useEffect, useCallback } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion } from 'framer-motion';
import { X, ChevronLeft, ChevronRight, Expand } from 'lucide-react';
import type { GalleryItem } from '@/types';
import { ARCHITECTURAL_EASE } from './MotionPrimitives';

interface ProductGalleryProps {
  images: GalleryItem[];
}

export function ProductGallery({ images }: ProductGalleryProps) {
  const validImages = (images || []).filter((img) => Boolean(img?.url));
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [direction, setDirection] = useState(1);

  const closeLightbox = useCallback(() => setActiveIndex(null), []);

  const showPrev = useCallback(() => {
    setDirection(-1);
    setActiveIndex((prev) =>
      prev === null ? null : (prev - 1 + validImages.length) % validImages.length
    );
  }, [validImages.length]);

  const showNext = useCallback(() => {
    setDirection(1);
    setActiveIndex((prev) => (prev === null ? null : (prev + 1) % validImages.length));
  }, [validImages.length]);

  useEffect(() => {
    if (activeIndex === null) return;
    const original = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') showPrev();
      if (e.key === 'ArrowRight') showNext();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = original;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [activeIndex, closeLightbox, showPrev, showNext]);

  if (validImages.length === 0) return null;

  const remainingAfterLead = validImages.length - 2;

  const getCardGridClass = (idx: number): string => {
    if (validImages.length === 1) {
      return 'col-span-2 lg:col-span-12 aspect-[16/9]';
    }
    if (idx === 0) {
      return 'col-span-2 lg:col-span-7 aspect-[16/10]';
    }
    if (idx === 1) {
      return 'col-span-2 sm:col-span-1 lg:col-span-5 aspect-[4/3] lg:aspect-auto lg:min-h-full';
    }
    if (remainingAfterLead === 1) {
      return 'col-span-2 lg:col-span-12 aspect-[21/9]';
    }
    if (remainingAfterLead === 2) {
      return 'col-span-1 lg:col-span-6 aspect-[16/10]';
    }
    return 'col-span-1 lg:col-span-4 aspect-[4/3]';
  };

  return (
    <>
      <div className="grid grid-cols-2 lg:grid-cols-12 gap-3 sm:gap-5">
        {validImages.map((img, idx) => (
          <motion.button
            key={`${img.url}-${idx}`}
            type="button"
            onClick={() => {
              setDirection(1);
              setActiveIndex(idx);
            }}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.12 }}
            transition={{
              duration: 0.58,
              delay: Math.min(idx * 0.06, 0.3),
              ease: ARCHITECTURAL_EASE,
            }}
            className={`group corner-brackets box-elevated p-1.5 sm:p-2 text-left flex flex-col ${getCardGridClass(idx)}`}
            aria-label={`Open gallery image: ${img.caption || img.alt || idx + 1}`}
          >
            <div className="image-sheen relative flex-1 w-full overflow-hidden bg-surface">
              <Image
                src={img.url}
                alt={img.alt || img.caption || `Gallery image ${idx + 1}`}
                fill
                loading="lazy"
                decoding="async"
                sizes={
                  idx === 0
                    ? '(max-width: 1024px) 100vw, 58vw'
                    : idx === 1
                      ? '(max-width: 1024px) 100vw, 42vw'
                      : '(max-width: 1024px) 50vw, 33vw'
                }
                className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.06]"
              />

              {/* Subtle architectural corner index pill */}
              <span
                aria-hidden="true"
                className="absolute top-3 left-3 z-10 inline-flex items-center gap-1.5 px-2.5 py-1 bg-black/70 backdrop-blur-md border border-white/15 text-[10px] font-medium uppercase tracking-[0.18em] text-white/95 tabular-nums"
              >
                <span className="h-1 w-1 rounded-full bg-white/80" />
                {String(idx + 1).padStart(2, '0')}
              </span>

              {/* Top-right category tag on hover/desktop */}
              {img.category && (
                <span
                  aria-hidden="true"
                  className="hidden sm:inline-flex absolute top-3 right-3 z-10 px-2.5 py-1 bg-white/90 backdrop-blur-md border border-line text-[10px] font-medium uppercase tracking-[0.16em] text-ink"
                >
                  {img.category}
                </span>
              )}

              <div className="absolute inset-0 bg-ink/0 group-hover:bg-ink/20 transition-colors duration-300" />

              {/* Frosted caption overlay */}
              <div className="absolute bottom-0 inset-x-0 z-10 flex items-center justify-between gap-3 p-3 sm:p-4 bg-gradient-to-t from-black/82 via-black/38 to-transparent text-white">
                <div className="min-w-0">
                  {img.caption && (
                    <p className="text-xs sm:text-sm font-medium truncate tracking-[0.01em]">
                      {img.caption}
                    </p>
                  )}
                  {img.category && (
                    <p className="sm:hidden text-[10px] uppercase tracking-[0.14em] text-white/75 mt-0.5">
                      {img.category}
                    </p>
                  )}
                </div>
                <span className="flex h-9 w-9 shrink-0 items-center justify-center bg-white/15 backdrop-blur-md border border-white/30 transition-all duration-300 group-hover:bg-white group-hover:text-ink group-hover:scale-105">
                  <Expand className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>
            </div>
          </motion.button>
        ))}
      </div>

      {/* Lightbox Modal */}
      <AnimatePresence>
        {activeIndex !== null && validImages[activeIndex] && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Image lightbox viewer"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.28, ease: ARCHITECTURAL_EASE }}
            className="fixed inset-0 z-50 flex flex-col bg-black/95 backdrop-blur-md text-white"
          >
            <div className="flex items-center justify-between px-4 sm:px-6 h-16 border-b border-white/15">
              <div className="flex items-center gap-3">
                <span className="text-xs uppercase tracking-[0.18em] text-silver tabular-nums">
                  {String(activeIndex + 1).padStart(2, '0')} /{' '}
                  {String(validImages.length).padStart(2, '0')}
                </span>
                {validImages[activeIndex].category && (
                  <span className="hidden sm:inline-flex px-2 py-0.5 border border-white/20 text-[10px] uppercase tracking-[0.18em] text-white/80">
                    {validImages[activeIndex].category}
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={closeLightbox}
                className="inline-flex h-12 w-12 items-center justify-center text-white hover:bg-white/10 transition-colors"
                aria-label="Close image viewer"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            <div className="relative flex-1 min-h-0 flex items-center justify-center p-4 sm:p-8">
              <AnimatePresence mode="wait" custom={direction}>
                <motion.div
                  key={`gal-lb-${activeIndex}`}
                  initial={{ opacity: 0, scale: 0.96, x: direction > 0 ? 24 : -24 }}
                  animate={{ opacity: 1, scale: 1, x: 0 }}
                  exit={{ opacity: 0, scale: 0.97, x: direction > 0 ? -24 : 24 }}
                  transition={{ duration: 0.32, ease: ARCHITECTURAL_EASE }}
                  className="relative h-full w-full max-w-6xl"
                >
                  <Image
                    src={validImages[activeIndex].url}
                    alt={
                      validImages[activeIndex].alt ||
                      validImages[activeIndex].caption ||
                      'Preview'
                    }
                    fill
                    sizes="100vw"
                    className="object-contain"
                    priority
                  />
                </motion.div>
              </AnimatePresence>

              {validImages.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={showPrev}
                    className="absolute left-2 sm:left-6 top-1/2 -translate-y-1/2 inline-flex h-12 w-12 items-center justify-center bg-black/60 border border-white/25 text-white hover:bg-white hover:text-ink transition-colors"
                    aria-label="Previous image"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={showNext}
                    className="absolute right-2 sm:right-6 top-1/2 -translate-y-1/2 inline-flex h-12 w-12 items-center justify-center bg-black/60 border border-white/25 text-white hover:bg-white hover:text-ink transition-colors"
                    aria-label="Next image"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>

            {(validImages[activeIndex].caption || validImages[activeIndex].alt) && (
              <div className="px-4 sm:px-6 py-4 border-t border-white/15 text-center">
                <p className="text-sm text-white/90">
                  {validImages[activeIndex].caption || validImages[activeIndex].alt}
                </p>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
