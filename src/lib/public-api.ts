import type { PublicSitePayload } from '@/types';
import { API_URL } from './utils';
import { FALLBACK_PRODUCT, FALLBACK_SETTINGS } from './fallback-content';

export async function fetchPublicSiteData(): Promise<PublicSitePayload> {
  try {
    const res = await fetch(`${API_URL}/public/site`, {
      next: { revalidate: 10 },
      signal: AbortSignal.timeout(15000),
    });

    if (!res.ok) {
      throw new Error(`API returned ${res.status}`);
    }

    const json = await res.json();
    if (!json?.success || !json?.data) {
      throw new Error('Unexpected API payload');
    }

    return {
      product: json.data.product ?? null,
      settings: json.data.settings ?? FALLBACK_SETTINGS,
      source: json.data.source ?? 'mongodb',
    };
  } catch {
    return {
      product: FALLBACK_PRODUCT,
      settings: FALLBACK_SETTINGS,
      source: 'fallback-offline',
    };
  }
}
