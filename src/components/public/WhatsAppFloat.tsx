'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { MessageCircle } from 'lucide-react';
import { buildWhatsAppUrl } from '@/lib/utils';
import { ARCHITECTURAL_EASE } from './MotionPrimitives';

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

  const content = (
    <>
      <span
        aria-hidden="true"
        className="animate-subtle-ping pointer-events-none absolute inset-0 border border-ink/40"
      />
      <MessageCircle className="h-5 w-5 shrink-0 relative z-10" aria-hidden="true" />
      <span className="hidden sm:inline text-xs font-medium uppercase tracking-[0.14em] whitespace-nowrap relative z-10">
        {url ? 'WhatsApp' : 'Inquire'}
      </span>
    </>
  );

  const linkClass =
    'btn-sweep-dark relative inline-flex items-center gap-2.5 min-h-[52px] min-w-[52px] justify-center px-4 bg-ink text-white border border-white/20 shadow-[0_14px_34px_-10px_rgba(10,10,10,0.45)]';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.92 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.6, delay: 0.7, ease: ARCHITECTURAL_EASE }}
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.97 }}
      className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40"
    >
      {url ? (
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat on WhatsApp"
          className={linkClass}
        >
          {content}
        </a>
      ) : (
        <Link
          href="/contact#inquiry-form"
          aria-label="Send Product Inquiry"
          className={linkClass}
        >
          {content}
        </Link>
      )}
    </motion.div>
  );
}
