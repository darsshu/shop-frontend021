'use client';

import { useState } from 'react';
import { Plus, Minus } from 'lucide-react';
import type { FaqItem } from '@/types';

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
          <div key={`${item.question}-${idx}`}>
            <h3>
              <button
                id={buttonId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpenIndex(isOpen ? null : idx)}
                className="flex w-full items-center justify-between gap-4 py-5 sm:py-6 text-left min-h-[56px] group"
              >
                <span className="font-display text-base sm:text-lg font-medium text-ink group-hover:text-muted transition-colors">
                  {item.question}
                </span>
                <span
                  className="flex h-8 w-8 shrink-0 items-center justify-center border border-line text-ink"
                  aria-hidden="true"
                >
                  {isOpen ? <Minus className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                </span>
              </button>
            </h3>
            {isOpen && (
              <div
                id={panelId}
                role="region"
                aria-labelledby={buttonId}
                className="pb-6 pr-8 sm:pr-12 text-sm sm:text-[15px] leading-relaxed text-muted max-w-3xl"
              >
                {item.answer}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
