'use client';

import { useRef } from 'react';
import {
  motion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';

/** Shared architectural easing curve (crisp start, silky settle) */
export const ARCHITECTURAL_EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Razor-thin scroll progress rail pinned along the bottom edge of the header.
 */
export function ScrollProgressRail({ className = '' }: { className?: string }) {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX, transformOrigin: '0% 50%' }}
      className={`h-[2px] w-full bg-ink pointer-events-none ${className}`}
    />
  );
}

/**
 * Editorial masked text/content reveal — slides smoothly out from behind a clip boundary.
 */
interface MaskRevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  duration?: number;
  /** When true, animates immediately on mount instead of waiting for viewport entry. */
  immediate?: boolean;
}

export function MaskReveal({
  children,
  className = '',
  delay = 0,
  duration = 0.72,
  immediate = false,
}: MaskRevealProps) {
  return (
    <div className={`overflow-hidden ${className}`}>
      <motion.div
        initial={{ y: '105%', opacity: 0.001 }}
        {...(immediate
          ? { animate: { y: '0%', opacity: 1 } }
          : { whileInView: { y: '0%', opacity: 1 }, viewport: { once: true, amount: 0.25 } })}
        transition={{
          duration,
          delay,
          ease: ARCHITECTURAL_EASE,
        }}
      >
        {children}
      </motion.div>
    </div>
  );
}

/**
 * Hairline horizontal architectural divider that draws itself from left to right on scroll.
 */
export function RevealLine({
  className = 'bg-ink',
  delay = 0,
  widthClass = 'w-10',
  immediate = false,
}: {
  className?: string;
  delay?: number;
  widthClass?: string;
  immediate?: boolean;
}) {
  return (
    <motion.span
      aria-hidden="true"
      initial={{ scaleX: 0 }}
      {...(immediate
        ? { animate: { scaleX: 1 } }
        : { whileInView: { scaleX: 1 }, viewport: { once: true, amount: 0.5 } })}
      transition={{ duration: 0.65, delay, ease: ARCHITECTURAL_EASE }}
      style={{ transformOrigin: 'left center' }}
      className={`inline-block h-px ${widthClass} ${className}`}
    />
  );
}

/**
 * Subtle scroll-linked parallax image wrapper for architectural framing.
 */
interface ParallaxFrameProps {
  children: React.ReactNode;
  className?: string;
  offset?: number;
}

export function ParallaxFrame({
  children,
  className = '',
  offset = 26,
}: ParallaxFrameProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  });

  const y = useTransform(scrollYProgress, [0, 1], [-offset, offset]);
  const smoothY = useSpring(y, { stiffness: 140, damping: 28, mass: 0.35 });

  return (
    <div ref={containerRef} className={`relative overflow-hidden ${className}`}>
      <motion.div
        style={{ y: smoothY, scale: 1.09 }}
        className="relative h-full w-full will-change-transform"
      >
        {children}
      </motion.div>
    </div>
  );
}

/**
 * Subtle scroll-triggered editorial fade/slide wrapper using Framer Motion.
 */
interface MotionRevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  duration?: number;
  y?: number;
  x?: number;
  scale?: number;
  immediate?: boolean;
}

