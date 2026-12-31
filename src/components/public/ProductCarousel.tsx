'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  Expand,
  Pause,
  Play,
  X,
} from 'lucide-react';
import type { GalleryItem } from '@/types';
import { ARCHITECTURAL_EASE } from './MotionPrimitives';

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
  const [direction, setDirection] = useState(1);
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
    (next: number, dir?: number) => {
      if (count <= 1) return;
      const resolved = ((next % count) + count) % count;
      setDirection(dir ?? (resolved >= index ? 1 : -1));
      setIndex(resolved);
    },
    [count, index]
  );

  const goPrev = useCallback(() => goTo(index - 1, -1), [goTo, index]);
  const goNext = useCallback(() => goTo(index + 1, 1), [goTo, index]);

  // Auto-advance (paused on hover, lightbox, reduced motion, or single slide)
  useEffect(() => {
    if (count <= 1 || !isPlaying || isHovered || lightboxOpen || reducedMotion) {
      return;
    }
    const timer = window.setInterval(() => {
      setDirection(1);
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
  const autoplayActive = count > 1 && isPlaying && !isHovered && !lightboxOpen && !reducedMotion;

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
      {/* Main Slide Frame — Matted Architectural Specimen Box */}
      <div className="frame-plate pb-2.5 pr-2.5 sm:pb-3 sm:pr-3">
        <div className="corner-brackets bg-white border border-line p-1.5 sm:p-2 shadow-[0_26px_64px_-32px_rgba(10,10,10,0.28)]">
          <div
            className={`group image-sheen relative ${aspectClass} w-full overflow-hidden bg-surface select-none`}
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
        <AnimatePresence initial={false} mode="popLayout" custom={direction}>
          <motion.div
            key={`${activeSlide.url}-${index}`}
            custom={direction}
            role="group"
            aria-roledescription="slide"
            aria-label={`${index + 1} of ${count}`}
            initial={
              reducedMotion
                ? false
                : { opacity: 0.25, x: direction > 0 ? '4%' : '-4%', scale: 1.03 }
            }
            animate={{ opacity: 1, x: '0%', scale: 1 }}
            exit={
              reducedMotion
                ? { opacity: 0 }
                : { opacity: 0, x: direction > 0 ? '-4%' : '4%', scale: 0.99 }
            }
            transition={{ duration: 0.58, ease: ARCHITECTURAL_EASE }}
            className="absolute inset-0 h-full w-full"
          >
            <Image
              src={activeSlide.url}
              alt={activeSlide.alt || activeSlide.caption || `${productName} view ${index + 1}`}
              fill
              priority={priorityFirst && index === 0}
              loading={priorityFirst && index === 0 ? 'eager' : 'lazy'}
              decoding={priorityFirst && index === 0 ? 'sync' : 'async'}
              sizes="(max-width: 1024px) 100vw, 58vw"
              className={`object-cover ${autoplayActive ? 'animate-ken-burns' : ''}`}
            />
          </motion.div>
        </AnimatePresence>

        {/* Subtle editorial frame vignette */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-black/5"
        />

        {/* Top-left Counter & Top-right Zoom/Play Controls */}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 pointer-events-none z-10">
          <span className="inline-flex items-center gap-2 px-2.5 py-1 bg-black/75 text-white text-[11px] font-medium uppercase tracking-[0.16em] tabular-nums backdrop-blur-md border border-white/10">
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                autoplayActive ? 'bg-white animate-pulse' : 'bg-white/40'
              }`}
              aria-hidden="true"
            />
            {String(index + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
          </span>

          <div className="flex items-center gap-1.5 pointer-events-auto">
            {count > 1 && !reducedMotion && (
              <button
                type="button"
                onClick={() => setIsPlaying((p) => !p)}
                aria-label={isPlaying ? 'Pause carousel autoplay' : 'Play carousel autoplay'}
                className="inline-flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center bg-black/65 text-white border border-white/20 hover:bg-white hover:text-ink transition-all duration-200 backdrop-blur-md"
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
              className="inline-flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center bg-black/65 text-white border border-white/20 hover:bg-white hover:text-ink transition-all duration-200 backdrop-blur-md"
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
              className="absolute left-2 sm:left-3 top-1/2 -translate-y-1/2 z-10 inline-flex h-11 w-11 sm:h-12 sm:w-12 items-center justify-center bg-white/90 text-ink border border-line hover:bg-ink hover:text-white hover:border-ink transition-all duration-200 sm:opacity-0 sm:group-hover:opacity-100 focus-visible:opacity-100 backdrop-blur-sm"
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
              className="absolute right-2 sm:right-3 top-1/2 -translate-y-1/2 z-10 inline-flex h-11 w-11 sm:h-12 sm:w-12 items-center justify-center bg-white/90 text-ink border border-line hover:bg-ink hover:text-white hover:border-ink transition-all duration-200 sm:opacity-0 sm:group-hover:opacity-100 focus-visible:opacity-100 backdrop-blur-sm"
            >
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </>
        )}

        {/* Caption Bar */}
        {(activeSlide.caption || activeSlide.category) && (
          <div className="absolute bottom-0 inset-x-0 z-10 px-4 pt-10 pb-4 bg-gradient-to-t from-black/85 via-black/40 to-transparent text-white flex items-end justify-between gap-4 pointer-events-none">
            <AnimatePresence mode="wait">
              <motion.p
                key={`cap-${index}`}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.3, ease: ARCHITECTURAL_EASE }}
                className="text-xs sm:text-sm font-medium truncate tracking-[0.01em]"
              >
                {activeSlide.caption || activeSlide.alt}
              </motion.p>
            </AnimatePresence>
            {activeSlide.category && (
              <span className="px-2 py-0.5 bg-white/15 backdrop-blur-md border border-white/20 text-[10px] uppercase tracking-[0.18em] text-white/95 shrink-0">
                {activeSlide.category}
              </span>
            )}
          </div>
        )}

        {/* Autoplay Progress Line */}
        {count > 1 && !reducedMotion && (
          <div
            aria-hidden="true"
            className="absolute bottom-0 inset-x-0 z-20 h-[2px] bg-white/20"
          >
            {autoplayActive && (
              <motion.div
                key={`progress-${index}`}
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: autoPlayMs / 1000, ease: 'linear' }}
                style={{ transformOrigin: 'left center' }}
                className="h-full w-full bg-white"
              />
            )}
          </div>
        )}
          </div>
        </div>
      </div>

      {/* Dot Indicators */}
      {count > 1 && (
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-1" role="tablist" aria-label="Choose slide">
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
                  className={`block h-[3px] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    dotIdx === index ? 'w-8 bg-ink' : 'w-3 bg-line hover:bg-silver'
                  }`}
                />
              </button>
            ))}
          </div>

          <span className="hidden sm:inline text-[11px] uppercase tracking-[0.18em] text-silver tabular-nums">
            {isPlaying && !isHovered ? 'Auto' : 'Paused'}
          </span>
        </div>
      )}

      {/* Lazy-Loaded Matted Thumbnail Strip */}
      {showThumbnails && count > 1 && (
        <div className="flex gap-2.5 overflow-x-auto pb-1.5 pt-0.5">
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
                className={`group/thumb relative h-14 w-20 sm:h-[68px] sm:w-28 shrink-0 bg-white p-1 transition-all duration-300 ${
                  isActive
                    ? 'opacity-100 -translate-y-0.5 shadow-[0_10px_20px_-10px_rgba(10,10,10,0.3)]'
                    : 'opacity-60 hover:opacity-100 hover:-translate-y-0.5'
                }`}
              >
                <div className="relative h-full w-full overflow-hidden bg-surface">
                  <Image
                    src={slide.url}
                    alt={slide.alt || `Thumbnail ${thumbIdx + 1}`}
                    fill
                    loading="lazy"
                    decoding="async"
                    sizes="112px"
                    className="object-cover transition-transform duration-500 group-hover/thumb:scale-105"
                  />
                  <span
                    aria-hidden="true"
                    className={`absolute bottom-1 left-1 px-1 py-0.5 text-[9px] font-medium tabular-nums leading-none ${
                      isActive
                        ? 'bg-ink text-white'
                        : 'bg-black/60 text-white/90'
                    }`}
                  >
                    {String(thumbIdx + 1).padStart(2, '0')}
                  </span>
                </div>
                {isActive ? (
                  <motion.span
                    layoutId={`thumb-ring-${productName}`}
                    transition={{ duration: 0.35, ease: ARCHITECTURAL_EASE }}
                    className="pointer-events-none absolute inset-0 border-2 border-ink"
                    aria-hidden="true"
                  />
                ) : (
                  <span
                    className="pointer-events-none absolute inset-0 border border-line"
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* Fullscreen Lightbox */}
      <AnimatePresence>
        {lightboxOpen && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Full screen product image viewer"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.28, ease: ARCHITECTURAL_EASE }}
            className="fixed inset-0 z-50 flex flex-col bg-black/95 backdrop-blur-md text-white"
          >
            <div className="flex items-center justify-between px-4 sm:px-6 h-16 border-b border-white/15">
              <span className="text-xs uppercase tracking-[0.18em] text-silver tabular-nums">
                {String(index + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
              </span>
              <button
                type="button"
                onClick={() => setLightboxOpen(false)}
                aria-label="Close fullscreen viewer"
                className="inline-flex h-12 w-12 items-center justify-center text-white hover:bg-white/10 transition-colors"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            <div className="relative flex-1 min-h-0 flex items-center justify-center p-4 sm:p-8">
              <AnimatePresence mode="wait" custom={direction}>
                <motion.div
                  key={`lb-${index}`}
                  initial={{ opacity: 0, scale: 0.96, x: direction > 0 ? 24 : -24 }}
                  animate={{ opacity: 1, scale: 1, x: 0 }}
                  exit={{ opacity: 0, scale: 0.97, x: direction > 0 ? -24 : 24 }}
                  transition={{ duration: 0.34, ease: ARCHITECTURAL_EASE }}
                  className="relative h-full w-full max-w-6xl"
                >
                  <Image
                    src={activeSlide.url}
                    alt={activeSlide.alt || activeSlide.caption || productName}
                    fill
                    sizes="100vw"
                    className="object-contain"
                    priority
                  />
                </motion.div>
              </AnimatePresence>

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
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
