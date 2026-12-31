'use client';

import Image from 'next/image';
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

export function BrandMark({ settings, inverted = false, href = '/' }: BrandMarkProps) {
  const router = useRouter();
  const wordmark = settings.logoText || settings.companyName || 'KOVA';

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
      // Prevent repeated navigation flicker during rapid multi-tap sequence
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
      aria-label={`${settings.companyName || wordmark} Home`}
    >
      {settings.logoUrl ? (
        <span className="relative h-8 w-8 shrink-0 overflow-hidden">
          <Image
            src={settings.logoUrl}
            alt={`${settings.companyName} logo`}
            fill
            sizes="32px"
            className="object-contain"
          />
        </span>
      ) : (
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
      )}
      <span className="font-display text-sm sm:text-base font-semibold uppercase tracking-[0.18em] whitespace-nowrap">
        {wordmark}
      </span>
    </Link>
  );
}
