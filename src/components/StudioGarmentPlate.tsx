import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import type { StudioPlateVariant } from '../types/store';

interface StudioGarmentPlateProps {
  src?: string;
  alt: string;
  variant?: StudioPlateVariant;
  className?: string;
  imageClassName?: string;
  ambientDelay?: string;
  eager?: boolean;
  highPriority?: boolean;
}

const VARIANT_STYLES: Record<
  StudioPlateVariant,
  { glow: string; subtitle: string; code: string }
> = {
  overcoat: {
    glow: 'from-slate-800 via-[#0E1A30] to-[#060B19]',
    subtitle: 'উল-মেল্টন',
    code: 'MF-05',
  },
  varsity: {
    glow: 'from-slate-800 via-[#0F1B33] to-[#060B19]',
    subtitle: 'লেদার হাতা',
    code: 'MF-06',
  },
  cargo: {
    glow: 'from-slate-800 via-[#0B162B] to-[#060B19]',
    subtitle: 'রিপস্টপ কার্গো',
    code: 'MF-07',
  },
  tapered_denim: {
    glow: 'from-slate-800 via-[#111827] to-[#060B19]',
    subtitle: 'মোটা ডেনিম',
    code: 'MF-08',
  },
  oxford_shirt: {
    glow: 'from-slate-700 via-[#152036] to-[#091120]',
    subtitle: 'সুতি অক্সফোর্ড',
    code: 'MF-09',
  },
  overshirt: {
    glow: 'from-slate-800 via-[#0D1A33] to-[#060B19]',
    subtitle: 'টুইল ওভারশার্ট',
    code: 'MF-10',
  },
  panjabi_navy: {
    glow: 'from-blue-950 via-[#0B1633] to-[#060B19]',
    subtitle: 'কটন-সিল্ক',
    code: 'MF-11',
  },
  signet_wallet: {
    glow: 'from-slate-700 via-[#111827] to-[#060B19]',
    subtitle: 'আসল চামড়া',
    code: 'MF-12',
  },
};

