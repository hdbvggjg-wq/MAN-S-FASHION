import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Check, Minus, Plus, ShieldCheck, ShoppingBag, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { DELIVERY_FEES, formatBdt } from '../data/products';
import { getDiscountPercent } from '../services/googleSheets';
import type { DeliveryArea, Product, SizeOption } from '../types/store';
import { StudioGarmentPlate } from './StudioGarmentPlate';

interface OrderPopupModalProps {
  product: Product | null;
  initialSize: SizeOption | null;
  onClose: () => void;
  onConfirmToBag: (
    product: Product,
    size: SizeOption,
    quantity: number,
    sourceRect: DOMRect | null,
  ) => void;
  onDirectCheckout: (
    product: Product,
    size: SizeOption,
    quantity: number,
    area: DeliveryArea,
  ) => void;
}

export function OrderPopupModal({
  product,
  initialSize,
  onClose,
  onConfirmToBag,
  onDirectCheckout,
}: OrderPopupModalProps) {
  const [size, setSize] = useState<SizeOption>('M');
  const [quantity, setQuantity] = useState(1);
  const [area, setArea] = useState<DeliveryArea>('dhaka');
  const previewRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (product) {
      setSize(initialSize && product.sizes.includes(initialSize) ? initialSize : product.sizes[0]);
      setQuantity(1);
    }
  }, [product, initialSize]);

  useEffect(() => {
    if (!product) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [product, onClose]);

  const itemTotal = product ? product.price * quantity : 0;
  const deliveryFee = DELIVERY_FEES[area].fee;
  const discountPct = product ? getDiscountPercent(product.price, product.oldPrice) : null;
  const isSoldOut = product ? !product.inStock : false;

  return (
    <AnimatePresence>
      {product && (
        <div
          className="fixed inset-0 z-[92] flex items-end justify-center p-3 sm:items-center sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="order-popup-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-950/65 backdrop-blur-md"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 36 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 20 }}
            transition={{ type: 'spring', stiffness: 320, damping: 26 }}
            className="relative z-10 w-full max-w-md overflow-hidden rounded-2xl glass-panel p-5 sm:p-6 shadow-[0_32px_90px_-14px_rgba(0,0,0,0.75)]"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="অর্ডার পপআপ বন্ধ করুন"
              className="absolute top-4 right-4 inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-600 hover:text-[#0F172A] dark:border-white/15 dark:bg-white/5 dark:text-slate-300 dark:hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            {/* Header with Studio-lit Thumbnail */}
            <div className="flex items-center gap-3.5 pr-8">
              <div
                ref={previewRef}
                className="group h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-white/20 bg-[#0E1729] shadow-[0_8px_22px_-8px_rgba(0,119,230,0.45)]"
              >
                <StudioGarmentPlate
                  src={product.image}
                  alt={product.name}
                  variant={product.plateVariant}
                  className="h-full w-full"
                />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#0052CC] dark:text-[#7DD3FC]">
                  অপশন নির্বাচন করুন
                </p>
                <h3
                  id="order-popup-title"
                  className="mt-0.5 truncate py-0.5 font-display text-lg font-bold leading-[1.45] text-[#0F172A] dark:text-white"
                >
                  {product.name}
                </h3>
                <div className="mt-0.5 flex flex-wrap items-baseline gap-2">
                  <span className="font-display text-sm font-bold text-[#0F172A] dark:text-slate-100 tabular-nums">
                    {formatBdt(product.price)}
                  </span>
                  {discountPct !== null && product.oldPrice && (
                    <>
                      <span className="text-xs text-slate-400 dark:text-slate-500 line-through tabular-nums">
                        {formatBdt(product.oldPrice)}
                      </span>
                      <span className="rounded bg-[#0052CC]/15 px-1.5 py-0.5 text-[10px] font-bold text-[#0052CC] dark:bg-[#00A3FF]/20 dark:text-[#7DD3FC] tabular-nums">
                        -{discountPct}%
                      </span>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Size Selection */}
            <div className="mt-5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[#0F172A] dark:text-slate-200">
                  ১. সাইজ বাছাই করুন *
                </span>
                <span className="font-medium text-[#0052CC] dark:text-[#7DD3FC]">
                  সিলেক্ট করা: {size}
                </span>
              </div>
              <div className="mt-2 flex flex-wrap gap-2">
                {product.sizes.map((option) => {
                  const active = size === option;
                  return (
                    <motion.button
                      key={option}
                      type="button"
                      whileTap={{ scale: 0.94 }}
                      onClick={() => setSize(option)}
                      className={`h-10 min-w-[52px] rounded-xl border px-3.5 text-sm font-semibold transition-colors cursor-pointer ${
                        active
                          ? 'border-[#0052CC] bg-[#0052CC] text-white shadow-[0_6px_18px_-6px_rgba(0,82,204,0.6)] dark:border-[#00A3FF] dark:bg-[#0052CC]/60'
                          : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-400 dark:border-white/15 dark:bg-white/5 dark:text-slate-300 dark:hover:border-white/35 dark:hover:text-white'
                      }`}
                    >
                      {option}
                    </motion.button>
                  );
                })}
              </div>
            </div>

            {/* Quantity & Delivery Preview */}
            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <span className="block text-xs font-semibold text-[#0F172A] dark:text-slate-200">
                  ২. পরিমাণ *
                </span>
                <div className="mt-2 inline-flex h-10 w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-1.5 dark:border-white/15 dark:bg-white/5">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="পরিমাণ কমান"
                    className="inline-flex h-7 w-8 items-center justify-center rounded-lg text-slate-700 hover:bg-white dark:text-slate-200 dark:hover:bg-white/10 cursor-pointer"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="font-display text-sm font-bold text-[#0F172A] dark:text-white tabular-nums">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                    aria-label="পরিমাণ বাড়ান"
                    className="inline-flex h-7 w-8 items-center justify-center rounded-lg text-slate-700 hover:bg-white dark:text-slate-200 dark:hover:bg-white/10 cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div>
                <span className="block text-xs font-semibold text-[#0F172A] dark:text-slate-200">
                  ৩. ডেলিভারি এলাকা
                </span>
                <div className="mt-2 grid grid-cols-2 gap-1.5">
                  {(['dhaka', 'outside'] as DeliveryArea[]).map((key) => {
                    const active = area === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setArea(key)}
                        className={`h-10 rounded-xl border px-2 text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                          active
                            ? 'border-[#0052CC] bg-[#0052CC]/12 text-[#0052CC] dark:border-[#00A3FF] dark:bg-[#0052CC]/35 dark:text-white'
                            : 'border-slate-200 bg-slate-50 text-slate-600 dark:border-white/12 dark:bg-white/5 dark:text-slate-300'
                        }`}
                      >
                        {key === 'dhaka' ? 'ঈশ্বরগঞ্জ ৳80' : 'বাইরে ~৳150'}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Price Summary */}
            <div className="mt-5 space-y-1.5 rounded-xl border border-slate-200 bg-slate-50/90 p-3.5 text-xs dark:border-white/10 dark:bg-white/[0.03]">
              <div className="flex justify-between text-slate-500 dark:text-slate-400">
                <span>
                  মোট মূল্য ({quantity} &times; {formatBdt(product.price)})
                </span>
                <span className="font-semibold text-[#0F172A] dark:text-slate-100 tabular-nums">
                  {formatBdt(itemTotal)}
                </span>
              </div>
              <div className="flex justify-between text-slate-500 dark:text-slate-400">
                <span>
                  ডেলিভারি চার্জ ({area === 'dhaka' ? 'ঈশ্বরগঞ্জের ভেতরে' : 'ঈশ্বরগঞ্জের বাইরে'})
                </span>
                <span className="font-medium text-[#0F172A] dark:text-slate-200 tabular-nums">
                  {area === 'outside' ? `~${formatBdt(deliveryFee)}` : formatBdt(deliveryFee)}
                </span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-2 text-sm font-bold text-[#0F172A] dark:border-white/10 dark:text-white">
                <span>সর্বমোট (ক্যাশ অন ডেলিভারি)</span>
                <span className="font-display text-base text-[#0052CC] dark:text-[#7DD3FC] tabular-nums">
                  {formatBdt(itemTotal + deliveryFee)}
                </span>
              </div>
            </div>

            {/* Confirm Actions */}
            <div className="mt-5 space-y-2.5">
              {isSoldOut ? (
                <button
                  type="button"
                  disabled
                  className="flex h-12 w-full items-center justify-center rounded-xl border border-slate-200 bg-slate-100 text-sm font-semibold text-slate-500 dark:border-white/10 dark:bg-white/5 dark:text-slate-400 cursor-not-allowed"
                >
                  স্টক শেষ
                </button>
              ) : (
                <>
                  <motion.button
                    type="button"
                    whileHover={{ y: -1 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => {
                      const rect = previewRef.current?.getBoundingClientRect() ?? null;
                      onConfirmToBag(product, size, quantity, rect);
                    }}
                    className="royal-btn flex h-12 w-full items-center justify-center gap-2 rounded-xl text-sm font-semibold text-white cursor-pointer"
                  >
                    <Check className="h-4 w-4" />
                    নিশ্চিত করুন ও ব্যাগে পাঠান
                  </motion.button>

                  <button
                    type="button"
                    onClick={() => onDirectCheckout(product, size, quantity, area)}
                    className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-[#0F172A] hover:bg-slate-50 dark:border-white/15 dark:bg-white/5 dark:text-slate-100 dark:hover:bg-white/10 cursor-pointer"
                  >
                    <ShoppingBag className="h-3.5 w-3.5" />
                    ঠিকানা দিয়ে WhatsApp-এ অর্ডার করুন
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </>
              )}
            </div>

            <div className="mt-3.5 flex items-center justify-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
              <ShieldCheck className="h-3.5 w-3.5 text-[#0052CC] dark:text-[#00A3FF]" />
              <span>আগে কোনো টাকা লাগবে না — পার্সেল হাতে পেয়ে দেখে দাম দিন।</span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
