'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Plus } from 'lucide-react';
import type { FaqItem } from '@/types';
import { ARCHITECTURAL_EASE } from './MotionPrimitives';

interface FaqAccordionProps {
  items: FaqItem[];
}

export function FaqAccordion({ items }: FaqAccordionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  if (!items || items.length === 0) return null;

  return (
    <div className="border-t border-line divide-y divide-line">
      {items.map((item, idx) => {
        const isOpen = openIndex === idx;
        const panelId = `faq-panel-${idx}`;
        const buttonId = `faq-button-${idx}`;

        return (
          <div
            key={`${item.question}-${idx}`}
            className={`relative transition-colors duration-300 ${
              isOpen ? 'bg-white/70' : 'hover:bg-white/40'
            }`}
          >
            {/* Active architectural left hairline */}
            <motion.span
              aria-hidden="true"
              initial={false}
              animate={{ scaleY: isOpen ? 1 : 0, opacity: isOpen ? 1 : 0 }}
              transition={{ duration: 0.3, ease: ARCHITECTURAL_EASE }}
              style={{ transformOrigin: 'top center' }}
              className="absolute left-0 top-0 bottom-0 w-[2px] bg-ink"
            />

            <h3>
              <button
                id={buttonId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpenIndex(isOpen ? null : idx)}
                className="flex w-full items-center justify-between gap-4 py-5 sm:py-6 px-4 sm:px-5 text-left min-h-[60px] group"
              >
                <span className="flex items-baseline gap-3.5 min-w-0">
                  <span className="text-[10px] font-medium uppercase tracking-[0.18em] text-silver tabular-nums shrink-0">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span
                    className={`font-display text-base sm:text-lg font-medium transition-colors duration-200 ${
                      isOpen ? 'text-ink' : 'text-ink/85 group-hover:text-ink'
                    }`}
                  >
                    {item.question}
                  </span>
                </span>
                <motion.span
                  animate={{
                    rotate: isOpen ? 45 : 0,
                    backgroundColor: isOpen ? '#0a0a0a' : 'rgba(255,255,255,0)',
                    color: isOpen ? '#ffffff' : '#0a0a0a',
                    borderColor: isOpen ? '#0a0a0a' : '#e4e4e7',
                  }}
                  transition={{ duration: 0.28, ease: ARCHITECTURAL_EASE }}
                  className="flex h-8 w-8 shrink-0 items-center justify-center border"
                  aria-hidden="true"
                >
                  <Plus className="h-4 w-4" />
                </motion.span>
              </button>
            </h3>

            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.36, ease: ARCHITECTURAL_EASE }}
                  className="overflow-hidden"
                >
                  <div className="pb-6 pl-11 sm:pl-12 pr-6 sm:pr-12 text-sm sm:text-[15px] leading-relaxed text-muted max-w-3xl">
                    {item.answer}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
