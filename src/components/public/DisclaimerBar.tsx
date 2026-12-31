import { CATALOG_META } from '@/lib/relexbond-catalog';

interface DisclaimerBarProps {
  companyName?: string;
}

export function DisclaimerBar({ companyName }: DisclaimerBarProps) {
  const brand = (companyName || '').trim() || 'the company';

  return (
    <section className="bg-surface border-t border-line py-8 sm:py-10">
      <div className="container-page">
        <div className="bg-white border border-line border-l-2 border-l-ink px-5 py-4 sm:px-6 sm:py-5">
          <p className="text-xs leading-relaxed text-muted">
            <strong className="font-display text-[11px] font-semibold text-ink uppercase tracking-[0.16em] mr-2">
              Disclaimer
            </strong>
            {CATALOG_META.disclaimerTemplate(brand)}
          </p>
        </div>
      </div>
    </section>
  );
}
