import { AnimatePresence, motion } from 'framer-motion';
import { Heart, ShoppingBag, Trash2, X } from 'lucide-react';
import { formatBdt } from '../data/products';
import { getDiscountPercent } from '../services/googleSheets';
import type { Product, SizeOption } from '../types/store';
import { StudioGarmentPlate } from './StudioGarmentPlate';

interface WishlistDrawerProps {
  isOpen: boolean;
  items: Product[];
  onClose: () => void;
  onRemove: (productId: string) => void;
  onQuickView: (product: Product) => void;
  onMoveToCart: (product: Product, size: SizeOption) => void;
}

export function WishlistDrawer({
  isOpen,
  items,
  onClose,
  onRemove,
  onQuickView,
  onMoveToCart,
}: WishlistDrawerProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-[80] flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="পছন্দের তালিকা"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-slate-200 bg-white/95 backdrop-blur-2xl dark:border-white/15 dark:bg-[#070D1D]/95"
          >
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-white/10">
              <div className="flex items-center gap-2.5">
                <Heart className="h-5 w-5 text-[#0052CC] dark:text-[#00A3FF]" />
                <h3 className="font-display text-lg font-semibold text-[#0F172A] dark:text-white">
                  পছন্দের তালিকা ({items.length})
                </h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="পছন্দের তালিকা বন্ধ করুন"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-600 hover:text-[#0F172A] dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5">
              {items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <Heart className="h-10 w-10 text-slate-300 dark:text-slate-600" />
                  <p className="mt-4 text-sm font-medium text-[#0F172A] dark:text-slate-200">
                    এখনো কোনো পছন্দের পণ্য নেই।
                  </p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    যেকোনো পণ্যের হার্ট আইকনে ট্যাপ করে এখানে সেভ করুন।
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {items.map((product) => (
                    <div
                      key={product.id}
                      className="flex gap-3.5 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-white/10 dark:bg-white/[0.03]"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onQuickView(product);
                        }}
                        className="group h-20 w-24 shrink-0 overflow-hidden rounded-lg cursor-pointer"
                      >
                        <StudioGarmentPlate
                          src={product.image}
                          alt={product.name}
                          variant={product.plateVariant}
                          className="h-full w-full"
                        />
                      </button>

                      <div className="flex min-w-0 flex-1 flex-col">
                        <div className="flex items-start justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              onClose();
                              onQuickView(product);
                            }}
                            className="truncate text-left font-display text-sm font-semibold text-[#0F172A] hover:text-[#0052CC] dark:text-white dark:hover:text-[#7DD3FC] cursor-pointer"
                          >
                            {product.name}
                          </button>
                          <button
                            type="button"
                            onClick={() => onRemove(product.id)}
                            aria-label="পছন্দের তালিকা থেকে সরান"
                            className="text-slate-400 hover:text-rose-500 cursor-pointer shrink-0"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>

                        <div className="mt-1 flex items-baseline gap-2">
                          <p className="text-sm font-bold text-[#0F172A] dark:text-slate-100 tabular-nums">
                            {formatBdt(product.price)}
                          </p>
                          {getDiscountPercent(product.price, product.oldPrice) !== null &&
                            product.oldPrice && (
                              <span className="text-xs text-slate-400 dark:text-slate-500 line-through tabular-nums">
                                {formatBdt(product.oldPrice)}
                              </span>
                            )}
                        </div>

                        {product.inStock ? (
                          <button
                            type="button"
                            onClick={() => onMoveToCart(product, product.sizes[0] ?? 'M')}
                            className="mt-auto inline-flex h-8 w-fit items-center gap-1.5 rounded-lg royal-btn px-3 text-xs font-semibold text-white cursor-pointer"
                          >
                            <ShoppingBag className="h-3.5 w-3.5" />
                            অর্ডার করুন ({product.sizes[0] ?? 'M'})
                          </button>
                        ) : (
                          <button
                            type="button"
                            disabled
                            className="mt-auto inline-flex h-8 w-fit items-center rounded-lg border border-slate-200 bg-slate-100 px-3 text-xs font-semibold text-slate-500 dark:border-white/10 dark:bg-white/5 dark:text-slate-400 cursor-not-allowed"
                          >
                            স্টক শেষ
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
