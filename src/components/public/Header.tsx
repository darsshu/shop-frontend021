'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X, ArrowUpRight } from 'lucide-react';
import type { SiteSettingsData } from '@/types';
import { BrandMark } from './BrandMark';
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
      className={`sticky top-0 z-40 w-full transition-colors duration-200 ${
        scrolled
          ? 'bg-white/95 backdrop-blur-md border-b border-line'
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
                className={`relative text-[13px] font-medium uppercase tracking-[0.12em] transition-colors min-h-[44px] inline-flex items-center ${
                  isActive ? 'text-ink' : 'text-muted hover:text-ink'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    className="absolute bottom-2 left-0 right-0 h-px bg-ink"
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
            className="hidden sm:inline-flex items-center justify-center gap-1.5 min-h-[44px] px-5 bg-ink text-white text-xs font-medium uppercase tracking-[0.14em] hover:bg-graphite transition-colors whitespace-nowrap"
          >
            Get Inquiry
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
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
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {menuOpen && (
        <div
          id="mobile-navigation-drawer"
          className="lg:hidden fixed inset-x-0 top-16 bottom-0 z-50 bg-white border-t border-line overflow-y-auto"
        >
          <nav
            aria-label="Mobile navigation"
            className="container-page flex flex-col py-6"
          >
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
                  onClick={() => setMenuOpen(false)}
                  className={`flex items-center justify-between min-h-[56px] border-b border-line font-display text-xl tracking-tight transition-colors ${
                    isActive ? 'text-ink font-medium' : 'text-muted hover:text-ink'
                  }`}
                >
                  <span>{item.label}</span>
                  <ArrowUpRight className="h-4 w-4 text-silver" aria-hidden="true" />
                </Link>
              );
            })}

            <div className="pt-8 space-y-3">
              <Link
                href="/contact#inquiry-form"
                onClick={() => setMenuOpen(false)}
                className="flex w-full items-center justify-center gap-2 min-h-[52px] bg-ink text-white text-sm font-medium uppercase tracking-[0.14em]"
              >
                Get Inquiry
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              {displayPhone && (
                <a
                  href={`tel:${displayPhone.replace(/\s+/g, '')}`}
                  className="flex w-full items-center justify-center min-h-[48px] border border-ink text-ink text-sm font-medium"
                >
                  Call {displayPhone}
                </a>
              )}
            </div>

            {settings.email && (
              <p className="mt-8 text-xs uppercase tracking-[0.14em] text-muted">
                {settings.email}
              </p>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
