'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X, ArrowUpRight, ChevronDown } from 'lucide-react';
import type { SiteSettingsData } from '@/types';
import { CATALOG_META, PRODUCT_CATEGORIES } from '@/lib/relexbond-catalog';
import { BrandMark } from './BrandMark';
import { ARCHITECTURAL_EASE, ScrollProgressRail } from './MotionPrimitives';
import { formatFullAddress, getDisplayPhone } from '@/lib/utils';

interface HeaderProps {
  settings: SiteSettingsData;
}

const NAV_LINKS = [
  { label: 'Home', href: '/' },
  { label: 'Products', href: '/products', hasDropdown: true },
  { label: 'About Us', href: '/about' },
  { label: 'Certificates', href: '/#certificates' },
  { label: 'Applications', href: '/#applications' },
  { label: 'Contact', href: '/contact' },
];

export function Header({ settings }: HeaderProps) {
  const pathname = usePathname();
  const displayPhone = getDisplayPhone(settings.phone, settings.whatsappNumber);
  const fullAddress = formatFullAddress(settings.address, settings.city, settings.country);
  const topbarRight =
    [settings.city, settings.country].filter(Boolean).join(', ') || displayPhone;

  const [menuOpen, setMenuOpen] = useState(false);
  const [productsOpen, setProductsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
    setProductsOpen(false);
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
          ? 'bg-white/92 backdrop-blur-lg border-b border-line shadow-[0_4px_24px_-12px_rgba(10,10,10,0.08)]'
          : 'bg-white border-b border-line/70'
      }`}
    >
      {/* Slim Topbar */}
      <div className="bg-ink text-white text-[10px] sm:text-[11px] uppercase tracking-[0.18em]">
        <div className="container-page h-8 flex items-center justify-between gap-4">
          <span className="truncate">{CATALOG_META.tagline}</span>
          {topbarRight && (
            <span className="shrink-0 text-silver">{topbarRight}</span>
          )}
        </div>
      </div>

      <div className="container-page flex h-16 lg:h-[72px] items-center justify-between gap-4">
        <BrandMark settings={settings} />

        {/* Desktop Navigation */}
        <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-6">
          {NAV_LINKS.map((item) => {
            const isActive =
              item.href === '/'
                ? pathname === '/'
                : item.href.startsWith('/#')
                  ? false
                  : pathname.startsWith(item.href) ||
                    (item.href === '/products' && pathname.startsWith('/product'));

            if (item.hasDropdown) {
              return (
                <div
                  key={item.label}
                  className="relative"
                  onMouseEnter={() => setProductsOpen(true)}
                  onMouseLeave={() => setProductsOpen(false)}
                >
                  <Link
                    href={item.href}
                    className={`group relative text-[13px] font-medium uppercase tracking-[0.12em] transition-colors min-h-[44px] inline-flex items-center gap-1 ${
                      isActive ? 'text-ink' : 'text-muted hover:text-ink'
                    }`}
                  >
                    <span>{item.label}</span>
                    <ChevronDown
                      className={`h-3.5 w-3.5 transition-transform duration-200 ${
                        productsOpen ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                    {isActive && (
                      <motion.span
                        layoutId="header-active-indicator"
                        transition={{ duration: 0.4, ease: ARCHITECTURAL_EASE }}
                        className="absolute bottom-2 left-0 right-0 h-[1.5px] bg-ink"
                        aria-hidden="true"
                      />
                    )}
                  </Link>

                  <AnimatePresence>
                    {productsOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 6 }}
                        transition={{ duration: 0.22, ease: ARCHITECTURAL_EASE }}
                        className="absolute left-0 top-full pt-2 w-80 z-50"
                      >
                        <div className="corner-brackets bg-white border border-line shadow-[0_24px_48px_-20px_rgba(10,10,10,0.28)] p-2 space-y-1">
                          {PRODUCT_CATEGORIES.map((cat) => (
                            <Link
                              key={cat.slug}
                              href={`/products?category=${cat.slug}`}
                              className="group/cat flex items-center gap-3 px-2.5 py-2 text-xs font-medium uppercase tracking-[0.12em] text-ink hover:bg-surface transition-colors"
                            >
                              <span className="relative h-10 w-10 shrink-0 overflow-hidden bg-surface border border-line">
                                <Image
                                  src={cat.image}
                                  alt={cat.name}
                                  fill
                                  sizes="40px"
                                  className="object-cover"
                                />
                              </span>
                              <span className="flex-1 truncate">{cat.name}</span>
                              <ArrowUpRight className="h-3.5 w-3.5 text-silver group-hover/cat:text-ink transition-colors" />
                            </Link>
                          ))}
                          <div className="border-t border-line pt-1 mt-1">
                            <Link
                              href="/products"
                              className="flex items-center justify-between px-3.5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-ink hover:bg-ink hover:text-white transition-colors"
                            >
                              <span>View all 9 products</span>
                              <ArrowUpRight className="h-3.5 w-3.5" />
                            </Link>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            }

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
            <span>Request a quote</span>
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
            className="lg:hidden fixed inset-x-0 top-24 bottom-0 z-50 bg-white border-t border-line overflow-y-auto"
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
                      className={`flex items-center justify-between min-h-[56px] border-b border-line font-display text-xl tracking-tight transition-colors ${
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

                    {item.hasDropdown && (
                      <div className="pl-7 py-2 border-b border-line/60 flex flex-wrap gap-2">
                        {PRODUCT_CATEGORIES.map((cat) => (
                          <Link
                            key={cat.slug}
                            href={`/products?category=${cat.slug}`}
                            onClick={() => setMenuOpen(false)}
                            className="px-3 py-1.5 bg-surface border border-line text-[11px] uppercase tracking-[0.12em] text-ink"
                          >
                            {cat.name}
                          </Link>
                        ))}
                      </div>
                    )}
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
                  Request a quote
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

              {fullAddress && (
                <p className="mt-8 text-xs leading-relaxed text-muted">
                  {fullAddress}
                </p>
              )}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