function GarmentSilhouette({ variant }: { variant: StudioPlateVariant }) {
  const strokeGrad = (
    <defs>
      <linearGradient id={`garmentStroke-${variant}`} x1="0" y1="0" x2="120" y2="120" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#F1F5F9" stopOpacity="0.92" />
        <stop offset="55%" stopColor="#94A3B8" stopOpacity="0.6" />
        <stop offset="100%" stopColor="#00A3FF" stopOpacity="0.85" />
      </linearGradient>
      <linearGradient id={`garmentFill-${variant}`} x1="20" y1="10" x2="100" y2="115" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#1E293B" stopOpacity="0.92" />
        <stop offset="100%" stopColor="#091120" stopOpacity="0.96" />
      </linearGradient>
    </defs>
  );

  switch (variant) {
    case 'overcoat':
      return (
        <svg viewBox="0 0 120 120" className="h-32 w-32 drop-shadow-[0_18px_28px_rgba(0,0,0,0.6)]" fill="none">
          {strokeGrad}
          <path d="M44 16L25 28L18 70L31 73L35 45V106H85V45L89 73L102 70L95 28L76 16L60 28L44 16Z" fill={`url(#garmentFill-${variant})`} stroke={`url(#garmentStroke-${variant})`} strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M60 28V106" stroke={`url(#garmentStroke-${variant})`} strokeWidth="1.2" strokeOpacity="0.7" />
          <path d="M46 18L54 44L60 28L66 44L74 18" stroke={`url(#garmentStroke-${variant})`} strokeWidth="1.2" />
          <circle cx="54" cy="60" r="1.4" fill="#CBD5E1" />
          <circle cx="54" cy="74" r="1.4" fill="#CBD5E1" />
          <circle cx="66" cy="60" r="1.4" fill="#CBD5E1" />
        </svg>
      );
    case 'varsity':
      return (
        <svg viewBox="0 0 120 120" className="h-32 w-32 drop-shadow-[0_18px_28px_rgba(0,0,0,0.6)]" fill="none">
          {strokeGrad}
          <path d="M43 20L22 33L16 82L30 85L35 48V98H85V48L90 85L104 82L98 33L77 20C72 26 48 26 43 20Z" fill={`url(#garmentFill-${variant})`} stroke={`url(#garmentStroke-${variant})`} strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M35 90H85" stroke="#00A3FF" strokeOpacity="0.65" strokeWidth="2" />
          <path d="M60 25V98" stroke={`url(#garmentStroke-${variant})`} strokeWidth="1.3" strokeDasharray="3 4" />
          <rect x="41" y="64" width="11" height="2.5" rx="1" fill="#94A3B8" fillOpacity="0.65" />
          <rect x="68" y="64" width="11" height="2.5" rx="1" fill="#94A3B8" fillOpacity="0.65" />
        </svg>
      );
    case 'cargo':
    case 'tapered_denim':
      return (
        <svg viewBox="0 0 120 120" className="h-32 w-32 drop-shadow-[0_18px_28px_rgba(0,0,0,0.6)]" fill="none">
          {strokeGrad}
          <path d="M34 16H86L92 104H70L60 50L50 104H28L34 16Z" fill={`url(#garmentFill-${variant})`} stroke={`url(#garmentStroke-${variant})`} strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M33 26H87" stroke={`url(#garmentStroke-${variant})`} strokeWidth="1.2" />
          <path d="M60 16V48" stroke={`url(#garmentStroke-${variant})`} strokeWidth="1.2" strokeOpacity="0.7" />
          {variant === 'cargo' && (
            <>
              <rect x="30" y="54" width="12" height="18" rx="1.5" stroke="#00A3FF" strokeOpacity="0.75" strokeWidth="1.2" />
              <rect x="78" y="54" width="12" height="18" rx="1.5" stroke="#00A3FF" strokeOpacity="0.75" strokeWidth="1.2" />
            </>
          )}
          <path d="M31 96H49M71 96H89" stroke="#CBD5E1" strokeOpacity="0.55" strokeWidth="1.2" />
        </svg>
      );
    case 'oxford_shirt':
    case 'overshirt':
      return (
        <svg viewBox="0 0 120 120" className="h-32 w-32 drop-shadow-[0_18px_28px_rgba(0,0,0,0.6)]" fill="none">
          {strokeGrad}
          <path d="M44 18L22 30L16 74L30 77L35 45V102H85V45L90 77L104 74L98 30L76 18C70 25 50 25 44 18Z" fill={`url(#garmentFill-${variant})`} stroke={`url(#garmentStroke-${variant})`} strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M60 24V102" stroke={`url(#garmentStroke-${variant})`} strokeWidth={variant === 'overshirt' ? '2' : '1.2'} />
          <path d="M44 18L55 32L60 24L65 32L76 18" stroke={`url(#garmentStroke-${variant})`} strokeWidth="1.2" />
          <rect x="42" y="45" width="12" height="13" rx="1" stroke="#94A3B8" strokeOpacity="0.65" strokeWidth="1.1" />
          {variant === 'overshirt' && (
            <rect x="66" y="45" width="12" height="13" rx="1" stroke="#00A3FF" strokeOpacity="0.75" strokeWidth="1.1" />
          )}
        </svg>
      );
    case 'panjabi_navy':
      return (
        <svg viewBox="0 0 120 120" className="h-32 w-32 drop-shadow-[0_18px_28px_rgba(0,0,0,0.6)]" fill="none">
          {strokeGrad}
          <path d="M47 16H73L98 31L103 77L89 80L84 48V106H36V48L31 80L17 77L22 31L47 16Z" fill={`url(#garmentFill-${variant})`} stroke={`url(#garmentStroke-${variant})`} strokeWidth="1.6" strokeLinejoin="round" />
          <rect x="57" y="16" width="6" height="36" rx="1" stroke="#00A3FF" strokeOpacity="0.85" strokeWidth="1.2" />
          <path d="M51 22H69" stroke="#E2E8F0" strokeOpacity="0.6" strokeWidth="1.2" />
          <circle cx="60" cy="27" r="1.2" fill="#E2E8F0" />
          <circle cx="60" cy="35" r="1.2" fill="#E2E8F0" />
          <circle cx="60" cy="43" r="1.2" fill="#E2E8F0" />
          <path d="M36 96L42 106M84 96L78 106" stroke="#94A3B8" strokeOpacity="0.5" strokeWidth="1.1" />
        </svg>
      );
    case 'signet_wallet':
      return (
        <svg viewBox="0 0 120 120" className="h-32 w-32 drop-shadow-[0_18px_28px_rgba(0,0,0,0.6)]" fill="none">
          {strokeGrad}
          <rect x="18" y="34" width="84" height="54" rx="7" fill={`url(#garmentFill-${variant})`} stroke={`url(#garmentStroke-${variant})`} strokeWidth="1.7" />
          <path d="M26 42H94V80H26V42Z" stroke="#94A3B8" strokeOpacity="0.28" strokeDasharray="3 3" strokeWidth="1" />
          <rect x="64" y="54" width="38" height="14" rx="3" fill="#0B152A" stroke="#00A3FF" strokeOpacity="0.7" strokeWidth="1.2" />
          <circle cx="72" cy="61" r="2.2" fill="#E2E8F0" />
        </svg>
      );
  }
}

