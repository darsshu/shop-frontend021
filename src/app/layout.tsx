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
    default: 'Tile Adhesive, Epoxy Grout & Waterproofing Chemicals',
    template: '%s | Tile Adhesives & Construction Chemicals',
  },
  description:
    'Manufacturer and supplier of high-quality tile adhesives, epoxy grouts, waterproofing chemicals and tile cleaners for modern construction and tiling applications.',
  keywords: [
    'tile adhesive',
    'epoxy grout',
    'waterproofing chemicals',
    'SBR waterproofing',
    'tile grout',
    'tile cleaner',
    'C1T',
    'C2T',
    'C2TE',
    'C2TE S1',
  ],
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    url: SITE_URL,
    title: 'Tile Adhesive, Epoxy Grout & Waterproofing Chemicals',
    description:
      'High-quality tile adhesives, epoxy grouts, waterproofing chemicals and tile cleaners for modern construction and tiling applications.',
    images: [
      {
        url: '/images/catalog/banner.webp',
        width: 1200,
        height: 675,
        alt: 'Tile Adhesives, Epoxy Grout & Waterproofing Chemicals',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Tile Adhesive, Epoxy Grout & Waterproofing Chemicals',
    description:
      'High-quality tile adhesives, epoxy grouts and waterproofing chemicals.',
    images: ['/images/catalog/banner.webp'],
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
