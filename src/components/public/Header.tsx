'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X, ArrowUpRight } from 'lucide-react';
import type { SiteSettingsData } from '@/types';
import { BrandMark } from './BrandMark';
import { ARCHITECTURAL_EASE, ScrollProgressRail } from './MotionPrimitives';
import { getDisplayPhone } from '@/lib/utils';

interface HeaderProps {
  settings: SiteSettingsData;
}

const NAV_LINKS = [
  { label: 'Home', href: '/' },
  { label: 'About', href: '/about' },
  { label: 'Product', href: '/product' },
  { label: 'Applications', href: '/#applications' },
  { label: 'Contact', href: '/contact' },
];

export function Header({ settings }: HeaderProps) {
  const pathname = usePathname();
  const displayPhone = getDisplayPhone(settings.phone, settings.whatsappNumber);
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const original = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = original;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [menuOpen]);

  return (
    <header
      className={`sticky top-0 z-40 w-full transition-all duration-300 ${
        scrolled
          ? 'bg-white/90 backdrop-blur-lg border-b border-line shadow-[0_4px_24px_-12px_rgba(10,10,10,0.08)]'
          : 'bg-white border-b border-line/70'
      }`}
    >
      <div className="container-page flex h-16 lg:h-[72px] items-center justify-between gap-4">
        <BrandMark settings={settings} />

        {/* Desktop Navigation */}
        <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-7">
          {NAV_LINKS.map((item) => {
            const isActive =
              item.href === '/'
                ? pathname === '/'
                : item.href.startsWith('/#')
                  ? false
                  : pathname.startsWith(item.href);

            return (
              <Link
                key={item.label}
                href={item.href}
                className={`group relative text-[13px] font-medium uppercase tracking-[0.12em] transition-colors min-h-[44px] inline-flex items-center ${
                  isActive ? 'text-ink' : 'text-muted hover:text-ink'
                }`}
              >
                <span className="relative z-10">{item.label}</span>
                {isActive ? (
                  <motion.span
                    layoutId="header-active-indicator"
                    transition={{ duration: 0.4, ease: ARCHITECTURAL_EASE }}
                    className="absolute bottom-2 left-0 right-0 h-[1.5px] bg-ink"
                    aria-hidden="true"
                  />
                ) : (
                  <span
                    className="absolute bottom-2 left-0 right-0 h-px bg-ink/50 scale-x-0 origin-left transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100"
                    aria-hidden="true"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/contact#inquiry-form"
            className="btn-sweep-dark group hidden sm:inline-flex items-center justify-center gap-1.5 min-h-[44px] px-5 bg-ink text-white text-xs font-medium uppercase tracking-[0.14em] whitespace-nowrap"
          >
            <span>Get Inquiry</span>
            <ArrowUpRight
              className="h-3.5 w-3.5 transition-transform duration-300 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              aria-hidden="true"
            />
          </Link>

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center justify-center h-12 w-12 text-ink hover:bg-surface transition-colors"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation-drawer"
          >
            <AnimatePresence mode="wait" initial={false}>
              {menuOpen ? (
                <motion.span
                  key="close"
                  initial={{ rotate: -90, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  exit={{ rotate: 90, opacity: 0 }}
                  transition={{ duration: 0.2, ease: ARCHITECTURAL_EASE }}
                  className="inline-flex"
                >
                  <X className="h-5 w-5" />
                </motion.span>
              ) : (
                <motion.span
                  key="menu"
                  initial={{ rotate: 90, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  exit={{ rotate: -90, opacity: 0 }}
                  transition={{ duration: 0.2, ease: ARCHITECTURAL_EASE }}
                  className="inline-flex"
                >
                  <Menu className="h-5 w-5" />
                </motion.span>
              )}
            </AnimatePresence>
          </button>
        </div>
      </div>

      {/* Scroll progress indicator */}
      <ScrollProgressRail className="absolute bottom-0 left-0 right-0" />

      {/* Mobile Drawer */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="mobile-navigation-drawer"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.32, ease: ARCHITECTURAL_EASE }}
            className="lg:hidden fixed inset-x-0 top-16 bottom-0 z-50 bg-white border-t border-line overflow-y-auto"
          >
            <nav
              aria-label="Mobile navigation"
              className="container-page flex flex-col py-6"
            >
              {NAV_LINKS.map((item, idx) => {
                const isActive =
                  item.href === '/'
                    ? pathname === '/'
                    : item.href.startsWith('/#')
                      ? false
                      : pathname.startsWith(item.href);

                return (
                  <motion.div
                    key={item.label}
                    initial={{ opacity: 0, x: -16 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{
                      duration: 0.35,
                      delay: 0.04 * idx,
                      ease: ARCHITECTURAL_EASE,
                    }}
                  >
                    <Link
                      href={item.href}
                      onClick={() => setMenuOpen(false)}
                      className={`flex items-center justify-between min-h-[58px] border-b border-line font-display text-xl tracking-tight transition-colors ${
                        isActive ? 'text-ink font-medium' : 'text-muted hover:text-ink'
                      }`}
                    >
                      <span className="inline-flex items-center gap-3">
                        <span className="text-[10px] font-sans tracking-[0.18em] text-silver tabular-nums">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        {item.label}
                      </span>
                      <ArrowUpRight className="h-4 w-4 text-silver" aria-hidden="true" />
                    </Link>
                  </motion.div>
                );
              })}

              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.24, ease: ARCHITECTURAL_EASE }}
                className="pt-8 space-y-3"
              >
                <Link
                  href="/contact#inquiry-form"
                  onClick={() => setMenuOpen(false)}
                  className="btn-sweep-dark flex w-full items-center justify-center gap-2 min-h-[52px] bg-ink text-white text-sm font-medium uppercase tracking-[0.14em]"
                >
                  Get Inquiry
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                {displayPhone && (
                  <a
                    href={`tel:${displayPhone.replace(/\s+/g, '')}`}
                    className="btn-sweep-light flex w-full items-center justify-center min-h-[48px] border border-ink text-ink text-sm font-medium"
                  >
                    Call {displayPhone}
                  </a>
                )}
              </motion.div>

              {settings.email && (
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.4, delay: 0.3 }}
                  className="mt-8 text-xs uppercase tracking-[0.14em] text-muted"
                >
                  {settings.email}
                </motion.p>
              )}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
