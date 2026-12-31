'use client';

import { useState, useEffect, useCallback } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  MessageCircle,
  Pause,
  Play,
} from 'lucide-react';
import { CATALOG_META, RELEXBOND_PRODUCTS } from '@/lib/relexbond-catalog';
import { ProductPackVisual } from './ProductPackVisual';
import { ARCHITECTURAL_EASE } from './MotionPrimitives';

interface HeroShowcaseCarouselProps {
  companyName: string;
  whatsappUrl?: string | null;
}

const FEATURED_PRODUCTS = RELEXBOND_PRODUCTS.filter((p) => p.showInHero);

export function HeroShowcaseCarousel({
  companyName,
  whatsappUrl,
}: HeroShowcaseCarouselProps) {
  const slides = [
    {
      id: 'range',
      label: 'Our range',
      eyebrow: companyName || 'Tile Adhesive · Epoxy Grout · Waterproofing',
      headline: 'Strong bonding.',
      headlineAccent: 'Durable finishes.',
      description:
        'High-quality Tile Adhesives, Epoxy Grouts, and Waterproofing Chemicals for modern construction and tiling applications.',
      ctaLabel: 'Explore products',
      ctaHref: '#products',
      scene: CATALOG_META.bannerImage,
      accentColor: '#0a0a0a',
      accentTint: '#f4f4f5',
      isRange: true as const,
      product: null,
    },
    ...FEATURED_PRODUCTS.map((p) => ({
      id: p.slug,
      label: p.name,
      eyebrow: p.categoryLabel,
      headline: p.name,
      headlineAccent: p.grade,
      description: p.shortDescription,
      ctaLabel: 'View product',
      ctaHref: `/products/${p.slug}`,
      scene: p.heroScene,
      accentColor: p.accentColor,
      accentTint: p.accentTint,
      isRange: false as const,
      product: p,
    })),
  ];

  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isHovered, setIsHovered] = useState(false);

  const count = slides.length;
  const activeSlide = slides[index];

  const goTo = useCallback(
    (next: number) => {
      const resolved = ((next % count) + count) % count;
      setDirection(resolved >= index ? 1 : -1);
      setIndex(resolved);
    },
    [count, index]
  );

  useEffect(() => {
    if (!isPlaying || isHovered) return;
    const id = window.setInterval(() => {
      setDirection(1);
      setIndex((prev) => (prev + 1) % count);
    }, 6200);
    return () => window.clearInterval(id);
  }, [isPlaying, isHovered, count]);

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Featured products"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="relative bg-white border-b border-line overflow-hidden"
    >
      {/* Subtle architectural background grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-grid-subtle mask-radial-fade"
      />

      {/* Per-slide ambient corner tint */}
      <motion.div
        aria-hidden="true"
        animate={{ backgroundColor: activeSlide.accentTint }}
        transition={{ duration: 0.65, ease: ARCHITECTURAL_EASE }}
        className="pointer-events-none absolute right-0 top-0 bottom-0 w-full lg:w-[46%] opacity-70"
      />

      <div className="relative container-page pt-7 pb-6 sm:pt-12 sm:pb-10 lg:pt-14 lg:pb-12">
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={activeSlide.id}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.48, ease: ARCHITECTURAL_EASE }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center min-h-[430px] sm:min-h-[470px] lg:min-h-[500px]"
          >
            {/* Copy Column */}
            <div className="lg:col-span-5 space-y-5 sm:space-y-6 order-2 lg:order-1">
              <div className="inline-flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.22em] text-muted">
                <span
                  className="inline-block h-[2px] w-8"
                  style={{ backgroundColor: activeSlide.accentColor }}
                  aria-hidden="true"
                />
                <span>{activeSlide.eyebrow}</span>
              </div>

              <h1 className="text-hero font-semibold text-ink leading-[1.02]">
                <span className="block">{activeSlide.headline}</span>
                <span
                  className="block font-normal italic"
                  style={{
                    color: activeSlide.isRange ? '#52525b' : activeSlide.accentColor,
                  }}
                >
                  {activeSlide.headlineAccent}
                </span>
              </h1>

              <p className="text-lead text-muted max-w-xl">
                {activeSlide.description}
              </p>

              {activeSlide.product && (
                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  <span
                    className="px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em]"
                    style={{
                      backgroundColor: activeSlide.product.accentColor,
                      color: activeSlide.product.accentText,
                    }}
                  >
                    {activeSlide.product.grade}
                  </span>
                  <span className="px-3 py-1 bg-white border border-line text-[11px] font-medium uppercase tracking-[0.14em] text-ink">
                    Pack: {activeSlide.product.packSize}
                  </span>
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <Link
                  href={activeSlide.ctaHref}
                  className="btn-sweep-dark group inline-flex items-center justify-center gap-2 min-h-[52px] px-7 bg-ink text-white text-xs font-medium uppercase tracking-[0.16em]"
                >
                  <span>{activeSlide.ctaLabel}</span>
                  <ArrowRight
                    className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </Link>

                {whatsappUrl && !activeSlide.product ? (
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-sweep-light inline-flex items-center justify-center gap-2 min-h-[52px] px-7 border border-ink bg-white text-ink text-xs font-medium uppercase tracking-[0.16em]"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    <span>WhatsApp Quote</span>
                  </a>
                ) : (
                  <Link
                    href={
                      activeSlide.product
                        ? `/products/${activeSlide.product.slug}#inquiry-form`
                        : '/contact#inquiry-form'
                    }
                    className="btn-sweep-light inline-flex items-center justify-center gap-2 min-h-[52px] px-7 border border-ink bg-white text-ink text-xs font-medium uppercase tracking-[0.16em]"
                  >
                    <span>Request a Quote</span>
                  </Link>
                )}
              </div>
            </div>

            {/* Visual Showcase Column */}
            <div className="lg:col-span-7 order-1 lg:order-2">
              <div className="frame-plate pb-2.5 pr-2.5 sm:pb-3 sm:pr-3">
                <div className="corner-brackets relative bg-white border border-line p-1.5 sm:p-2 shadow-[0_28px_64px_-32px_rgba(10,10,10,0.28)]">
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-surface flex items-center justify-center">
                    {/* Background application photograph */}
                    <Image
                      src={activeSlide.scene}
                      alt={activeSlide.headline}
                      fill
                      priority={index === 0}
                      sizes="(max-width: 1024px) 100vw, 58vw"
                      className="object-cover"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0"
                      style={{
                        background: activeSlide.isRange
                          ? 'linear-gradient(135deg, rgba(255,255,255,0.82) 0%, rgba(244,244,245,0.58) 55%, rgba(255,255,255,0.45) 100%)'
                          : `linear-gradient(135deg, rgba(255,255,255,0.8) 0%, ${activeSlide.accentTint}aa 55%, rgba(255,255,255,0.35) 100%)`,
                      }}
                    />

                    {/* Slide counter badge */}
                    <span className="absolute top-3 left-3 z-20 inline-flex items-center gap-2 px-2.5 py-1 bg-black/75 text-white text-[10px] font-medium uppercase tracking-[0.18em] tabular-nums backdrop-blur-md">
                      <span
                        className="h-1.5 w-1.5 rounded-full"
                        style={{
                          backgroundColor: activeSlide.isRange
                            ? '#ffffff'
                            : activeSlide.accentColor,
                        }}
                      />
                      {String(index + 1).padStart(2, '0')} /{' '}
                      {String(count).padStart(2, '0')}
                    </span>

                    {activeSlide.isRange ? (
                      /* Fanned Range Lineup using REAL product pack photos */
                      <div className="relative z-10 flex items-end justify-center gap-1 sm:gap-2 px-3 pt-4">
                        {RELEXBOND_PRODUCTS.slice(0, 5).map((p, i) => (
                          <motion.div
                            key={p.slug}
                            initial={{ opacity: 0, y: 26 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{
                              duration: 0.55,
                              delay: 0.06 * i,
                              ease: ARCHITECTURAL_EASE,
                            }}
                            className={`${
                              i === 0 || i === 4
                                ? 'hidden sm:block scale-90 -mb-1'
                                : i === 2
                                  ? 'scale-105 z-10'
                                  : 'scale-95'
                            } transition-transform duration-300 hover:-translate-y-2`}
                          >
                            <ProductPackVisual product={p} size="sm" priority={index === 0} />
                          </motion.div>
                        ))}
                      </div>
                    ) : (
                      activeSlide.product && (
                        <motion.div
                          initial={{ opacity: 0, scale: 0.9, y: 18 }}
                          animate={{ opacity: 1, scale: 1, y: 0 }}
                          transition={{ duration: 0.55, ease: ARCHITECTURAL_EASE }}
                          className="relative z-10 scale-[0.82] sm:scale-100"
                        >
                          <ProductPackVisual product={activeSlide.product} size="lg" />
                        </motion.div>
                      )
                    )}

                    {/* Progress bar */}
                    {isPlaying && !isHovered && (
                      <div
                        aria-hidden="true"
                        className="absolute bottom-0 inset-x-0 z-20 h-[3px] bg-black/10"
                      >
                        <motion.div
                          key={`hero-prog-${index}`}
                          initial={{ scaleX: 0 }}
                          animate={{ scaleX: 1 }}
                          transition={{ duration: 6.2, ease: 'linear' }}
                          style={{
                            transformOrigin: 'left center',
                            backgroundColor: activeSlide.accentColor,
                          }}
                          className="h-full w-full"
                        />
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Bottom Carousel Controls & Product Tabs */}
        <div className="mt-6 pt-4 border-t border-line/80 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 max-w-full">
            {slides.map((s, sIdx) => {
              const active = sIdx === index;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    goTo(sIdx);
                  }}
                  className={`relative px-3 min-h-[38px] text-[10px] sm:text-[11px] font-medium uppercase tracking-[0.14em] whitespace-nowrap transition-colors ${
                    active ? 'text-ink font-semibold' : 'text-muted hover:text-ink'
                  }`}
                >
                  <span className="inline-flex items-center gap-1.5">
                    {!s.isRange && (
                      <span
                        className="h-1.5 w-1.5 rounded-full"
                        style={{ backgroundColor: s.accentColor }}
                        aria-hidden="true"
                      />
                    )}
                    {s.label}
                  </span>
                  {active && (
                    <motion.span
                      layoutId="hero-slide-tab"
                      transition={{ duration: 0.35, ease: ARCHITECTURAL_EASE }}
                      className="absolute bottom-0 left-0 right-0 h-[2px]"
                      style={{ backgroundColor: s.accentColor }}
                    />
                  )}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                goTo(index - 1);
              }}
              aria-label="Previous slide"
              className="inline-flex h-10 w-10 items-center justify-center border border-line bg-white text-ink hover:bg-ink hover:text-white hover:border-ink transition-colors"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                goTo(index + 1);
              }}
              aria-label="Next slide"
              className="inline-flex h-10 w-10 items-center justify-center border border-line bg-white text-ink hover:bg-ink hover:text-white hover:border-ink transition-colors"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setIsPlaying((p) => !p)}
              aria-label={isPlaying ? 'Pause showcase' : 'Play showcase'}
              className="inline-flex h-10 w-10 items-center justify-center border border-line bg-white text-ink hover:bg-ink hover:text-white hover:border-ink transition-colors"
            >
              {isPlaying ? (
                <Pause className="h-3.5 w-3.5" />
              ) : (
                <Play className="h-3.5 w-3.5" />
              )}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
