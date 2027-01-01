import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Search, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { formatBdt } from '../data/products';
import { getDiscountPercent } from '../services/googleSheets';
import type { CategoryId, CategoryOption, Product } from '../types/store';
import { StudioGarmentPlate } from './StudioGarmentPlate';

interface SearchModalProps {
  isOpen: boolean;
  products: Product[];
  categories: CategoryOption[];
  onClose: () => void;
  onSelectProduct: (product: Product) => void;
  onSelectCategory: (id: CategoryId) => void;
}

export function SearchModal({
  isOpen,
  products,
  categories,
  onClose,
  onSelectProduct,
  onSelectCategory,
}: SearchModalProps) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 60);
    } else {
      setQuery('');
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const results = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return products.slice(0, 5);
    return products.filter(
      (item) =>
        item.name.toLowerCase().includes(term) ||
        item.categoryLabel.toLowerCase().includes(term) ||
        item.fitTag.toLowerCase().includes(term) ||
        item.fabric.toLowerCase().includes(term) ||
        item.colorway.toLowerCase().includes(term),
    );
  }, [products, query]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-[85] flex items-start justify-center px-4 pt-16 sm:pt-24"
          role="dialog"
          aria-modal="true"
          aria-label="MAN'S FASHION-এ পণ্য খুঁজুন"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-950/65 backdrop-blur-md"
          />

          <motion.div
            initial={{ opacity: 0, y: -16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 360, damping: 32 }}
            className="relative z-10 w-full max-w-2xl overflow-hidden rounded-2xl glass-panel shadow-[0_28px_80px_-16px_rgba(0,0,0,0.65)]"
          >
            <div className="flex items-center gap-3 border-b border-slate-200 px-4 py-3.5 dark:border-white/10 sm:px-5">
              <Search className="h-5 w-5 shrink-0 text-[#0052CC] dark:text-[#00A3FF]" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="পাঞ্জাবি, শার্ট, ফরমাল, ডেনিম, জ্যাকেট খুঁজুন..."
                className="w-full bg-transparent text-sm sm:text-base text-[#0F172A] placeholder:text-slate-400 focus:outline-none dark:text-white dark:placeholder:text-slate-500"
              />
              <button
                type="button"
                onClick={onClose}
                aria-label="সার্চ বন্ধ করুন"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-600 hover:text-[#0F172A] dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="border-b border-slate-200 px-4 py-3 dark:border-white/10 sm:px-5 flex flex-wrap items-center gap-2">
              {categories.filter((c) => c.id !== 'all').map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    onSelectCategory(cat.id);
                    onClose();
                    document.getElementById('collection')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 hover:border-[#0052CC]/60 dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:border-[#00A3FF]/60 dark:hover:text-white cursor-pointer whitespace-nowrap"
                >
                  {cat.label}
                </button>
              ))}
            </div>

            <div className="max-h-[380px] overflow-y-auto p-3 sm:p-4 space-y-1.5">
              {results.length === 0 ? (
                <p className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
                  {products.length === 0
                    ? 'নতুন কালেকশন খুব শিগগিরই আসছে।'
                    : `“${query}” নামে কোনো পণ্য পাওয়া যায়নি।`}
                </p>
              ) : (
                results.map((item) => {
                  const discountPct = getDiscountPercent(item.price, item.oldPrice);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        onSelectProduct(item);
                        onClose();
                      }}
                      className="group flex w-full items-center gap-3.5 rounded-xl p-2.5 text-left transition-colors hover:bg-slate-100 dark:hover:bg-white/[0.06] cursor-pointer"
                    >
                      <StudioGarmentPlate
                        src={item.image}
                        alt={item.name}
                        variant={item.plateVariant}
                        className={`h-14 w-16 shrink-0 rounded-lg ${!item.inStock ? 'opacity-65' : ''}`}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <p className="truncate font-display text-sm font-semibold text-[#0F172A] group-hover:text-[#0052CC] dark:text-white dark:group-hover:text-[#7DD3FC]">
                            {item.name}
                          </p>
                          {!item.inStock ? (
                            <span className="shrink-0 rounded bg-slate-200 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600 dark:bg-white/10 dark:text-slate-300">
                              স্টক শেষ
                            </span>
                          ) : discountPct !== null ? (
                            <span className="shrink-0 rounded bg-[#0052CC]/15 px-1.5 py-0.5 text-[10px] font-bold text-[#0052CC] dark:bg-[#00A3FF]/20 dark:text-[#7DD3FC] tabular-nums">
                              -{discountPct}%
                            </span>
                          ) : null}
                        </div>
                        <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                          {item.fitTag}
                        </p>
                      </div>
                      <div className="flex flex-col items-end shrink-0">
                        <span className="text-sm font-bold text-[#0F172A] dark:text-slate-100 tabular-nums">
                          {formatBdt(item.price)}
                        </span>
                        {discountPct !== null && item.oldPrice && (
                          <span className="text-[11px] text-slate-400 dark:text-slate-500 line-through tabular-nums">
                            {formatBdt(item.oldPrice)}
                          </span>
                        )}
                      </div>
                      <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-400 group-hover:text-[#0052CC] dark:group-hover:text-[#00A3FF]" />
                    </button>
                  );
                })
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
