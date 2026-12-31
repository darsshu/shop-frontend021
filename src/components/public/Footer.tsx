import Link from 'next/link';
import { Mail, Phone, MapPin, MessageCircle, ArrowUpRight } from 'lucide-react';
import type { ProductData, SiteSettingsData } from '@/types';
import { CATALOG_META, PRODUCT_CATEGORIES } from '@/lib/relexbond-catalog';
import { buildWhatsAppUrl, formatFullAddress, getDisplayPhone } from '@/lib/utils';
import { BrandMark } from './BrandMark';

interface FooterProps {
  settings: SiteSettingsData;
  product: ProductData | null;
}

export function Footer({ settings }: FooterProps) {
  const year = new Date().getFullYear();
  const displayPhone = getDisplayPhone(settings.phone, settings.whatsappNumber);
  const fullAddress = formatFullAddress(settings.address, settings.city, settings.country);
  const companyLabel = settings.companyName || settings.logoText || '';

  const whatsappUrl = buildWhatsAppUrl({
    whatsappNumber: settings.whatsappNumber,
    productName: companyLabel || 'Tile Adhesives & Construction Chemicals',
    message:
      'Hello, I am interested in your Tile Adhesives, Epoxy Grout & Waterproofing Chemicals.',
  });

  const socialItems = [
    { label: 'LinkedIn', href: settings.socialLinks?.linkedin },
    { label: 'Instagram', href: settings.socialLinks?.instagram },
    { label: 'Facebook', href: settings.socialLinks?.facebook },
    { label: 'YouTube', href: settings.socialLinks?.youtube },
    { label: 'X / Twitter', href: settings.socialLinks?.twitter },
  ].filter((item) => Boolean(item.href));

  return (
    <footer className="bg-charcoal text-white border-t border-line-dark">
      <div className="container-page py-10 lg:py-20">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-12 lg:gap-12">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-5">
            <BrandMark settings={settings} inverted />
            <p className="text-sm leading-relaxed text-silver max-w-sm">
              {settings.companyTagline || CATALOG_META.tagline}
            </p>
            {whatsappUrl && (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-sweep-light group inline-flex items-center justify-center gap-2 min-h-[48px] px-5 bg-white text-ink border border-white text-xs font-medium uppercase tracking-[0.14em]"
              >
                <MessageCircle
                  className="h-4 w-4 transition-transform duration-300 group-hover:scale-110"
                  aria-hidden="true"
                />
                <span>WhatsApp Inquiry</span>
              </a>
            )}
          </div>

          {/* Products Column */}
          <div className="lg:col-span-3 space-y-4">
            <h2 className="text-xs font-medium uppercase tracking-[0.18em] text-silver">
              Products
            </h2>
            <ul className="space-y-1">
              {PRODUCT_CATEGORIES.map((cat) => (
                <li key={cat.slug}>
                  <Link
                    href={`/products?category=${cat.slug}`}
                    className="link-underline min-h-[38px] text-sm text-white/85 hover:text-white transition-colors"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/products"
                  className="link-underline min-h-[38px] text-sm text-silver hover:text-white transition-colors"
                >
                  View all products
                </Link>
              </li>
            </ul>
          </div>

          {/* Company Column */}
          <div className="lg:col-span-2 space-y-4">
            <h2 className="text-xs font-medium uppercase tracking-[0.18em] text-silver">
              Company
            </h2>
            <ul className="space-y-1">
              {[
                { label: 'About Us', href: '/about' },
                { label: 'EN 12004 Guide', href: '/product' },
                { label: 'Certificates', href: '/#certificates' },
                { label: 'Applications', href: '/#applications' },
                { label: 'Contact', href: '/contact' },
              ].map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="link-underline min-h-[38px] text-sm text-white/85 hover:text-white transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Dynamic Contact Column */}
          <div className="lg:col-span-3 space-y-4">
            <h2 className="text-xs font-medium uppercase tracking-[0.18em] text-silver">
              Contact Details
            </h2>
            <ul className="space-y-3 text-sm text-white/85">
              {fullAddress && (
                <li className="flex items-start gap-3">
                  <MapPin className="h-4 w-4 shrink-0 text-silver mt-1" aria-hidden="true" />
                  <span className="leading-relaxed">{fullAddress}</span>
                </li>
              )}
              {settings.email && (
                <li>
                  <a
                    href={`mailto:${settings.email}`}
                    className="inline-flex items-center gap-3 min-h-[36px] hover:text-white transition-colors break-all"
                  >
                    <Mail className="h-4 w-4 shrink-0 text-silver" aria-hidden="true" />
                    <span>{settings.email}</span>
                  </a>
                </li>
              )}
              {displayPhone && (
                <li>
                  <a
                    href={`tel:${displayPhone.replace(/\s+/g, '')}`}
                    className="inline-flex items-center gap-3 min-h-[36px] hover:text-white transition-colors"
                  >
                    <Phone className="h-4 w-4 shrink-0 text-silver" aria-hidden="true" />
                    <span>{displayPhone}</span>
                  </a>
                </li>
              )}
            </ul>

            {socialItems.length > 0 && (
              <div className="pt-2 flex flex-wrap gap-2">
                {socialItems.map((social) => (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-sweep-inverted group inline-flex items-center gap-1 min-h-[36px] px-3 border border-line-dark text-xs uppercase tracking-[0.12em] text-silver"
                  >
                    <span>{social.label}</span>
                    <ArrowUpRight
                      className="h-3 w-3 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      aria-hidden="true"
                    />
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Bottom Legal Bar */}
        <div className="mt-12 pt-8 border-t border-line-dark flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between text-xs text-silver">
          <div className="space-y-1">
            <p>
              © {year} {companyLabel || 'All rights reserved'}.
              {companyLabel ? ' All rights reserved.' : ''}
            </p>
            {settings.footerNote && <p className="text-silver/70">{settings.footerNote}</p>}
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <Link
              href="/privacy-policy"
              className="min-h-[36px] inline-flex items-center hover:text-white transition-colors"
            >
              Privacy Policy
            </Link>
            <Link
              href="/terms-and-conditions"
              className="min-h-[36px] inline-flex items-center hover:text-white transition-colors"
            >
              Terms &amp; Conditions
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
