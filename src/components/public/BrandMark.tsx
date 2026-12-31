'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { SiteSettingsData } from '@/types';

interface BrandMarkProps {
  settings: SiteSettingsData;
  inverted?: boolean;
  href?: string;
}

const ADMIN_TAP_THRESHOLD = 5;
const ADMIN_TAP_WINDOW_MS = 2500;

let logoTapCount = 0;
let lastLogoTapAt = 0;

/**
 * Renders the dynamic brand logo/wordmark configured in `/admin/settings`.
 * Preserves the hidden 5-tap admin portal shortcut on the brand mark.
 */
export function BrandMark({ settings, inverted = false, href = '/' }: BrandMarkProps) {
  const router = useRouter();
  const wordmark = (settings.logoText || settings.companyName || '').trim();

  const handleLogoClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const now = Date.now();
    if (now - lastLogoTapAt > ADMIN_TAP_WINDOW_MS) {
      logoTapCount = 1;
    } else {
      logoTapCount += 1;
    }
    lastLogoTapAt = now;

    if (logoTapCount >= ADMIN_TAP_THRESHOLD) {
      e.preventDefault();
      logoTapCount = 0;
      lastLogoTapAt = 0;
      router.push('/admin/login');
    } else if (logoTapCount > 1) {
      e.preventDefault();
    }
  };

  return (
    <Link
      href={href}
      onClick={handleLogoClick}
      className={`inline-flex items-center gap-2.5 min-h-[44px] select-none focus-visible:outline-offset-4 ${
        inverted ? 'text-white' : 'text-ink'
      }`}
      aria-label={`${wordmark || 'Website'} Home`}
    >
      {settings.logoUrl ? (
        <span className="relative h-9 max-w-[160px] shrink-0 flex items-center">
          {/* Use native img so both square icons and wide wordmark logos keep exact aspect ratio */}
          <img
            src={settings.logoUrl}
            alt={`${wordmark || 'Company'} logo`}
            className="h-9 w-auto max-w-[160px] object-contain object-left"
          />
        </span>
      ) : wordmark ? (
        <span
          className={`flex h-7 w-7 shrink-0 items-center justify-center border text-[11px] font-semibold tracking-wider ${
            inverted
              ? 'border-white bg-white text-ink'
              : 'border-ink bg-ink text-white'
          }`}
          aria-hidden="true"
        >
          {wordmark.slice(0, 1).toUpperCase()}
        </span>
      ) : null}
      {wordmark && (
        <span className="font-display text-sm sm:text-base font-semibold uppercase tracking-[0.18em] whitespace-nowrap">
          {wordmark}
        </span>
      )}
    </Link>
  );
}
