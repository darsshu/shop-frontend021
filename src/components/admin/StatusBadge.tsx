'use client';

import type { InquiryStatus } from '@/types';

const STATUS_STYLE: Record<InquiryStatus, string> = {
  New: 'bg-ink text-white border-ink',
  Contacted: 'bg-surface text-ink border-ink/40',
  'In Progress': 'bg-graphite text-white border-graphite',
  Converted: 'bg-white text-ink border-ink',
  Rejected: 'bg-surface text-muted border-line',
};

export function StatusBadge({ status }: { status: InquiryStatus }) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-1 border text-[11px] font-medium uppercase tracking-[0.12em] whitespace-nowrap ${
        STATUS_STYLE[status] || 'bg-surface text-ink border-line'
      }`}
    >
      {status}
    </span>
  );
}
