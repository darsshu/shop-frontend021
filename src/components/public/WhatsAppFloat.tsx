import Link from 'next/link';
import { MessageCircle } from 'lucide-react';
import { buildWhatsAppUrl } from '@/lib/utils';

interface WhatsAppFloatProps {
  whatsappNumber?: string;
  productName?: string;
}

export function WhatsAppFloat({ whatsappNumber, productName }: WhatsAppFloatProps) {
  const url = buildWhatsAppUrl({
    whatsappNumber,
    productName: productName || 'Flagship Product',
    message: 'Hello, I would like to know more about your product.',
  });

  if (url) {
    return (
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp"
        className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 inline-flex items-center gap-2.5 min-h-[52px] min-w-[52px] justify-center px-4 bg-ink text-white border border-white/20 shadow-lg hover:bg-graphite transition-transform duration-200 hover:-translate-y-0.5"
      >
        <MessageCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
        <span className="hidden sm:inline text-xs font-medium uppercase tracking-[0.14em] whitespace-nowrap">
          WhatsApp
        </span>
      </a>
    );
  }

  return (
    <Link
      href="/contact#inquiry-form"
      aria-label="Send Product Inquiry"
      className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 inline-flex items-center gap-2.5 min-h-[52px] min-w-[52px] justify-center px-4 bg-ink text-white border border-white/20 shadow-lg hover:bg-graphite transition-transform duration-200 hover:-translate-y-0.5"
    >
      <MessageCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
      <span className="hidden sm:inline text-xs font-medium uppercase tracking-[0.14em] whitespace-nowrap">
        Inquire
      </span>
    </Link>
  );
}
