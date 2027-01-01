import {
  AnimatePresence,
  motion,
  useScroll,
  useTransform,
} from 'framer-motion';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Truck,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { HERO_CAMPAIGN_IMAGE, formatBdt } from '../data/products';
import { getDiscountPercent } from '../services/googleSheets';
import type { Product } from '../types/store';
import { MagneticButton } from './MagneticButton';

interface HeroSectionProps {
  featuredProducts: Product[];
  onExplore: () => void;
  onNewArrivals: () => void;
  onQuickViewProduct: (product: Product) => void;
}

const TRUST_ITEMS = [
  {
    icon: ShieldCheck,
    title: 'হাতে পেয়ে টাকা দিন',
    subtitle: 'পার্সেল খুলে দেখে দাম পরিশোধ',
  },
  {
    icon: Truck,
    title: '৳80 ডেলিভারি চার্জ',
    subtitle: 'ঈশ্বরগঞ্জের ভেতরে ১–২ দিনে',
  },
  {
    icon: RefreshCw,
    title: '৭ দিনে সাইজ বদল',
    subtitle: 'ছোট-বড় হলে সহজেই বদলে দেব',
  },
  {
    icon: Sparkles,
    title: 'মানসম্মত কাপড় ও সেলাই',
    subtitle: 'প্রতিটি পোশাক দেখে প্যাক করা হয়',
  },
];

