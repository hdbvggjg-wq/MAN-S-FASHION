import { useState } from 'react';

export const BRAND_LOGO_SRC = '/assets/aistudio/IMG-20261230-WA0058_3ec68999.jpg';

interface BrandMarkProps {
  compact?: boolean;
  showFullBadge?: boolean;
}

export function BrandMark({ compact = false, showFullBadge = false }: BrandMarkProps) {
  const [logoError, setLogoError] = useState(false);

  if (showFullBadge && !logoError) {
    return (
      <div className="inline-flex items-center gap-3.5">
        <div className="relative h-16 w-16 sm:h-18 sm:w-18 overflow-hidden rounded-2xl border border-slate-200 dark:border-white/25 bg-[#F2F4F7] shadow-[0_8px_26px_-8px_rgba(0,82,204,0.35)] shrink-0">
          <img
            src={BRAND_LOGO_SRC}
            alt="MAN'S FASHION"
            referrerPolicy="no-referrer"
            onError={() => setLogoError(true)}
            className="h-full w-full object-cover scale-[1.06]"
          />
        </div>
        <div className="flex flex-col">
          <span className="font-display text-base sm:text-lg font-bold tracking-[0.2em] text-[#0F172A] dark:text-slate-100 whitespace-nowrap">
            MAN&apos;S FASHION
          </span>
          <span className="text-[11px] uppercase tracking-[0.22em] text-[#0052CC] dark:text-[#7DD3FC]">
            Menswear · MF
          </span>
        </div>
      </div>
    );
  }

  return (
    <span className="inline-flex items-center gap-2 sm:gap-2.5 whitespace-nowrap shrink-0">
      <span className="relative inline-flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full border border-[#0052CC]/35 dark:border-[#00A3FF]/45 bg-[#F2F4F7] shadow-[0_0_16px_-4px_rgba(0,119,230,0.45)] overflow-hidden shrink-0">
        {!logoError ? (
          <img
            src={BRAND_LOGO_SRC}
            alt="MAN'S FASHION"
            referrerPolicy="no-referrer"
            onError={() => setLogoError(true)}
            className="pointer-events-none absolute left-1/2 top-[56.5%] h-[178%] w-[178%] max-w-none -translate-x-1/2 -translate-y-1/2 object-cover"
          />
        ) : (
          <svg
            viewBox="0 0 40 40"
            className="h-6 w-6 sm:h-7 sm:w-7"
            fill="none"
            aria-label="MF Monogram"
          >
            <path
              d="M8.5 28V12L15 22L21.5 12V28"
              stroke="#0052CC"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M25.5 28V12H32.5M25.5 19.5H31"
              stroke="#0F172A"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        )}
      </span>
      {!compact && (
        <span className="font-display text-[12px] sm:text-base font-bold tracking-[0.11em] sm:tracking-[0.2em] text-[#0F172A] dark:text-slate-100 whitespace-nowrap shrink-0">
          MAN&apos;S FASHION
        </span>
      )}
    </span>
  );
}
