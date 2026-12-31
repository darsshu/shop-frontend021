'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import Image from 'next/image';
import {
  ChevronLeft,
  ChevronRight,
  Expand,
  Pause,
  Play,
  X,
} from 'lucide-react';
import type { GalleryItem } from '@/types';

interface ProductCarouselProps {
  images: GalleryItem[];
  productName: string;
  priorityFirst?: boolean;
  showThumbnails?: boolean;
  autoPlayMs?: number;
  aspectClass?: string;
}

export function ProductCarousel({
  images,
  productName,
  priorityFirst = true,
  showThumbnails = true,
  autoPlayMs = 5500,
  aspectClass = 'aspect-[16/10]',
}: ProductCarouselProps) {
  const slides = (images || []).filter((img) => Boolean(img?.url));
  const count = slides.length;

  const [index, setIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isHovered, setIsHovered] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const touchDeltaX = useRef<number>(0);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  const goTo = useCallback(
    (next: number) => {
      if (count <= 1) return;
      setIndex(((next % count) + count) % count);
    },
    [count]
  );

  const goPrev = useCallback(() => goTo(index - 1), [goTo, index]);
  const goNext = useCallback(() => goTo(index + 1), [goTo, index]);

  // Auto-advance (paused on hover, lightbox, reduced motion, or single slide)
  useEffect(() => {
    if (count <= 1 || !isPlaying || isHovered || lightboxOpen || reducedMotion) {
      return;
    }
    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % count);
    }, autoPlayMs);
    return () => window.clearInterval(timer);
  }, [count, isPlaying, isHovered, lightboxOpen, reducedMotion, autoPlayMs]);

  // Keyboard navigation inside lightbox
  useEffect(() => {
    if (!lightboxOpen) return;
    const original = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxOpen(false);
      if (e.key === 'ArrowLeft') goPrev();
      if (e.key === 'ArrowRight') goNext();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = original;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [lightboxOpen, goPrev, goNext]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    touchDeltaX.current = 0;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    touchDeltaX.current = e.touches[0].clientX - touchStartX.current;
  };

  const handleTouchEnd = () => {
    if (touchStartX.current === null) return;
    const threshold = 48;
    if (touchDeltaX.current > threshold) {
      setIsPlaying(false);
      goPrev();
    } else if (touchDeltaX.current < -threshold) {
      setIsPlaying(false);
      goNext();
    }
    touchStartX.current = null;
    touchDeltaX.current = 0;
  };

  if (count === 0) return null;

  const activeSlide = slides[index] || slides[0];

  return (
    <div
      className="w-full space-y-3"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocus={() => setIsHovered(true)}
      onBlur={() => setIsHovered(false)}
      aria-roledescription="carousel"
      aria-label={`${productName} image carousel`}
    >
      {/* Main Slide Frame */}
      <div
        className={`relative ${aspectClass} w-full overflow-hidden bg-surface border border-line select-none`}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'ArrowLeft') {
            setIsPlaying(false);
            goPrev();
          }
          if (e.key === 'ArrowRight') {
            setIsPlaying(false);
            goNext();
          }
        }}
      >
        <div
          className={`flex h-full w-full ${
            reducedMotion ? '' : 'transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]'
          }`}
          style={{ transform: `translateX(-${index * 100}%)` }}
        >
          {slides.map((slide, slideIdx) => {
            // Proper lazy loading: only first slide (when priorityFirst) loads eagerly;
            // adjacent slide is allowed to prefetch once active, rest strictly lazy.
            const isEager = priorityFirst && slideIdx === 0;
            const shouldRender =
              Math.abs(slideIdx - index) <= 1 ||
              (index === 0 && slideIdx === count - 1) ||
              (index === count - 1 && slideIdx === 0) ||
              slideIdx === 0;

            return (
              <div
                key={`${slide.url}-${slideIdx}`}
                role="group"
                aria-roledescription="slide"
                aria-label={`${slideIdx + 1} of ${count}`}
                aria-hidden={slideIdx !== index}
                className="relative h-full w-full shrink-0"
              >
                {shouldRender ? (
                  <Image
                    src={slide.url}
                    alt={slide.alt || slide.caption || `${productName} view ${slideIdx + 1}`}
                    fill
                    priority={isEager}
                    loading={isEager ? 'eager' : 'lazy'}
                    decoding={isEager ? 'sync' : 'async'}
                    sizes="(max-width: 1024px) 100vw, 58vw"
                    className="object-cover"
                  />
                ) : (
                  <div className="h-full w-full bg-surface animate-pulse" aria-hidden="true" />
                )}
              </div>
            );
          })}
        </div>

        {/* Top-left Counter & Top-right Zoom/Play Controls */}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 pointer-events-none">
          <span className="inline-flex items-center px-2.5 py-1 bg-black/70 text-white text-[11px] font-medium uppercase tracking-[0.16em] tabular-nums backdrop-blur-sm">
            {String(index + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
          </span>

          <div className="flex items-center gap-1.5 pointer-events-auto">
            {count > 1 && !reducedMotion && (
              <button
                type="button"
                onClick={() => setIsPlaying((p) => !p)}
                aria-label={isPlaying ? 'Pause carousel autoplay' : 'Play carousel autoplay'}
                className="inline-flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center bg-black/65 text-white border border-white/20 hover:bg-white hover:text-ink transition-colors backdrop-blur-sm"
              >
                {isPlaying ? (
                  <Pause className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Play className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            )}
            <button
              type="button"
              onClick={() => setLightboxOpen(true)}
              aria-label={`Zoom image: ${activeSlide.caption || activeSlide.alt || productName}`}
              className="inline-flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center bg-black/65 text-white border border-white/20 hover:bg-white hover:text-ink transition-colors backdrop-blur-sm"
            >
              <Expand className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Prev / Next Buttons */}
        {count > 1 && (
          <>
            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                goPrev();
              }}
              aria-label="Previous product image"
              className="absolute left-2 sm:left-3 top-1/2 -translate-y-1/2 inline-flex h-11 w-11 sm:h-12 sm:w-12 items-center justify-center bg-white/90 text-ink border border-line hover:bg-ink hover:text-white hover:border-ink transition-colors"
            >
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                goNext();
              }}
              aria-label="Next product image"
              className="absolute right-2 sm:right-3 top-1/2 -translate-y-1/2 inline-flex h-11 w-11 sm:h-12 sm:w-12 items-center justify-center bg-white/90 text-ink border border-line hover:bg-ink hover:text-white hover:border-ink transition-colors"
            >
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </>
        )}

        {/* Caption Bar */}
        {(activeSlide.caption || activeSlide.category) && (
          <div className="absolute bottom-0 inset-x-0 px-4 py-3 bg-gradient-to-t from-black/75 via-black/35 to-transparent text-white flex items-end justify-between gap-4 pointer-events-none">
            <p className="text-xs sm:text-sm font-medium truncate">
              {activeSlide.caption || activeSlide.alt}
            </p>
            {activeSlide.category && (
              <span className="text-[10px] uppercase tracking-[0.16em] text-white/80 shrink-0">
                {activeSlide.category}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Dot Indicators */}
      {count > 1 && (
        <div className="flex items-center justify-center sm:justify-start">
          <div className="flex items-center gap-1.5" role="tablist" aria-label="Choose slide">
            {slides.map((slide, dotIdx) => (
              <button
                key={`dot-${dotIdx}`}
                type="button"
                role="tab"
                aria-selected={dotIdx === index}
                aria-label={`View slide ${dotIdx + 1}: ${slide.caption || slide.alt || productName}`}
                onClick={() => {
                  setIsPlaying(false);
                  goTo(dotIdx);
                }}
                className="flex h-8 items-center justify-center px-1"
              >
                <span
                  className={`block h-1 transition-all duration-300 ${
                    dotIdx === index ? 'w-7 bg-ink' : 'w-3 bg-line hover:bg-silver'
                  }`}
                />
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Lazy-Loaded Thumbnail Strip */}
      {showThumbnails && count > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-1">
          {slides.map((slide, thumbIdx) => {
            const isActive = thumbIdx === index;
            return (
              <button
                key={`thumb-${slide.url}-${thumbIdx}`}
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  goTo(thumbIdx);
                }}
                aria-label={`Select thumbnail ${thumbIdx + 1}: ${slide.caption || productName}`}
                aria-current={isActive ? 'true' : undefined}
                className={`relative h-12 w-16 sm:h-16 sm:w-24 shrink-0 overflow-hidden border transition-all ${
                  isActive
                    ? 'border-ink opacity-100 ring-1 ring-ink'
                    : 'border-line opacity-65 hover:opacity-100'
                }`}
              >
                <Image
                  src={slide.url}
                  alt={slide.alt || `Thumbnail ${thumbIdx + 1}`}
                  fill
                  loading="lazy"
                  decoding="async"
                  sizes="96px"
                  className="object-cover"
                />
              </button>
            );
          })}
        </div>
      )}

      {/* Fullscreen Lightbox */}
      {lightboxOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Full screen product image viewer"
          className="fixed inset-0 z-50 flex flex-col bg-black/95 text-white"
        >
          <div className="flex items-center justify-between px-4 sm:px-6 h-16 border-b border-white/15">
            <span className="text-xs uppercase tracking-[0.18em] text-silver tabular-nums">
              {String(index + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
            </span>
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              aria-label="Close fullscreen viewer"
              className="inline-flex h-12 w-12 items-center justify-center text-white hover:bg-white/10"
            >
              <X className="h-6 w-6" />
            </button>
          </div>

          <div className="relative flex-1 min-h-0 flex items-center justify-center p-4 sm:p-8">
            <div className="relative h-full w-full max-w-6xl">
              <Image
                src={activeSlide.url}
                alt={activeSlide.alt || activeSlide.caption || productName}
                fill
                sizes="100vw"
                className="object-contain"
                priority
              />
            </div>

            {count > 1 && (
              <>
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label="Previous image"
                  className="absolute left-2 sm:left-6 top-1/2 -translate-y-1/2 inline-flex h-12 w-12 items-center justify-center bg-black/65 border border-white/25 text-white hover:bg-white hover:text-ink transition-colors"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  aria-label="Next image"
                  className="absolute right-2 sm:right-6 top-1/2 -translate-y-1/2 inline-flex h-12 w-12 items-center justify-center bg-black/65 border border-white/25 text-white hover:bg-white hover:text-ink transition-colors"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </>
            )}
          </div>

          {(activeSlide.caption || activeSlide.alt) && (
            <div className="px-4 sm:px-6 py-4 border-t border-white/15 text-center">
              <p className="text-sm text-white/90">
                {activeSlide.caption || activeSlide.alt}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
