import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowUpRight, Move, RotateCcw, SunMedium } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { SHOWROOM_IMAGE, formatBdt } from '../data/products';
import type { Product } from '../types/store';
import { StudioGarmentPlate } from './StudioGarmentPlate';

interface VirtualShowroomSectionProps {
  products: Product[];
  onInspectProduct: (product: Product) => void;
}

type LightingMood = 'cobalt' | 'silver' | 'obsidian';

const MOODS: {
  id: LightingMood;
  label: string;
  overlayClass: string;
}[] = [
  {
    id: 'cobalt',
    label: 'নীল আলো',
    overlayClass: 'bg-gradient-to-t from-[#060B19]/42 via-[#0052CC]/10 to-transparent',
  },
  {
    id: 'silver',
    label: 'সাদা আলো',
    overlayClass: 'bg-gradient-to-t from-[#0F172A]/28 via-transparent to-white/10',
  },
  {
    id: 'obsidian',
    label: 'ডিম লাইট',
    overlayClass: 'bg-gradient-to-t from-black/70 via-slate-950/28 to-black/32',
  },
];

export function VirtualShowroomSection({
  products,
  onInspectProduct,
}: VirtualShowroomSectionProps) {
  const [mood, setMood] = useState<LightingMood>('cobalt');
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStart = useRef({ x: 0, y: 0, originX: 0, originY: 0 });
  const sectionRef = useRef<HTMLDivElement>(null);
  const outerRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: outerRef,
    offset: ['start end', 'end start'],
  });
  const frameY = useTransform(scrollYProgress, [0, 0.5, 1], [32, 0, -20]);
  const frameScale = useTransform(scrollYProgress, [0, 0.45, 1], [0.96, 1, 0.99]);

  const clamp = (val: number, min: number, max: number) => Math.max(min, Math.min(max, val));

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      const container = sectionRef.current;
      if (!container || !container.contains(document.activeElement)) return;
      const step = 18;
      if (e.key === 'ArrowLeft' || e.key.toLowerCase() === 'a') {
        e.preventDefault();
        setPan((prev) => ({ ...prev, x: clamp(prev.x + step, -70, 70) }));
      } else if (e.key === 'ArrowRight' || e.key.toLowerCase() === 'd') {
        e.preventDefault();
        setPan((prev) => ({ ...prev, x: clamp(prev.x - step, -70, 70) }));
      } else if (e.key === 'ArrowUp' || e.key.toLowerCase() === 'w') {
        e.preventDefault();
        setPan((prev) => ({ ...prev, y: clamp(prev.y + step, -32, 32) }));
      } else if (e.key === 'ArrowDown' || e.key.toLowerCase() === 's') {
        e.preventDefault();
        setPan((prev) => ({ ...prev, y: clamp(prev.y - step, -32, 32) }));
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  const currentMood = MOODS.find((m) => m.id === mood) ?? MOODS[0];

  const SHOWROOM_SPOTS = [
    { id: 'spot-1', xPercent: 13, yPercent: 52 },
    { id: 'spot-2', xPercent: 25, yPercent: 50 },
    { id: 'spot-3', xPercent: 50, yPercent: 62 },
    { id: 'spot-4', xPercent: 87, yPercent: 53 },
  ];

  const hotspotProducts = products.slice(0, SHOWROOM_SPOTS.length).map((product, index) => ({
    hotspot: {
      id: `${SHOWROOM_SPOTS[index].id}-${product.id}`,
      productId: product.id,
      label: product.name,
      xPercent: SHOWROOM_SPOTS[index].xPercent,
      yPercent: SHOWROOM_SPOTS[index].yPercent,
    },
    product,
  }));

  return (
    <section
      ref={outerRef}
      id="showroom"
      className="relative border-t border-slate-200 bg-[#F1F5F9] py-16 transition-colors duration-300 dark:border-white/10 dark:bg-[#050A16] sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5 }}
          className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between"
        >
          <div>
            <p className="text-xs font-semibold text-[#0052CC] dark:text-[#7DD3FC]">
              ঈশ্বরগঞ্জ, তারুন্দিয়া, ময়মনসিংহ
            </p>
            <h2 className="mt-1 font-display text-3xl sm:text-4xl font-bold leading-[1.35] text-[#0F172A] dark:text-white">
              আমাদের শোরুম
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 mr-1 text-xs font-medium text-slate-600 dark:text-slate-400">
              <SunMedium className="h-3.5 w-3.5" />
              আলো
            </span>
            {MOODS.map((item) => {
              const active = mood === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setMood(item.id)}
                  className={`h-9 rounded-lg border px-3 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'border-[#0052CC] bg-[#0052CC] text-white dark:border-[#00A3FF]/70 dark:bg-[#0052CC]/45'
                      : 'border-slate-300 bg-white text-slate-700 hover:border-slate-400 dark:border-white/12 dark:bg-white/5 dark:text-slate-300 dark:hover:border-white/30 dark:hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => setPan({ x: 0, y: 0 })}
              aria-label="ভিউ রিসেট করুন"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-700 hover:border-slate-400 dark:border-white/12 dark:bg-white/5 dark:text-slate-300 dark:hover:border-white/35 dark:hover:text-white cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>
        </motion.div>

        {/* Interactive Showroom Canvas */}
        <motion.div
          ref={sectionRef}
          tabIndex={0}
          style={{ y: frameY, scale: frameScale }}
          onPointerDown={(e) => {
            if ((e.target as HTMLElement).closest('button')) return;
            setIsDragging(true);
            dragStart.current = { x: e.clientX, y: e.clientY, originX: pan.x, originY: pan.y };
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            if (!isDragging) return;
            const dx = e.clientX - dragStart.current.x;
            const dy = e.clientY - dragStart.current.y;
            setPan({
              x: clamp(dragStart.current.originX + dx * 0.45, -70, 70),
              y: clamp(dragStart.current.originY + dy * 0.3, -32, 32),
            });
          }}
          onPointerUp={() => setIsDragging(false)}
          onPointerCancel={() => setIsDragging(false)}
          className={`relative mt-7 aspect-[16/9] w-full overflow-hidden rounded-2xl glass-panel focus:outline-none focus:ring-2 focus:ring-[#00A3FF] select-none ${
            isDragging ? 'cursor-grabbing' : 'cursor-grab'
          }`}
        >
          <motion.div
            animate={{ x: pan.x, y: pan.y, scale: 1.12 }}
            transition={{ type: 'spring', stiffness: 120, damping: 24, mass: 0.7 }}
            className="relative h-full w-full"
          >
            <img
              src={SHOWROOM_IMAGE}
              alt="MAN'S FASHION শোরুম — ঈশ্বরগঞ্জ, তারুন্দিয়া, ময়মনসিংহ"
              referrerPolicy="no-referrer"
              loading="lazy"
              decoding="async"
              draggable={false}
              className="h-full w-full object-cover object-center contrast-[1.03] saturate-[1.04]"
            />
            <div
              className={`pointer-events-none absolute inset-0 transition-colors duration-500 ${currentMood.overlayClass}`}
            />

            {hotspotProducts.map(({ hotspot, product }) => (
              <button
                key={hotspot.id}
                type="button"
                onClick={() => onInspectProduct(product)}
                style={{ left: `${hotspot.xPercent}%`, top: `${hotspot.yPercent}%` }}
                className="absolute -translate-x-1/2 -translate-y-1/2 flex items-center gap-2 rounded-xl border border-white/25 bg-[#060B19]/80 px-2.5 py-1.5 backdrop-blur-md transition-all hover:scale-105 hover:border-[#00A3FF] hover:bg-[#0052CC]/80 cursor-pointer"
              >
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-gradient-to-br from-[#0052CC] to-[#00A3FF] text-[10px] font-bold text-white shadow-[0_0_12px_rgba(0,163,255,0.8)]">
                  +
                </span>
                <span className="hidden sm:inline text-xs font-semibold text-white whitespace-nowrap">
                  {hotspot.label}
                </span>
              </button>
            ))}
          </motion.div>

          <div className="pointer-events-none absolute bottom-4 left-4 inline-flex items-center gap-2 rounded-lg border border-white/20 bg-[#060B19]/75 px-3 py-1.5 text-xs font-medium text-slate-100 backdrop-blur-md">
            <Move className="h-3.5 w-3.5 text-[#00A3FF]" />
            টেনে এপাশ-ওপাশ দেখুন
          </div>
        </motion.div>

        {/* Quick Index with Studio Previews */}
        {hotspotProducts.length > 0 && (
          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {hotspotProducts.map(({ hotspot, product }, idx) => (
              <button
                key={`index-${hotspot.id}`}
                type="button"
                onClick={() => onInspectProduct(product)}
                style={{ '--sheen-delay': `${idx * 0.75}s` } as React.CSSProperties}
                className="group relative flex items-center gap-3 rounded-xl glass-panel card-ambient-light p-2.5 pr-3.5 text-left transition-all hover:-translate-y-0.5 hover:border-[#0052CC]/50 dark:hover:border-[#00A3FF]/50 cursor-pointer"
              >
                <span className="card-ambient-sweep" aria-hidden="true" />
                <StudioGarmentPlate
                  src={product.image}
                  alt={product.name}
                  variant={product.plateVariant}
                  ambientDelay={`${idx * 0.75}s`}
                  className="relative z-10 h-14 w-16 shrink-0 rounded-lg"
                />
                <div className="relative z-10 min-w-0 flex-1">
                  <p className="truncate py-1 text-sm font-semibold leading-[1.5] text-[#0F172A] dark:text-slate-100 group-hover:text-[#0052CC] dark:group-hover:text-[#7DD3FC] transition-colors">
                    {product.name}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    {formatBdt(product.price)} · {product.categoryLabel}
                  </p>
                </div>
                <ArrowUpRight className="relative z-10 h-4 w-4 shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#0052CC] dark:group-hover:text-[#00A3FF]" />
              </button>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