export function HeroSection({
  featuredProducts,
  onExplore,
  onNewArrivals,
  onQuickViewProduct,
}: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const slides = [
    {
      id: 'campaign',
      title: 'পছন্দের পোশাক, হাতের নাগালে',
      subtitle: 'নতুন ডিজাইন · স্টকে আছে · দ্রুত ডেলিভারি',
      price: null as number | null,
      oldPrice: undefined as number | undefined,
      image: HERO_CAMPAIGN_IMAGE,
      product: featuredProducts[0] as Product | undefined,
    },
    ...featuredProducts.filter((p) => Boolean(p.image)).map((p) => ({
      id: p.id,
      title: p.name,
      subtitle: `${p.categoryLabel} · ${p.fitTag}`,
      price: p.price,
      oldPrice: p.oldPrice,
      image: p.image as string,
      product: p as Product | undefined,
    })),
  ];

  useEffect(() => {
    if (activeIndex >= slides.length) {
      setActiveIndex(0);
    }
  }, [activeIndex, slides.length]);

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [slides.length]);

  useEffect(() => {
    if (slides.length <= 1) return;
    const nextSlide = slides[(activeIndex + 1) % slides.length];
    if (nextSlide?.image) {
      const preload = new Image();
      preload.decoding = 'async';
      preload.src = nextSlide.image;
    }
  }, [activeIndex, slides]);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });
  const imageScale = useTransform(scrollYProgress, [0, 1], [1, 1.08]);
  const imageY = useTransform(scrollYProgress, [0, 1], ['0%', '10%']);
  const captionOpacity = useTransform(scrollYProgress, [0, 0.82], [1, 0]);
  const captionY = useTransform(scrollYProgress, [0, 1], [0, -24]);

  const current = slides[activeIndex] ?? slides[0];
  const currentDiscount =
    current.price !== null ? getDiscountPercent(current.price, current.oldPrice) : null;

  const goPrev = () => setActiveIndex((prev) => (prev - 1 + slides.length) % slides.length);
  const goNext = () => setActiveIndex((prev) => (prev + 1) % slides.length);

  return (
    <section
      ref={sectionRef}
      id="top"
      className="relative overflow-hidden border-b border-slate-200 dark:border-white/10"
    >
      {/* Photo-First Campaign Frame */}
      <div className="group/hero relative h-[66svh] min-h-[430px] max-h-[670px] w-full overflow-hidden bg-[#060B19]">
        <motion.div
          style={{ scale: imageScale, y: imageY }}
          className="relative h-full w-full"
        >
          <AnimatePresence mode="wait">
            <motion.button
              key={current.id}
              type="button"
              onClick={() => {
                if (current.product) {
                  onQuickViewProduct(current.product);
                } else {
                  onExplore();
                }
              }}
              initial={{ opacity: 0, scale: 1.05 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.99 }}
              transition={{ duration: 0.72, ease: [0.16, 1, 0.3, 1] }}
              className="absolute inset-0 h-full w-full cursor-pointer text-left focus:outline-none"
              aria-label={`${current.title} দেখুন`}
            >
              <img
                src={current.image}
                alt={current.title}
                referrerPolicy="no-referrer"
                loading="eager"
                decoding={current.id === 'campaign' ? 'sync' : 'async'}
                fetchPriority={current.id === 'campaign' ? 'high' : 'auto'}
                className={`h-full w-full object-cover contrast-[1.05] saturate-[1.08] ${
                  current.id === 'campaign' ? 'object-top' : 'object-center'
                }`}
              />
            </motion.button>
          </AnimatePresence>
        </motion.div>

        {/* Measured scrim for crisp contrast in both themes */}
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#060B19]/92 via-[#060B19]/35 to-[#060B19]/22"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-y-0 left-0 w-2/3 bg-gradient-to-r from-[#060B19]/70 via-[#060B19]/25 to-transparent"
          aria-hidden="true"
        />

        {/* Slide Arrows (desktop hover / always subtle) */}
        {slides.length > 1 && (
          <>
            <button
              type="button"
              onClick={goPrev}
              aria-label="আগের স্লাইড"
              className="hidden sm:inline-flex absolute left-4 lg:left-6 top-1/2 -translate-y-1/2 z-20 h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-[#060B19]/55 text-white backdrop-blur-md opacity-70 hover:opacity-100 hover:border-white/45 hover:bg-[#060B19]/80 transition-all cursor-pointer"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="পরের স্লাইড"
              className="hidden sm:inline-flex absolute right-4 lg:right-6 top-1/2 -translate-y-1/2 z-20 h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-[#060B19]/55 text-white backdrop-blur-md opacity-70 hover:opacity-100 hover:border-white/45 hover:bg-[#060B19]/80 transition-all cursor-pointer"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </>
        )}

        {/* Overlay Caption & CTA */}
        <motion.div
          style={{ opacity: captionOpacity, y: captionY }}
          className="pointer-events-none absolute inset-x-0 bottom-0 z-10 mx-auto flex max-w-7xl flex-col gap-5 px-4 pb-8 sm:px-6 sm:pb-12 lg:flex-row lg:items-end lg:justify-between lg:px-8"
        >
          <div className="pointer-events-auto max-w-2xl">
            <AnimatePresence mode="wait">
              <motion.div
                key={`copy-${current.id}`}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
              >
                <p className="text-xs sm:text-sm font-medium text-[#7DD3FC]">
                  {current.subtitle}
                </p>
                <h1 className="mt-2 font-display text-[clamp(1.9rem,4.6vw,3.5rem)] font-bold leading-[1.35] hero-overlay-text">
                  {current.title}
                </h1>
                {current.price !== null && (
                  <div className="mt-2.5 flex flex-wrap items-baseline gap-3">
                    <span className="font-display text-2xl font-bold text-white tabular-nums">
                      {formatBdt(current.price)}
                    </span>
                    {currentDiscount !== null && current.oldPrice && (
                      <>
                        <span className="text-base text-slate-300/80 line-through tabular-nums">
                          {formatBdt(current.oldPrice)}
                        </span>
                        <span className="text-xs font-bold text-[#7DD3FC] tabular-nums">
                          {currentDiscount}% ছাড়
                        </span>
                      </>
                    )}
                  </div>
                )}
              </motion.div>
            </AnimatePresence>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <MagneticButton strength={0.2}>
                <motion.button
                  type="button"
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={current.id !== 'campaign' && current.product ? () => onQuickViewProduct(current.product!) : onNewArrivals}
                  className="royal-btn inline-flex h-11 sm:h-12 items-center gap-2 rounded-xl px-6 text-sm font-semibold text-white cursor-pointer whitespace-nowrap"
                >
                  {current.id !== 'campaign' ? 'এখনই অর্ডার করুন' : 'নতুন কালেকশন দেখুন'}
                  <ArrowRight className="h-4 w-4" />
                </motion.button>
              </MagneticButton>
              <MagneticButton strength={0.18}>
                <motion.button
                  type="button"
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={onExplore}
                  className="inline-flex h-11 sm:h-12 items-center rounded-xl border border-white/30 bg-white/10 backdrop-blur-md px-5 text-sm font-semibold text-white hover:bg-white/20 cursor-pointer whitespace-nowrap transition-colors"
                >
                  সব পোশাক
                </motion.button>
              </MagneticButton>
            </div>
          </div>

          {/* Slide Indicators */}
          {slides.length > 1 && (
            <div className="pointer-events-auto flex items-center gap-2">
              {slides.map((slide, i) => {
                const active = i === activeIndex;
                return (
                  <button
                    key={`dot-${slide.id}`}
                    type="button"
                    onClick={() => setActiveIndex(i)}
                    aria-label={`${slide.title} স্লাইড`}
                    className={`relative h-1.5 overflow-hidden rounded-full transition-all duration-300 cursor-pointer ${
                      active ? 'w-11 bg-white/30' : 'w-3 bg-white/25 hover:bg-white/50'
                    }`}
                  >
                    {active && (
                      <motion.span
                        key={`bar-${activeIndex}`}
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: 1 }}
                        transition={{ duration: 4.5, ease: 'linear' }}
                        className="absolute inset-0 origin-left rounded-full bg-gradient-to-r from-[#0052CC] to-[#00A3FF]"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </motion.div>
      </div>

      {/* Store Trust Strip */}
      <div className="border-t border-slate-200/80 bg-white dark:border-white/10 dark:bg-[#081022]">
        <div className="mx-auto grid max-w-7xl grid-cols-2 divide-x divide-y divide-slate-200/80 dark:divide-white/10 lg:grid-cols-4 lg:divide-y-0">
          {TRUST_ITEMS.map(({ icon: Icon, title, subtitle }) => (
            <div
              key={title}
              className="flex items-start sm:items-center gap-2.5 sm:gap-3 px-3.5 py-3.5 sm:px-6 sm:py-5"
            >
              <div className="flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-xl bg-[#0052CC]/10 text-[#0052CC] dark:bg-[#00A3FF]/15 dark:text-[#7DD3FC]">
                <Icon className="h-4 w-4 sm:h-5 sm:w-5" />
              </div>
              <div className="min-w-0">
                <p className="font-display text-xs sm:text-sm font-semibold leading-[1.35] text-[#0F172A] dark:text-white">
                  {title}
                </p>
                <p className="mt-0.5 text-[11px] sm:text-xs leading-[1.4] text-slate-500 dark:text-slate-400">
                  {subtitle}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
