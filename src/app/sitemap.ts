import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/utils';
import { RELEXBOND_PRODUCTS } from '@/lib/relexbond-catalog';

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes = [
    '',
    '/products',
    '/product',
    '/about',
    '/contact',
    '/privacy-policy',
    '/terms-and-conditions',
  ].map((route) => ({
    url: `${SITE_URL}${route}`,
    lastModified: new Date(),
    changeFrequency: 'weekly' as const,
    priority: route === '' ? 1 : route === '/products' ? 0.9 : 0.8,
  }));

  const productRoutes = RELEXBOND_PRODUCTS.map((p) => ({
    url: `${SITE_URL}/products/${p.slug}`,
    lastModified: new Date(),
    changeFrequency: 'monthly' as const,
    priority: 0.85,
  }));

  return [...staticRoutes, ...productRoutes];
}
