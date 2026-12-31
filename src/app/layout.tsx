import type { Metadata, Viewport } from 'next';
import { Inter, Space_Grotesk } from 'next/font/google';
import './globals.css';
import { SITE_URL } from '@/lib/utils';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-space-grotesk',
  display: 'swap',
});

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#0a0a0a',
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'KOVA | Single-Product Business Website',
    template: '%s | KOVA',
  },
  description:
    'Focused single-product showcase with verified documentation, applications, gallery, and direct WhatsApp & inquiry form support.',
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: SITE_URL,
    siteName: 'KOVA',
    title: 'KOVA | Single-Product Business Website',
    description:
      'Explore our flagship product, applications, technical specifications, and request direct support.',
    images: [
      {
        url: '/images/hero-product.jpg',
        width: 1200,
        height: 675,
        alt: 'Monochrome studio product presentation',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'KOVA | Single-Product Business Website',
    description:
      'Explore our flagship product, applications, technical specifications, and request direct support.',
    images: ['/images/hero-product.jpg'],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${spaceGrotesk.variable}`}>
      <body className="min-h-screen bg-white text-ink antialiased overflow-x-clip">
        {children}
      </body>
    </html>
  );
}
