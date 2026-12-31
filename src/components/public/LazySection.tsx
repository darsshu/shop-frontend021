'use client';

import { useEffect, useRef, useState } from 'react';

export type RevealVariant = 'fade-up' | 'fade-left' | 'fade-right' | 'zoom-in' | 'fade';

interface LazySectionProps {
  children: React.ReactNode;
  className?: string;
  variant?: RevealVariant;
  delay?: number;
  duration?: number;
  /** When true, shows a lightweight skeleton placeholder until scrolled near viewport. */
  deferContent?: boolean;
  skeletonHeightClass?: string;
}

const HIDDEN_TRANSFORM: Record<RevealVariant, string> = {
  'fade-up': 'translate3d(0, 28px, 0)',
  'fade-left': 'translate3d(-24px, 0, 0)',
  'fade-right': 'translate3d(24px, 0, 0)',
  'zoom-in': 'scale(0.97)',
  fade: 'translate3d(0, 0, 0)',
};

/**
 * Scroll-triggered lazy reveal wrapper powered by IntersectionObserver.
 * Keeps full SSR markup intact by default for SEO, with optional `deferContent`
 * skeleton loading for heavy below-the-fold widgets.
 */
export function LazySection({
  children,
  className = '',
  variant = 'fade-up',
  delay = 0,
  duration = 700,
  deferContent = false,
  skeletonHeightClass = 'min-h-[220px]',
}: LazySectionProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      {
        rootMargin: deferContent ? '140px 0px' : '0px 0px -48px 0px',
        threshold: deferContent ? 0.01 : 0.08,
      }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [deferContent]);

  if (deferContent && !visible) {
    return (
      <div
        ref={ref}
        aria-busy="true"
        className={`w-full ${skeletonHeightClass} bg-surface border border-line/60 ${className}`}
        style={{ animation: 'sectionPulse 1.6s ease-in-out infinite' }}
      />
    );
  }

  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? 'translate3d(0, 0, 0) scale(1)' : HIDDEN_TRANSFORM[variant],
        transitionProperty: 'opacity, transform',
        transitionDuration: `${duration}ms`,
        transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
        transitionDelay: `${delay}ms`,
        willChange: visible ? 'auto' : 'opacity, transform',
      }}
    >
      {children}
    </div>
  );
}