/**
 * Wraps product photography & studio garment plates with Studio Lighting polish:
 * contrast-[1.04] saturate-[1.06], soft inner rim ring, bottom vignette,
 * and dynamic specular sheen sweep on hover or scroll-into-view.
 */
export function StudioGarmentPlate({
  src,
  alt,
  variant = 'overcoat',
  className = '',
  imageClassName = '',
  ambientDelay = '0s',
  eager = false,
  highPriority = false,
}: StudioGarmentPlateProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    setImgFailed(false);
    if (imgRef.current && imgRef.current.complete && imgRef.current.naturalWidth > 0) {
      setIsLoaded(true);
    } else {
      setIsLoaded(false);
    }
  }, [src]);

  const delayStyle = { '--sheen-delay': ambientDelay } as CSSProperties;

  if (src && !imgFailed) {
    return (
      <div
        className={`relative overflow-hidden bg-[#0E1729] ring-1 ring-inset ring-white/25 dark:ring-white/20 ${className}`}
      >
        <AnimatePresence>
          {!isLoaded && (
            <motion.div
              key="img-skeleton"
              initial={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
              className="pointer-events-none absolute inset-0 z-[2] bg-gradient-to-br from-[#13203A] via-[#0E1729] to-[#0A1120] overflow-hidden"
              aria-hidden="true"
            >
              <div className="h-full w-full animate-pulse bg-gradient-to-r from-transparent via-white/[0.06] to-transparent" />
            </motion.div>
          )}
        </AnimatePresence>
        <img
          ref={imgRef}
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          fetchPriority={highPriority ? 'high' : 'auto'}
          onLoad={() => setIsLoaded(true)}
          onError={() => setImgFailed(true)}
          className={`h-full w-full object-cover object-center contrast-[1.04] saturate-[1.06] transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            isLoaded ? 'opacity-100 scale-100' : 'opacity-0 scale-[1.035]'
          } ${imageClassName}`}
        />
        {/* Studio bottom vignette for depth */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/55 via-transparent to-white/[0.04]" />
        {/* Hover specular glare boost */}
        <span className="studio-sheen" aria-hidden="true" />
        {/* Continuous smooth repeating studio spotlight sweep */}
        <span
          className="studio-sheen-ambient"
          style={delayStyle}
          aria-hidden="true"
        />
      </div>
    );
  }

  const style = VARIANT_STYLES[variant];

  return (
    <div
      className={`relative flex flex-col items-center justify-center overflow-hidden bg-gradient-to-br ${style.glow} ring-1 ring-inset ring-white/25 dark:ring-white/20 ${className}`}
      role="img"
      aria-label={alt}
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_38%,rgba(0,163,255,0.18),transparent_62%)]" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/55 via-transparent to-white/[0.05]" />
      <div className="pointer-events-none absolute inset-x-6 bottom-5 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent" />
      <span className="studio-sheen" aria-hidden="true" />
      <span
        className="studio-sheen-ambient"
        style={delayStyle}
        aria-hidden="true"
      />
      <div className="relative z-10 flex flex-col items-center gap-3 transition-transform duration-500 group-hover:scale-105">
        <GarmentSilhouette variant={variant} />
        <div className="text-center">
          <p className="text-[11px] font-medium text-slate-300/85">
            {style.code} · {style.subtitle}
          </p>
        </div>
      </div>
    </div>
  );
}
