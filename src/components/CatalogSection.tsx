import { AnimatePresence, motion } from 'framer-motion';
import { Eye, Ruler, ShoppingBag, Star } from 'lucide-react';
import { useMemo, useState } from 'react';
import { formatBdt } from '../data/products';
import { getDiscountPercent } from '../services/googleSheets';
import type { CategoryId, CategoryOption, Product, SizeOption } from '../types/store';
import { LiquidHeartButton } from './LiquidHeartButton';
import { MagneticButton } from './MagneticButton';
import { StudioGarmentPlate } from './StudioGarmentPlate';
import { VelocityTiltCard } from './VelocityTiltCard';

interface CatalogSectionProps {
  products: Product[];
  categories: CategoryOption[];
  activeCategory: CategoryId;
  showNewOnly: boolean;
  isLoading?: boolean;
  wishlistIds: string[];
  onSelectCategory: (id: CategoryId) => void;
  onClearNewOnly: () => void;
  onToggleWishlist: (productId: string) => void;
  onQuickView: (product: Product, originRect?: DOMRect | null) => void;
  onOrderClick: (product: Product, size: SizeOption) => void;
  onOpenSizeGuide: () => void;
}

type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'rating';

const SKELETON_COUNT = 6;

export function CatalogSection({
  products,
  categories,
  activeCategory,
  showNewOnly,
  isLoading = false,
  wishlistIds,
  onSelectCategory,
  onClearNewOnly,
  onToggleWishlist,
  onQuickView,
  onOrderClick,
  onOpenSizeGuide,
}: CatalogSectionProps) {
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [discountOnly, setDiscountOnly] = useState(false);
  const [selectedSizes, setSelectedSizes] = useState<Record<string, SizeOption>>({});

  const hasAnyDiscount = useMemo(
    () => products.some((item) => getDiscountPercent(item.price, item.oldPrice) !== null),
    [products],
  );

  const filteredProducts = useMemo(() => {
    const base = products.filter((item) => {
      if (showNewOnly && !item.isNewArrival) return false;
      if (activeCategory !== 'all' && item.category !== activeCategory) return false;
      if (discountOnly && getDiscountPercent(item.price, item.oldPrice) === null) return false;
      return true;
    });

    const sorted = [...base];
    if (sortBy === 'price-asc') {
      sorted.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-desc') {
      sorted.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'rating') {
      sorted.sort((a, b) => b.rating - a.rating);
    }
    return sorted;
  }, [products, activeCategory, showNewOnly, discountOnly, sortBy]);

  const getActiveSize = (product: Product): SizeOption => {
    const chosen = selectedSizes[product.id];
    if (chosen && product.sizes.includes(chosen)) {
      return chosen;
    }
    return product.sizes[0] ?? 'M';
  };

  return (
    <section
      id="collection"
      className="relative bg-[#F8FAFC] py-16 transition-colors duration-300 dark:bg-[#060B19] sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.5 }}
          className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between"
        >
          <div>
            <p className="text-xs font-semibold text-[#0052CC] dark:text-[#7DD3FC]">
              সব পোশাক স্টকে আছে · হাতে পেয়ে টাকা দিন
            </p>
            <h2 className="mt-1 font-display text-3xl sm:text-4xl font-bold leading-[1.35] text-[#0F172A] dark:text-white">
              {showNewOnly ? 'নতুন কালেকশন' : discountOnly ? 'ছাড়ের পোশাক' : 'আমাদের কালেকশন'}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {showNewOnly && (
              <button
                type="button"
                onClick={onClearNewOnly}
                className="text-xs font-semibold text-[#0052CC] hover:text-[#0F172A] dark:text-[#7DD3FC] dark:hover:text-white underline underline-offset-4 cursor-pointer whitespace-nowrap mr-1"
              >
                সব পণ্য দেখুন
              </button>
            )}

            {hasAnyDiscount && (
              <motion.button
                key={`discount-toggle-${discountOnly}`}
                type="button"
                initial={{ scaleX: 1.12, scaleY: 0.9 }}
                animate={{ scaleX: 1, scaleY: 1 }}
                whileTap={{ scaleX: 1.1, scaleY: 0.88 }}
                transition={{ type: 'spring', stiffness: 460, damping: 18 }}
                onClick={() => setDiscountOnly((prev) => !prev)}
                className={`inline-flex h-10 items-center rounded-lg border px-3.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  discountOnly
                    ? 'border-[#0052CC] bg-[#0052CC] text-white dark:border-[#00A3FF] dark:bg-[#0052CC]/60'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-[#0052CC]/50 hover:text-[#0052CC] dark:border-white/15 dark:bg-[#0B1224] dark:text-slate-200 dark:hover:border-[#00A3FF]/50 dark:hover:text-[#7DD3FC]'
                }`}
              >
                ছাড়ের পণ্য
              </motion.button>
            )}

            <button
              type="button"
              onClick={onOpenSizeGuide}
              className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-700 transition-colors hover:border-[#0052CC]/50 hover:text-[#0052CC] dark:border-white/15 dark:bg-[#0B1224] dark:text-slate-200 dark:hover:border-[#00A3FF]/50 dark:hover:text-[#7DD3FC] cursor-pointer whitespace-nowrap"
            >
              <Ruler className="h-3.5 w-3.5" />
              সাইজ চার্ট
            </button>

            <label className="sr-only" htmlFor="catalog-sort">
              পণ্য সাজান
            </label>
            <select
              id="catalog-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-800 focus:border-[#0052CC] focus:outline-none dark:border-white/15 dark:bg-[#0B1224] dark:text-slate-200 dark:focus:border-[#00A3FF] cursor-pointer"
            >
              <option value="featured">জনপ্রিয়গুলো আগে</option>
              <option value="price-asc">কম দাম আগে</option>
              <option value="price-desc">বেশি দাম আগে</option>
              <option value="rating">বেশি পছন্দের</option>
            </select>
          </div>
        </motion.div>

        {/* Animated Dynamic Category Tabs (only shown when live products exist) */}
        {categories.length > 1 && (
          <div
            className="mt-7 flex items-center gap-1.5 overflow-x-auto pb-2 no-scrollbar border-b border-slate-200/70 dark:border-white/10"
            role="tablist"
            aria-label="পণ্যের ক্যাটাগরি"
          >
            {categories.map((category) => {
              const isActive = activeCategory === category.id && !showNewOnly;
              return (
                <button
                  key={category.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => {
                    onClearNewOnly();
                    onSelectCategory(category.id);
                  }}
                  className={`relative whitespace-nowrap shrink-0 rounded-xl px-4 py-2 text-sm font-medium transition-colors cursor-pointer ${
                    isActive
                      ? 'text-white'
                      : 'text-slate-600 hover:text-[#0F172A] dark:text-slate-400 dark:hover:text-slate-100'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="activeCategoryPill"
                      transition={{ type: 'spring', stiffness: 420, damping: 32, mass: 0.85 }}
                      className="absolute inset-0 rounded-xl bg-gradient-to-r from-[#0052CC] to-[#00A3FF] shadow-[0_6px_20px_-6px_rgba(0,119,230,0.55)]"
                    />
                  )}
                  <span className="relative z-10">{category.label}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Smooth Skeleton Handoff into Live Product Grid */}
        <AnimatePresence mode="wait">
          {isLoading ? (
            <motion.div
              key="catalog-skeleton"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-7"
              aria-busy="true"
              aria-label="পণ্য লোড হচ্ছে"
            >
              {Array.from({ length: SKELETON_COUNT }).map((_, i) => (
                <div
                  key={`skeleton-${i}`}
                  className="flex flex-col overflow-hidden rounded-2xl glass-panel animate-pulse"
                >
                  <div className="aspect-[4/3] w-full bg-slate-200/80 dark:bg-white/[0.06]" />
                  <div className="flex flex-1 flex-col p-5 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="h-3 w-28 rounded bg-slate-200/80 dark:bg-white/[0.08]" />
                      <div className="h-3 w-10 rounded bg-slate-200/80 dark:bg-white/[0.08]" />
                    </div>
                    <div className="h-5 w-3/4 rounded bg-slate-200/90 dark:bg-white/[0.1]" />
                    <div className="h-5 w-24 rounded bg-slate-200/80 dark:bg-white/[0.08]" />
                    <div className="flex gap-1.5 pt-1">
                      {Array.from({ length: 4 }).map((__, s) => (
                        <div
                          key={`skel-size-${s}`}
                          className="h-8 w-10 rounded-lg bg-slate-200/75 dark:bg-white/[0.06]"
                        />
                      ))}
                    </div>
                    <div className="mt-auto flex gap-2.5 pt-3">
                      <div className="h-10 flex-1 rounded-xl bg-slate-200/90 dark:bg-white/[0.09]" />
                      <div className="h-10 w-20 rounded-xl bg-slate-200/75 dark:bg-white/[0.06]" />
                    </div>
                  </div>
                </div>
              ))}
            </motion.div>
          ) : products.length === 0 ? (
            <motion.div
              key="catalog-awaiting-sheet"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mt-10 rounded-2xl glass-panel px-6 py-14 text-center"
            >
              <ShoppingBag className="mx-auto h-10 w-10 text-[#0052CC]/60 dark:text-[#7DD3FC]/70" />
              <p className="mt-4 font-display text-lg font-semibold text-[#0F172A] dark:text-white">
                নতুন কালেকশন আসছে
              </p>
              <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-600 dark:text-slate-400">
                খুব শিগগিরই নতুন পোশাক যুক্ত করা হবে। আপডেট জানতে আমাদের সাথে থাকুন।
              </p>
            </motion.div>
          ) : filteredProducts.length === 0 ? (
            <motion.div
              key="catalog-empty"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mt-12 rounded-2xl glass-panel p-12 text-center"
            >
              <p className="text-base font-medium text-[#0F172A] dark:text-slate-200">
                এই ফিল্টারে এখনো কোনো পণ্য পাওয়া যায়নি।
              </p>
              <button
                type="button"
                onClick={() => {
                  setDiscountOnly(false);
                  onClearNewOnly();
                  onSelectCategory('all');
                }}
                className="mt-4 royal-btn inline-flex h-10 items-center rounded-lg px-5 text-sm font-semibold text-white cursor-pointer"
              >
                সব পণ্য দেখুন
              </button>
            </motion.div>
          ) : (
            <motion.div
              key="catalog-grid"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
              layout
              className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-7"
            >
              <AnimatePresence mode="popLayout">
                {filteredProducts.map((product, index) => {
                  const isWishlisted = wishlistIds.includes(product.id);
                  const chosenSize = getActiveSize(product);
                  const discountPct = getDiscountPercent(product.price, product.oldPrice);
                  const savings =
                    discountPct !== null && product.oldPrice
                      ? product.oldPrice - product.price
                      : 0;
                  const isSoldOut = !product.inStock;

                  return (
                    <VelocityTiltCard
                      key={product.id}
                      disabled={isSoldOut}
                      maxTilt={6}
                      style={{ '--sheen-delay': `${(index % 6) * 0.7}s` } as React.CSSProperties}
                      className={`group relative flex flex-col overflow-hidden rounded-2xl glass-panel metallic-card-shimmer card-ambient-light ${
                        isSoldOut ? 'opacity-90' : ''
                      }`}
                    >
                      {/* Subtle periodic lighting beam gliding across the whole card */}
                      <span className="card-ambient-sweep" aria-hidden="true" />

                      {/* Studio-Lit Image Frame */}
                      <div
                        onClick={(e) => onQuickView(product, e.currentTarget.getBoundingClientRect())}
                        className="relative aspect-[4/3] w-full cursor-pointer overflow-hidden"
                      >
                        <StudioGarmentPlate
                          src={product.image}
                          alt={product.name}
                          variant={product.plateVariant}
                          ambientDelay={`${(index % 6) * 0.7}s`}
                          eager={index < 4}
                          highPriority={index < 2}
                          className={`h-full w-full ${isSoldOut ? 'opacity-70 grayscale-[0.25]' : ''}`}
                          imageClassName={`transition-transform duration-500 ${
                            isSoldOut ? '' : 'group-hover:scale-105'
                          }`}
                        />

                      {/* Single clean top-left tag: Sold Out OR Discount % (or optional badge if no discount) */}
                      <div className="pointer-events-none absolute top-3 left-3 z-10 flex flex-wrap items-center gap-1.5 pr-12">
                        {isSoldOut ? (
                          <span className="rounded-lg bg-slate-900/88 px-2.5 py-1 text-xs font-semibold text-slate-100 backdrop-blur-md">
                            স্টক শেষ
                          </span>
                        ) : discountPct !== null ? (
                          <span className="rounded-lg bg-gradient-to-r from-[#0052CC] to-[#0077E6] px-2.5 py-1 text-xs font-bold text-white shadow-[0_6px_16px_-6px_rgba(0,119,230,0.75)] tabular-nums">
                            -{discountPct}% ছাড়
                          </span>
                        ) : product.badge ? (
                          <span className="rounded-lg bg-[#060B19]/80 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur-md">
                            {product.badge}
                          </span>
                        ) : null}
                      </div>

                      <LiquidHeartButton
                        active={isWishlisted}
                        onToggle={(e) => {
                          e.stopPropagation();
                          onToggleWishlist(product.id);
                        }}
                        ariaLabel={isWishlisted ? 'পছন্দ থেকে সরান' : 'পছন্দের তালিকায় রাখুন'}
                        className={`absolute top-3 right-3 z-10 h-9 w-9 rounded-lg border backdrop-blur-md transition-colors ${
                          isWishlisted
                            ? 'border-rose-400/70 bg-[#060B19]/80 text-white'
                            : 'border-white/20 bg-[#060B19]/65 text-slate-200 hover:border-white/40 hover:text-white'
                        }`}
                      />

                      {/* Subtle Desktop Hover Preview Cue */}
                      <div className="pointer-events-none absolute inset-x-0 bottom-3 z-10 hidden sm:flex justify-center opacity-0 translate-y-2 transition-all duration-200 group-hover:opacity-100 group-hover:translate-y-0">
                        <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#060B19]/82 px-3 py-1.5 text-[11px] font-semibold text-white backdrop-blur-md border border-white/15">
                          <Eye className="h-3.5 w-3.5 text-[#7DD3FC]" />
                          ভালো করে দেখুন
                        </span>
                      </div>
                    </div>

                    {/* Card Details */}
                    <div className="relative z-10 flex flex-1 flex-col p-5">
                      <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <span className="truncate py-0.5 font-medium leading-[1.45]">
                          {product.categoryLabel} · {product.fitTag}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[#0F172A] dark:text-slate-200 tabular-nums shrink-0">
                          <Star className="h-3.5 w-3.5 fill-[#0077E6] text-[#0077E6] dark:fill-[#00A3FF] dark:text-[#00A3FF]" />
                          {product.rating.toFixed(1)}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={(e) => onQuickView(product, e.currentTarget.getBoundingClientRect())}
                        className="mt-1.5 py-1 text-left font-display text-lg font-semibold leading-[1.45] text-[#0F172A] transition-colors hover:text-[#0052CC] dark:text-white dark:hover:text-[#7DD3FC] cursor-pointer"
                      >
                        {product.name}
                      </button>

                      <div className="mt-2 flex flex-wrap items-baseline gap-2.5">
                        <span className="font-display text-xl font-bold text-[#0F172A] dark:text-white tabular-nums">
                          {formatBdt(product.price)}
                        </span>
                        {discountPct !== null && product.oldPrice && (
                          <>
                            <span className="text-sm text-slate-400 dark:text-slate-500 line-through tabular-nums">
                              {formatBdt(product.oldPrice)}
                            </span>
                            <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums">
                              {formatBdt(savings)} সাশ্রয়
                            </span>
                          </>
                        )}
                      </div>

                      {/* Size Selector with Tab Pill Glide */}
                      <div className="mt-4 flex flex-wrap items-center gap-1.5">
                        {product.sizes.map((size) => {
                          const active = chosenSize === size && !isSoldOut;
                          return (
                            <button
                              key={size}
                              type="button"
                              disabled={isSoldOut}
                              onClick={() =>
                                setSelectedSizes((prev) => ({ ...prev, [product.id]: size }))
                              }
                              className={`relative h-8 min-w-[38px] rounded-lg border px-2.5 text-xs font-semibold transition-colors ${
                                isSoldOut
                                  ? 'cursor-not-allowed border-slate-200/70 bg-slate-100/60 text-slate-400 dark:border-white/10 dark:bg-white/[0.02] dark:text-slate-500'
                                  : active
                                    ? 'cursor-pointer border-transparent text-white'
                                    : 'cursor-pointer border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-400 dark:border-white/12 dark:bg-white/5 dark:text-slate-300 dark:hover:border-white/30 dark:hover:text-white'
                              }`}
                            >
                              {active && (
                                <motion.span
                                  layoutId={`card-size-pill-${product.id}`}
                                  transition={{ type: 'spring', stiffness: 460, damping: 32 }}
                                  className="absolute inset-0 rounded-lg bg-[#0052CC] dark:bg-[#0077E6] shadow-[0_4px_12px_-4px_rgba(0,82,204,0.55)]"
                                />
                              )}
                              <span className="relative z-10">{size}</span>
                            </button>
                          );
                        })}
                      </div>

                      {/* Actions */}
                      <div className="mt-auto pt-5 flex items-center gap-2.5">
                        {isSoldOut ? (
                          <button
                            type="button"
                            disabled
                            className="flex h-11 flex-1 items-center justify-center rounded-xl border border-slate-200 bg-slate-100 text-xs font-semibold text-slate-500 dark:border-white/10 dark:bg-white/5 dark:text-slate-400 cursor-not-allowed whitespace-nowrap"
                          >
                            স্টক শেষ
                          </button>
                        ) : (
                          <MagneticButton className="flex-1" strength={0.16}>
                            <motion.button
                              type="button"
                              whileTap={{ scale: 0.96 }}
                              onClick={() => onOrderClick(product, chosenSize)}
                              className="royal-btn flex h-11 w-full items-center justify-center gap-2 rounded-xl text-sm font-semibold text-white cursor-pointer whitespace-nowrap"
                            >
                              <ShoppingBag className="h-4 w-4" />
                              অর্ডার করুন
                            </motion.button>
                          </MagneticButton>
                        )}
                        <button
                          type="button"
                          onClick={(e) => onQuickView(product, e.currentTarget.getBoundingClientRect())}
                          className="h-11 rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-xs font-semibold text-slate-700 transition-colors hover:border-slate-400 hover:text-[#0F172A] dark:border-white/15 dark:bg-white/5 dark:text-slate-200 dark:hover:border-white/35 dark:hover:text-white cursor-pointer whitespace-nowrap"
                        >
                          বিস্তারিত
                        </button>
                      </div>
                    </div>
                    </VelocityTiltCard>
                  );
                })}
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
