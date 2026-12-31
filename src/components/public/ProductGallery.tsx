'use client';

import { useState, useEffect, useCallback } from 'react';
import Image from 'next/image';
import { X, ChevronLeft, ChevronRight, Expand } from 'lucide-react';
import type { GalleryItem } from '@/types';

interface ProductGalleryProps {
  images: GalleryItem[];
}

export function ProductGallery({ images }: ProductGalleryProps) {
  const validImages = (images || []).filter((img) => Boolean(img?.url));
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const closeLightbox = useCallback(() => setActiveIndex(null), []);

  const showPrev = useCallback(() => {
    setActiveIndex((prev) =>
      prev === null ? null : (prev - 1 + validImages.length) % validImages.length
    );
  }, [validImages.length]);

  const showNext = useCallback(() => {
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

  return (
    <>
      <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-3">
        {validImages.map((img, idx) => (
          <button
            key={`${img.url}-${idx}`}
            type="button"
            onClick={() => setActiveIndex(idx)}
            className={`group relative overflow-hidden bg-surface border border-line text-left ${
              idx === 0 ? 'col-span-2 aspect-[16/10]' : 'aspect-[4/3]'
            }`}
            aria-label={`Open gallery image: ${img.caption || img.alt || idx + 1}`}
          >
            <Image
              src={img.url}
              alt={img.alt || img.caption || `Gallery image ${idx + 1}`}
              fill
              loading="lazy"
              decoding="async"
              sizes={
                idx === 0
                  ? '(max-width: 640px) 100vw, (max-width: 1024px) 100vw, 66vw'
                  : '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw'
              }
              className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
            />
            <div className="absolute inset-0 bg-ink/0 group-hover:bg-ink/20 transition-colors duration-300" />
            <div className="absolute bottom-0 inset-x-0 flex items-center justify-between gap-2 p-3 sm:p-4 bg-gradient-to-t from-black/70 via-black/30 to-transparent text-white">
              <div className="min-w-0">
                {img.caption && (
                  <p className="text-xs sm:text-sm font-medium truncate">{img.caption}</p>
                )}
                {img.category && (
                  <p className="text-[11px] uppercase tracking-[0.14em] text-white/75">
                    {img.category}
                  </p>
                )}
              </div>
              <span className="flex h-9 w-9 shrink-0 items-center justify-center bg-white/15 backdrop-blur-sm border border-white/25">
                <Expand className="h-4 w-4" aria-hidden="true" />
              </span>
            </div>
          </button>
        ))}
      </div>

      {/* Lightbox Modal */}
      {activeIndex !== null && validImages[activeIndex] && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Image lightbox viewer"
          className="fixed inset-0 z-50 flex flex-col bg-black/95 text-white"
        >
          <div className="flex items-center justify-between px-4 sm:px-6 h-16 border-b border-white/15">
            <span className="text-xs uppercase tracking-[0.18em] text-silver">
              {String(activeIndex + 1).padStart(2, '0')} /{' '}
              {String(validImages.length).padStart(2, '0')}
            </span>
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
            <div className="relative h-full w-full max-w-6xl">
              <Image
                src={validImages[activeIndex].url}
                alt={validImages[activeIndex].alt || validImages[activeIndex].caption || 'Preview'}
                fill
                sizes="100vw"
                className="object-contain"
                priority
              />
            </div>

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
        </div>
      )}
    </>
  );
}
