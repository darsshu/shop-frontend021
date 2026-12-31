export const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'
).replace(/\/+$/, '');

/**
 * Resolves the API base URL for browser requests.
 * When NEXT_PUBLIC_API_URL points to localhost (local dev / LAN phone testing),
 * uses same-origin `/api` proxied through Next.js rewrites so phones on Wi-Fi
 * avoid port 5000 firewall blocks, CORS issues, and cross-port cookie issues.
 * On Vercel production (https://...onrender.com/api), calls the backend directly.
 */
export function getClientApiUrl(): string {
  if (typeof window === 'undefined') return API_URL;

  try {
    const parsed = new URL(API_URL);
    const isApiLocalhost =
      parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1';
    if (isApiLocalhost) {
      return '/api';
    }
  } catch {
    // Fallback to configured API_URL
  }

  return API_URL;
}

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'
).replace(/\/+$/, '');

export function normalizeDigits(raw: string | undefined | null): string {
  if (!raw) return '';
  return raw.replace(/\D/g, '');
}

/**
 * Formats a phone number into digits suitable for https://wa.me/<number>.
 * Automatically strips leading 00 / 0 and prepends default country code (91)
 * for bare 10-digit numbers so mobile WhatsApp opens the chat reliably.
 */
export function formatWhatsAppPhone(raw: string | undefined | null, defaultCountryCode = '91'): string {
  let digits = normalizeDigits(raw);
  if (!digits) return '';

  // Remove international exit prefix 00
  if (digits.startsWith('00')) {
    digits = digits.slice(2);
  }
  // Remove single trunk leading 0 on 11-digit local number (e.g. 09876543210)
  if (digits.length === 11 && digits.startsWith('0')) {
    digits = digits.slice(1);
  }
  // Prepend country code for bare 10-digit local number
  if (digits.length === 10) {
    digits = `${defaultCountryCode}${digits}`;
  }

  return digits.length >= 8 && digits.length <= 15 ? digits : '';
}

export function getEffectiveWhatsAppNumber(settingsNumber?: string): string {
  const fromSettings = formatWhatsAppPhone(settingsNumber);
  if (fromSettings) return fromSettings;

  const envRaw = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '';
  if (!envRaw.includes('X')) {
    const fromEnv = formatWhatsAppPhone(envRaw);
    if (fromEnv) return fromEnv;
  }

  return '';
}

export function buildWhatsAppMessage(params: {
  productName: string;
  customerName?: string;
  customerPhone?: string;
  message?: string;
}): string {
  const lines = [
    'Hello, I am interested in your product.',
    `Product: ${params.productName || 'Flagship Product'}`,
  ];

  if (params.customerName) {
    lines.push(`Name: ${params.customerName}`);
  }
  if (params.customerPhone) {
    lines.push(`Phone: ${params.customerPhone}`);
  }
  if (params.message) {
    lines.push(`Message: ${params.message}`);
  }

  return lines.join('\n');
}

export function buildWhatsAppUrl(params: {
  whatsappNumber?: string;
  productName: string;
  customerName?: string;
  customerPhone?: string;
  message?: string;
}): string | null {
  const digits = getEffectiveWhatsAppNumber(params.whatsappNumber);
  if (!digits) return null;
  const text = buildWhatsAppMessage(params);
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

/**
 * Builds a clean WhatsApp follow-up link FROM admin TO customer using the customer's phone number.
 * Never prepends the customer "I am interested in your product" inquiry header.
 */
export function buildAdminFollowUpWhatsAppUrl(params: {
  customerPhone: string;
  customerName: string;
  productName?: string;
}): string | null {
  const digits = formatWhatsAppPhone(params.customerPhone);
  if (!digits) return null;

  const productLabel = params.productName?.trim() || 'our product';
  const greeting = params.customerName?.trim()
    ? `Hello ${params.customerName.trim()},`
    : 'Hello,';
  const text = `${greeting} thank you for your inquiry regarding ${productLabel}. How may we assist you?`;

  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

export function formatDisplayPhone(raw: string | undefined | null): string {
  const digits = formatWhatsAppPhone(raw);
  if (!digits) return '';
  if (digits.length === 12 && digits.startsWith('91')) {
    return `+91 ${digits.slice(2, 7)} ${digits.slice(7)}`;
  }
  return `+${digits}`;
}

export function getDisplayPhone(phone?: string, whatsappNumber?: string): string {
  const cleanPhone = (phone || '').trim();
  const isPlaceholder =
    !cleanPhone || cleanPhone.replace(/\D/g, '').replace(/^91/, '').replace(/0/g, '') === '';
  if (!isPlaceholder) return cleanPhone;
  return formatDisplayPhone(whatsappNumber);
}

export function formatFullAddress(
  address?: string,
  city?: string,
  country?: string
): string {
  const parts: string[] = [];
  const seen = new Set<string>();
  for (const raw of [address, city, country]) {
    const val = (raw || '').trim();
    if (!val) continue;
    const key = val.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    parts.push(val);
  }
  return parts.join(', ');
}

export function formatDate(dateString?: string): string {
  if (!dateString) return '—';
  const d = new Date(dateString);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function formatDateTime(dateString?: string): string {
  if (!dateString) return '—';
  const d = new Date(dateString);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}
