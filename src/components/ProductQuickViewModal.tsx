import { AnimatePresence, motion } from 'framer-motion';
import { Ruler, ShieldCheck, ShoppingBag, Star, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { WHATSAPP_NUMBER, formatBdt } from '../data/products';
import { getDiscountPercent } from '../services/googleSheets';
import type { Product, SizeOption } from '../types/store';
import { LiquidHeartButton } from './LiquidHeartButton';
import { StudioGarmentPlate } from './StudioGarmentPlate';
import { WhatsAppIcon } from './WhatsAppIcon';

interface ProductQuickViewModalProps {
  product: Product | null;
  originPoint?: { x: number; y: number } | null;
  isWishlisted: boolean;
  onClose: () => void;
  onToggleWishlist: (productId: string) => void;
  onAddToCart: (product: Product, size: SizeOption, sourceRect?: DOMRect | null) => void;
  onOrderNow: (product: Product, size: SizeOption) => void;
  onOpenSizeGuide?: () => void;
}

export function ProductQuickViewModal({
  product,
  originPoint,
  isWishlisted,
  onClose,
  onToggleWishlist,
  onAddToCart,
  onOrderNow,
  onOpenSizeGuide,
}: ProductQuickViewModalProps) {
  const [selectedSize, setSelectedSize] = useState<SizeOption>('M');
  const previewRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (product) {
      setSelectedSize(product.sizes[0] ?? 'M');
    }
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [product, onClose]);

  const discountPct = product ? getDiscountPercent(product.price, product.oldPrice) : null;
  const savingsAmount =
    product && product.oldPrice && product.oldPrice > product.price
      ? product.oldPrice - product.price
      : 0;
  const isSoldOut = product ? !product.inStock : false;
  const whatsappInquiryUrl = product
    ? `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
        `আসসালামু আলাইকুম, "${product.name}" (সাইজ: ${selectedSize}, মূল্য: ${formatBdt(
          product.price,
        )}) সম্পর্কে জানতে চাই।`,
      )}`
    : '';

  return (
    <AnimatePresence>
      {product && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="quickview-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-950/65 backdrop-blur-md"
          />

          <motion.div
            initial={{
              opacity: 0,
              scale: originPoint ? 0.82 : 0.94,
              x:
                originPoint && typeof window !== 'undefined'
                  ? Math.max(-220, Math.min(220, (originPoint.x - window.innerWidth / 2) * 0.45))
                  : 0,
              y:
                originPoint && typeof window !== 'undefined'
                  ? Math.max(-180, Math.min(180, (originPoint.y - window.innerHeight / 2) * 0.45))
                  : 18,
            }}
            animate={{ opacity: 1, scale: 1, x: 0, y: 0 }}
            exit={{
              opacity: 0,
              scale: originPoint ? 0.88 : 0.95,
              y: 12,
            }}
            transition={{ type: 'spring', stiffness: 330, damping: 28 }}
            className="relative z-10 grid w-full max-w-4xl overflow-hidden rounded-2xl glass-panel shadow-[0_32px_90px_-16px_rgba(0,0,0,0.65)] md:grid-cols-12 max-h-[90vh]"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="পণ্যের বিস্তারিত বন্ধ করুন"
              className="absolute top-4 right-4 z-20 inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white/85 text-slate-700 hover:text-[#0F172A] dark:border-white/15 dark:bg-[#060B19]/80 dark:text-slate-200 dark:hover:border-white/35 dark:hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            {/* Studio-Lit Preview */}
            <div
              ref={previewRef}
              className="group relative flex aspect-[4/3] w-full items-stretch bg-[#0E1729] md:col-span-6 md:aspect-auto md:min-h-[420px]"
            >
              <StudioGarmentPlate
                src={product.image}
                alt={product.name}
                variant={product.plateVariant}
                className={`h-full w-full ${isSoldOut ? 'opacity-70 grayscale-[0.25]' : ''}`}
              />
              <div className="pointer-events-none absolute top-4 left-4 z-10 flex flex-wrap items-center gap-1.5">
                {isSoldOut ? (
                  <span className="rounded-lg border border-white/25 bg-slate-900/85 px-2.5 py-1 text-xs font-semibold text-slate-100 backdrop-blur-md">
                    স্টক শেষ
                  </span>
                ) : (
                  <>
                    {discountPct !== null && (
                      <span className="rounded-lg border border-[#7DD3FC]/45 bg-gradient-to-r from-[#0052CC]/90 to-[#0077E6]/90 px-2.5 py-1 text-xs font-bold text-white shadow-[0_6px_16px_-6px_rgba(0,119,230,0.75)] backdrop-blur-md tabular-nums">
                        -{discountPct}%
                      </span>
                    )}
                    {product.badge && (
                      <span className="rounded-lg border border-white/25 bg-[#060B19]/75 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur-md">
                        {product.badge}
                      </span>
                    )}
                  </>
                )}
              </div>
            </div>

            {/* Purchase Details */}
            <div className="flex flex-col overflow-y-auto p-6 sm:p-7 md:col-span-6">
              <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span className="font-medium">{product.fitTag}</span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 text-[#0F172A] dark:text-slate-200 tabular-nums">
                  <Star className="h-3.5 w-3.5 fill-[#0077E6] text-[#0077E6] dark:fill-[#00A3FF] dark:text-[#00A3FF]" />
                  {product.rating.toFixed(1)} ({product.reviewsCount})
                </span>
              </div>

              <h3
                id="quickview-title"
                className="mt-2 pr-8 font-display text-2xl font-bold leading-[1.4] text-[#0F172A] dark:text-white"
              >
                {product.name}
              </h3>

              <div className="mt-3 flex items-baseline gap-3">
                <span className="font-display text-2xl font-bold text-[#0F172A] dark:text-white tabular-nums">
                  {formatBdt(product.price)}
                </span>
                {discountPct !== null && product.oldPrice && (
                  <>
                    <span className="text-base text-slate-400 dark:text-slate-500 line-through tabular-nums">
                      {formatBdt(product.oldPrice)}
                    </span>
                    <span className="text-xs font-bold text-[#0052CC] dark:text-[#7DD3FC] tabular-nums">
                      ছাড় {discountPct}% · {formatBdt(savingsAmount)} সাশ্রয়
                    </span>
                  </>
                )}
              </div>

              <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {product.description}
              </p>

              <div className="mt-5 space-y-2 border-y border-slate-200 dark:border-white/10 py-4 text-xs">
                <div className="flex justify-between gap-4">
                  <span className="text-slate-500 dark:text-slate-400">কাপড়</span>
                  <span className="text-right font-medium text-[#0F172A] dark:text-slate-100">
                    {product.fabric}
                  </span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-slate-500 dark:text-slate-400">ফিট</span>
                  <span className="text-right font-medium text-[#0F172A] dark:text-slate-100">
                    {product.fit}
                  </span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-slate-500 dark:text-slate-400">রং</span>
                  <span className="text-right font-medium text-[#0F172A] dark:text-slate-100">
                    {product.colorway}
                  </span>
                </div>
              </div>

              <div className="mt-5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2.5">
                    <span className="font-semibold text-[#0F172A] dark:text-slate-200">
                      {isSoldOut ? 'স্টক অবস্থা' : 'সাইজ নির্বাচন করুন'}
                    </span>
                    {onOpenSizeGuide && (
                      <button
                        type="button"
                        onClick={onOpenSizeGuide}
                        className="inline-flex items-center gap-1 font-semibold text-[#0052CC] underline-offset-2 hover:underline dark:text-[#7DD3FC] cursor-pointer"
                      >
                        <Ruler className="h-3.5 w-3.5" />
                        সাইজ চার্ট
                      </button>
                    )}
                  </div>
                  <span className="text-slate-500 dark:text-slate-400">
                    {isSoldOut ? 'বর্তমানে স্টকে নেই' : `সিলেক্ট করা সাইজ: ${selectedSize}`}
                  </span>
                </div>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {product.sizes.map((size) => {
                    const active = selectedSize === size && !isSoldOut;
                    return (
                      <button
                        key={size}
                        type="button"
                        disabled={isSoldOut}
                        onClick={() => setSelectedSize(size)}
                        className={`relative h-10 min-w-[50px] rounded-xl border px-3.5 text-sm font-semibold transition-colors ${
                          isSoldOut
                            ? 'cursor-not-allowed border-slate-200/70 bg-slate-100/60 text-slate-400 dark:border-white/10 dark:bg-white/[0.02] dark:text-slate-500'
                            : active
                              ? 'cursor-pointer border-transparent text-white'
                              : 'cursor-pointer border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-400 dark:border-white/15 dark:bg-white/5 dark:text-slate-300 dark:hover:border-white/35 dark:hover:text-white'
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="quickview-size-pill"
                            transition={{ type: 'spring', stiffness: 460, damping: 32 }}
                            className="absolute inset-0 rounded-xl bg-[#0052CC] dark:bg-[#0077E6] shadow-[0_6px_18px_-6px_rgba(0,82,204,0.6)]"
                          />
                        )}
                        <span className="relative z-10">{size}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
                {isSoldOut ? (
                  <button
                    type="button"
                    disabled
                    className="flex h-12 flex-1 items-center justify-center rounded-xl border border-slate-200 bg-slate-100 px-5 text-sm font-semibold text-slate-500 dark:border-white/10 dark:bg-white/5 dark:text-slate-400 cursor-not-allowed whitespace-nowrap"
                  >
                    স্টক শেষ
                  </button>
                ) : (
                  <>
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.98 }}
                      onClick={() => onOrderNow(product, selectedSize)}
                      className="royal-btn flex h-12 flex-1 items-center justify-center rounded-xl px-5 text-sm font-semibold text-white cursor-pointer whitespace-nowrap"
                    >
                      এখনই অর্ডার করুন
                    </motion.button>
                    <button
                      type="button"
                      onClick={() =>
                        onAddToCart(
                          product,
                          selectedSize,
                          previewRef.current?.getBoundingClientRect() ?? null,
                        )
                      }
                      className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 text-sm font-semibold text-[#0F172A] hover:bg-slate-50 dark:border-white/15 dark:bg-white/5 dark:text-slate-100 dark:hover:border-white/35 dark:hover:bg-white/10 cursor-pointer whitespace-nowrap"
                    >
                      <ShoppingBag className="h-4 w-4" />
                      ব্যাগে যোগ করুন
                    </button>
                  </>
                )}
                <LiquidHeartButton
                  active={isWishlisted}
                  onToggle={() => onToggleWishlist(product.id)}
                  ariaLabel={isWishlisted ? 'পছন্দের তালিকা থেকে সরান' : 'পছন্দের তালিকায় যুক্ত করুন'}
                  sizeClass="h-5 w-5"
                  className={`h-12 w-12 shrink-0 rounded-xl border transition-colors ${
                    isWishlisted
                      ? 'border-rose-400/70 bg-rose-500/10 text-rose-500 dark:border-rose-400/60 dark:bg-rose-500/15'
                      : 'border-slate-300 bg-white text-slate-600 hover:text-[#0F172A] dark:border-white/15 dark:bg-white/5 dark:text-slate-300 dark:hover:border-white/35 dark:hover:text-white'
                  }`}
                />
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/80 pt-3.5 text-xs dark:border-white/10">
                <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-[#0052CC] dark:text-[#00A3FF]" />
                  <span>আগে কোনো টাকা লাগবে না — হাতে পেয়ে দেখে দাম দিন।</span>
                </div>
                <a
                  href={whatsappInquiryUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-semibold text-[#15803d] hover:underline dark:text-[#4ade80]"
                >
                  <WhatsAppIcon className="h-3.5 w-3.5 text-[#25D366]" />
                  WhatsApp-এ জিজ্ঞাসা করুন
                </a>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