export function MotionReveal({
  children,
  className = '',
  delay = 0,
  duration = 0.68,
  y = 22,
  x = 0,
  scale = 1,
  immediate = false,
}: MotionRevealProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y, x, scale }}
      {...(immediate
        ? { animate: { opacity: 1, y: 0, x: 0, scale: 1 } }
        : {
            whileInView: { opacity: 1, y: 0, x: 0, scale: 1 },
            viewport: { once: true, amount: 0.14 },
          })}
      transition={{ duration, delay, ease: ARCHITECTURAL_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Full-bleed monochrome architectural marquee strip.
 * Duplicates items seamlessly and pauses on hover.
 */
interface EditorialMarqueeProps {
  items: string[];
  inverted?: boolean;
  className?: string;
}

export function EditorialMarquee({
  items,
  inverted = true,
  className = '',
}: EditorialMarqueeProps) {
  const cleaned = items.map((s) => s.trim()).filter(Boolean);
  if (cleaned.length === 0) return null;

  // Ensure enough repetition so wide screens never show a gap
  const repeated = [...cleaned, ...cleaned, ...cleaned];

  return (
    <div
      aria-hidden="true"
      className={`marquee-wrapper w-full overflow-hidden border-b select-none ${
        inverted
          ? 'bg-ink text-white border-line-dark'
          : 'bg-surface text-ink border-line'
      } ${className}`}
    >
      <div className="marquee-track py-3.5 sm:py-4">
        {[0, 1].map((copyIdx) => (
          <div
            key={copyIdx}
            className="flex shrink-0 items-center gap-8 sm:gap-12 pr-8 sm:pr-12"
          >
            {repeated.map((label, idx) => (
              <span
                key={`${copyIdx}-${idx}-${label}`}
                className="inline-flex items-center gap-8 sm:gap-12 text-[11px] sm:text-xs font-medium uppercase tracking-[0.24em] whitespace-nowrap"
              >
                <span className={inverted ? 'text-white/90' : 'text-ink/90'}>
                  {label}
                </span>
                <span
                  className={`h-1 w-1 rotate-45 ${
                    inverted ? 'bg-silver' : 'bg-ink/40'
                  }`}
                />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Architectural hero media entrance frame with crisp clip reveal.
 */
export function HeroMediaReveal({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.985, y: 12 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.85, delay: 0.12, ease: ARCHITECTURAL_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Interactive section index pill with hairline reveal.
 */
export function EditorialEyebrow({
  number,
  label,
  inverted = false,
  className = '',
}: {
  number?: string;
  label: string;
  inverted?: boolean;
  className?: string;
}) {
  return (
    <div
      className={`inline-flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.22em] ${
        inverted ? 'text-silver' : 'text-muted'
      } ${className}`}
    >
      <RevealLine
        widthClass="w-7"
        className={inverted ? 'bg-white/60' : 'bg-ink'}
      />
      <span>
        {number ? `${number} / ` : ''}
        {label}
      </span>
    </div>
  );
}

/**
 * Gallery-grade architectural specimen frame wrapping photography with
 * offset backing plate, double hairline mat, corner registration brackets,
 * hover light sheen, and optional bottom metadata bar.
 */
interface SpecimenFrameProps {
  children: React.ReactNode;
  className?: string;
  aspectClass?: string;
  label?: string;
  indexLabel?: string;
  inverted?: boolean;
  withPlate?: boolean;
  parallaxOffset?: number;
}

export function SpecimenFrame({
  children,
  className = '',
  aspectClass = 'aspect-[16/10] sm:aspect-[4/3]',
  label,
  indexLabel,
  inverted = false,
  withPlate = true,
  parallaxOffset = 20,
}: SpecimenFrameProps) {
  return (
    <div
      className={`group ${withPlate && !inverted ? 'frame-plate pb-2.5 pr-2.5 sm:pb-3 sm:pr-3' : ''} ${className}`}
    >
      <div
        className={`corner-brackets ${inverted ? 'corner-brackets-light bg-graphite border-line-dark' : 'bg-white border-line'} border p-1.5 sm:p-2 shadow-[0_24px_56px_-30px_rgba(10,10,10,0.28)]`}
      >
        <div className={`image-sheen relative w-full overflow-hidden ${inverted ? 'bg-charcoal' : 'bg-surface'}`}>
          <ParallaxFrame offset={parallaxOffset} className={aspectClass}>
            {children}
          </ParallaxFrame>

          {/* Subtle top-left registration index badge */}
          {indexLabel && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-3 left-3 z-20 inline-flex items-center gap-1.5 px-2.5 py-1 bg-black/72 backdrop-blur-md border border-white/15 text-[10px] font-medium uppercase tracking-[0.2em] text-white/95 tabular-nums"
            >
              <span className="h-1 w-1 rounded-full bg-white/80" />
              {indexLabel}
            </span>
          )}

          {/* Optional bottom frosted caption bar */}
          {label && (
            <div className="pointer-events-none absolute bottom-0 inset-x-0 z-20 px-3.5 pt-8 pb-3 bg-gradient-to-t from-black/80 via-black/35 to-transparent flex items-center justify-between gap-3">
              <span className="text-[11px] sm:text-xs font-medium tracking-[0.06em] text-white/95 truncate">
                {label}
              </span>
              <span className="h-px w-6 bg-white/50 shrink-0 transition-all duration-300 group-hover:w-10 group-hover:bg-white" />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/**
 * Stagger container & item pair for cards/specs.
 */
export function StaggerContainer({
  children,
  className = '',
  stagger = 0.075,
}: {
  children: React.ReactNode;
  className?: string;
  stagger?: number;
}) {
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.1 }}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: stagger,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 20 },
        visible: {
          opacity: 1,
          y: 0,
          transition: { duration: 0.62, ease: ARCHITECTURAL_EASE },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
