import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Heart, Menu, Moon, Search, ShoppingBag, Sun, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { RefObject } from 'react';
import { formatBdt } from '../data/products';
import { getDiscountPercent } from '../services/googleSheets';
import type { CategoryId, CategoryOption, Product } from '../types/store';
import { BrandMark } from './BrandMark';
import { MagneticButton } from './MagneticButton';
import { StudioGarmentPlate } from './StudioGarmentPlate';

interface NavbarProps {
  categories: CategoryOption[];
  products: Product[];
  cartCount: number;
  ordersCount?: number;
  wishlistCount: number;
  theme: 'dark' | 'light';
  bagButtonRef?: RefObject<HTMLButtonElement | null>;
  bagPulseKey?: number;
  onToggleTheme: () => void;
  onOpenSearch: () => void;
  onOpenWishlist: () => void;
  onOpenCart: () => void;
  onJumpCategory: (categoryId: CategoryId) => void;
  onSelectProduct: (product: Product, originRect?: DOMRect | null) => void;
}

export function Navbar({
  categories,
  products,
  cartCount,
  ordersCount = 0,
  wishlistCount,
  theme,
  bagButtonRef,
  bagPulseKey = 0,
  onToggleTheme,
  onOpenSearch,
  onOpenWishlist,
  onOpenCart,
  onJumpCategory,
  onSelectProduct,
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchExpanded, setSearchExpanded] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [themeSquashKey, setThemeSquashKey] = useState(0);
  const searchWrapRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const menuBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (searchExpanded) {
      const t = window.setTimeout(() => searchInputRef.current?.focus(), 90);
      return () => window.clearTimeout(t);
    } else {
      setSearchQuery('');
    }
  }, [searchExpanded]);

  useEffect(() => {
    if (!searchExpanded) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (searchWrapRef.current && !searchWrapRef.current.contains(e.target as Node)) {
        setSearchExpanded(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSearchExpanded(false);
    };
    document.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKey);
    };
  }, [searchExpanded]);

  const searchResults = useMemo(() => {
    const term = searchQuery.trim().toLowerCase();
    if (!term) return products.slice(0, 4);
    return products
      .filter(
        (item) =>
          item.name.toLowerCase().includes(term) ||
          item.categoryLabel.toLowerCase().includes(term) ||
          item.fitTag.toLowerCase().includes(term) ||
          item.fabric.toLowerCase().includes(term) ||
          item.colorway.toLowerCase().includes(term),
      )
      .slice(0, 6);
  }, [products, searchQuery]);

  const desktopLinks: { label: string; target: string; cat?: CategoryId }[] = [
    ...categories.slice(0, 6).map((c) => ({ label: c.label, target: 'collection', cat: c.id })),
    { label: 'শোরুম', target: 'showroom' },
  ];

  const mobileLinks: { label: string; target: string; cat?: CategoryId }[] = [
    ...categories.map((c) => ({
      label: c.id === 'all' ? 'সব পোশাক' : c.label,
      target: 'collection',
      cat: c.id,
    })),
    { label: 'শোরুম', target: 'showroom' },
  ];

  const handleNavJump = (targetId: string, category?: CategoryId) => {
    setMobileMenuOpen(false);
    if (category) {
      onJumpCategory(category);
    }
    const el = document.getElementById(targetId);
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleThemeSquash = () => {
    setThemeSquashKey((k) => k + 1);
    onToggleTheme();
  };

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/75 backdrop-blur-xl transition-colors duration-300 dark:border-white/10 dark:bg-[#060B19]/75">
        <div className="mx-auto flex h-14 sm:h-16 max-w-7xl items-center justify-between gap-2 px-3 sm:px-6 lg:px-8">
          {/* Zone 1: Brand Lockup */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="flex min-w-0 items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00A3FF] rounded-lg"
          >
            <BrandMark />
          </a>

          {/* Zone 2: Clean Single-Line Category Links */}
          <nav
            className="hidden lg:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-300"
            aria-label="প্রধান মেনু"
          >
            {desktopLinks.map((item) => (
              <button
                key={item.cat ?? item.label}
                type="button"
                onClick={() => handleNavJump(item.target, item.cat)}
                className="whitespace-nowrap shrink-0 py-1 hover:text-[#0F172A] dark:hover:text-white transition-colors relative after:absolute after:bottom-0 after:left-0 after:h-px after:w-0 after:bg-[#0052CC] dark:after:bg-[#00A3FF] after:transition-all hover:after:w-full cursor-pointer"
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Zone 3: Theme Toggle + Search Expand + Wishlist + Magnetic Bag + Origin Aware Mobile Menu */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            {/* Toggle Squash: Tactile Dark / Light Mode Toggle */}
            <motion.button
              key={`theme-btn-${themeSquashKey}`}
              type="button"
              initial={themeSquashKey > 0 ? { scaleX: 1.24, scaleY: 0.78 } : false}
              animate={{ scaleX: 1, scaleY: 1 }}
              whileTap={{ scaleX: 1.18, scaleY: 0.82 }}
              transition={{ type: 'spring', stiffness: 460, damping: 16, mass: 0.65 }}
              onClick={handleThemeSquash}
              aria-label={theme === 'dark' ? 'লাইট মোডে যান' : 'ডার্ক মোডে যান'}
              title={theme === 'dark' ? 'লাইট মোড' : 'ডার্ক মোড'}
              className="relative inline-flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-lg border border-slate-200/90 bg-slate-100/80 text-slate-700 transition-colors hover:border-[#0052CC]/50 hover:text-[#0052CC] dark:border-white/15 dark:bg-white/5 dark:text-slate-200 dark:hover:border-[#00A3FF]/50 dark:hover:text-[#7DD3FC] cursor-pointer shrink-0 overflow-hidden"
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={theme}
                  initial={{ rotate: -70, opacity: 0, scale: 0.55 }}
                  animate={{ rotate: 0, opacity: 1, scale: 1 }}
                  exit={{ rotate: 70, opacity: 0, scale: 0.55 }}
                  transition={{ type: 'spring', stiffness: 390, damping: 20 }}
                  className="inline-flex items-center justify-center"
                >
                  {theme === 'dark' ? (
                    <Sun className="h-4 w-4" />
                  ) : (
                    <Moon className="h-4 w-4" />
                  )}
                </motion.span>
              </AnimatePresence>
            </motion.button>

            {/* Search Expand: Smoothly expands inline on desktop & opens quick overlay on narrow mobile */}
            <div ref={searchWrapRef} className="relative flex items-center">
              <motion.div
                layout
                transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                className={`hidden sm:flex items-center overflow-hidden rounded-lg border transition-colors ${
                  searchExpanded
                    ? 'w-56 md:w-64 border-[#0052CC]/60 bg-white shadow-[0_8px_24px_-12px_rgba(0,82,204,0.45)] dark:border-[#00A3FF]/60 dark:bg-[#0B1224]'
                    : 'w-9 border-slate-200/90 bg-slate-100/80 hover:border-[#0052CC]/50 dark:border-white/12 dark:bg-white/5 dark:hover:border-[#00A3FF]/50'
                } h-9`}
              >
                <button
                  type="button"
                  onClick={() => {
                    if (searchExpanded && searchQuery.trim()) {
                      searchInputRef.current?.focus();
                    } else {
                      setSearchExpanded((prev) => !prev);
                    }
                  }}
                  aria-label="পণ্য খুঁজুন"
                  aria-expanded={searchExpanded}
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center text-slate-700 hover:text-[#0052CC] dark:text-slate-200 dark:hover:text-[#7DD3FC] cursor-pointer"
                >
                  <Search className="h-4 w-4" />
                </button>
                <AnimatePresence initial={false}>
                  {searchExpanded && (
                    <motion.input
                      key="nav-search-input"
                      ref={searchInputRef}
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      initial={{ opacity: 0, x: -6 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -6 }}
                      transition={{ duration: 0.16 }}
                      placeholder="পাঞ্জাবি, শার্ট খুঁজুন..."
                      className="min-w-0 flex-1 bg-transparent pr-1 text-xs text-[#0F172A] placeholder:text-slate-400 focus:outline-none dark:text-white dark:placeholder:text-slate-500"
                    />
                  )}
                </AnimatePresence>
                {searchExpanded && (
                  <button
                    type="button"
                    onClick={() => setSearchExpanded(false)}
                    aria-label="সার্চ বন্ধ করুন"
                    className="inline-flex h-7 w-7 mr-1 shrink-0 items-center justify-center rounded text-slate-400 hover:text-[#0F172A] dark:hover:text-white cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </motion.div>

              {/* Mobile Search Trigger (expands into smooth full SearchModal) */}
              <motion.button
                type="button"
                whileTap={{ scale: 0.9 }}
                onClick={onOpenSearch}
                aria-label="পণ্য খুঁজুন"
                className="inline-flex sm:hidden h-8 w-8 items-center justify-center rounded-lg border border-slate-200/90 bg-slate-100/80 text-slate-700 transition-colors hover:border-[#0052CC]/50 hover:text-[#0F172A] dark:border-white/12 dark:bg-white/5 dark:text-slate-200 dark:hover:border-[#00A3FF]/50 dark:hover:text-white cursor-pointer shrink-0"
              >
                <Search className="h-4 w-4" />
              </motion.button>

              {/* Origin-Aware Inline Search Results Dropdown */}
              <AnimatePresence>
                {searchExpanded && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.92, y: -8 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.94, y: -6 }}
                    transition={{ type: 'spring', stiffness: 420, damping: 30 }}
                    style={{ transformOrigin: 'top right' }}
                    className="hidden sm:block absolute right-0 top-[calc(100%+10px)] z-50 w-80 overflow-hidden rounded-2xl glass-panel shadow-[0_24px_60px_-14px_rgba(0,0,0,0.45)]"
                  >
                    <div className="max-h-80 overflow-y-auto p-2 space-y-1">
                      {searchResults.length === 0 ? (
                        <p className="py-6 text-center text-xs text-slate-500 dark:text-slate-400">
                          {products.length === 0
                            ? 'এখনো কোনো পণ্য যুক্ত করা হয়নি'
                            : `“${searchQuery}” নামে কিছু পাওয়া যায়নি`}
                        </p>
                      ) : (
                        searchResults.map((item) => {
                          const disc = getDiscountPercent(item.price, item.oldPrice);
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={(e) => {
                                const rect = e.currentTarget.getBoundingClientRect();
                                setSearchExpanded(false);
                                onSelectProduct(item, rect);
                              }}
                              className="group flex w-full items-center gap-2.5 rounded-xl p-2 text-left transition-colors hover:bg-slate-100 dark:hover:bg-white/[0.06] cursor-pointer"
                            >
                              <StudioGarmentPlate
                                src={item.image}
                                alt={item.name}
                                variant={item.plateVariant}
                                className="h-11 w-12 shrink-0 rounded-lg"
                              />
                              <div className="min-w-0 flex-1">
                                <p className="truncate text-xs font-semibold text-[#0F172A] group-hover:text-[#0052CC] dark:text-white dark:group-hover:text-[#7DD3FC]">
                                  {item.name}
                                </p>
                                <div className="mt-0.5 flex items-center gap-1.5 text-[11px]">
                                  <span className="font-bold text-[#0F172A] dark:text-slate-200 tabular-nums">
                                    {formatBdt(item.price)}
                                  </span>
                                  {disc !== null && (
                                    <span className="font-bold text-[#0052CC] dark:text-[#7DD3FC] tabular-nums">
                                      -{disc}%
                                    </span>
                                  )}
                                </div>
                              </div>
                              <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-slate-400 group-hover:text-[#0052CC] dark:group-hover:text-[#00A3FF]" />
                            </button>
                          );
                        })
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <motion.button
              type="button"
              whileTap={{ scale: 0.9 }}
              onClick={onOpenWishlist}
              aria-label={`পছন্দের তালিকা (${wishlistCount})`}
              className="relative inline-flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-lg border border-slate-200/90 bg-slate-100/80 text-slate-700 transition-colors hover:border-[#0052CC]/50 hover:text-[#0F172A] dark:border-white/12 dark:bg-white/5 dark:text-slate-200 dark:hover:border-[#00A3FF]/50 dark:hover:text-white cursor-pointer shrink-0"
            >
              <motion.span
                key={`nav-heart-${wishlistCount}`}
                initial={wishlistCount > 0 ? { scale: 1.38 } : false}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 460, damping: 16 }}
                className="inline-flex items-center justify-center"
              >
                <Heart className={`h-4 w-4 ${wishlistCount > 0 ? 'fill-rose-500 text-rose-500' : ''}`} />
              </motion.span>
              {wishlistCount > 0 && (
                <motion.span
                  key={wishlistCount}
                  initial={{ scale: 0.5 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 480, damping: 18 }}
                  className="absolute -top-1 -right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-500 px-1 text-[9px] font-bold text-white tabular-nums"
                >
                  {wishlistCount}
                </motion.span>
              )}
            </motion.button>

            <MagneticButton strength={0.22}>
              <motion.button
                ref={bagButtonRef}
                key={`bag-pulse-${bagPulseKey}`}
                type="button"
                onClick={onOpenCart}
                aria-label={`অর্ডার ও ব্যাগ খুলুন (ব্যাগে ${cartCount}, অর্ডার ${ordersCount})`}
                initial={bagPulseKey > 0 ? { scale: 1.24 } : false}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 420, damping: 18 }}
                className="relative inline-flex h-8 sm:h-9 items-center justify-center gap-1 sm:gap-1.5 rounded-lg royal-btn px-2 sm:px-3 text-xs sm:text-sm font-semibold text-white active:scale-95 cursor-pointer whitespace-nowrap shrink-0"
              >
                {bagPulseKey > 0 && (
                  <motion.span
                    key={`ring-${bagPulseKey}`}
                    initial={{ opacity: 0.85, scale: 0.9 }}
                    animate={{ opacity: 0, scale: 1.9 }}
                    transition={{ duration: 0.55, ease: 'easeOut' }}
                    className="pointer-events-none absolute inset-0 rounded-lg border-2 border-emerald-300"
                    aria-hidden="true"
                  />
                )}
                <ShoppingBag className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                <span className="hidden sm:inline">{cartCount > 0 ? 'ব্যাগ' : 'অর্ডার'}</span>
                <motion.span
                  key={`${cartCount}-${ordersCount}`}
                  initial={{ scale: 0.55 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 450, damping: 20 }}
                  className={`flex h-4 min-w-[16px] items-center justify-center rounded-full px-1 text-[10px] font-bold tabular-nums ${
                    cartCount === 0 && ordersCount > 0
                      ? 'bg-emerald-400 text-[#060B19]'
                      : 'bg-white/25 text-white'
                  }`}
                >
                  {cartCount > 0 ? cartCount : ordersCount}
                </motion.span>
              </motion.button>
            </MagneticButton>

            <motion.button
              ref={menuBtnRef}
              type="button"
              whileTap={{ scale: 0.9 }}
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="মেনু খুলুন"
              aria-expanded={mobileMenuOpen}
              className="inline-flex lg:hidden h-8 w-8 items-center justify-center rounded-lg border border-slate-200/90 bg-slate-100/80 text-slate-700 dark:border-white/12 dark:bg-white/5 dark:text-slate-200 cursor-pointer shrink-0"
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={mobileMenuOpen ? 'close' : 'open'}
                  initial={{ rotate: -65, opacity: 0, scale: 0.7 }}
                  animate={{ rotate: 0, opacity: 1, scale: 1 }}
                  exit={{ rotate: 65, opacity: 0, scale: 0.7 }}
                  transition={{ duration: 0.16 }}
                  className="inline-flex items-center justify-center"
                >
                  {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
                </motion.span>
              </AnimatePresence>
            </motion.button>
          </div>
        </div>
      </header>

      {/* Origin-Aware Mobile Menu expanding from the top-right menu button */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 top-14 z-30 bg-slate-950/35 backdrop-blur-[2px] lg:hidden"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.86, y: -10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.88, y: -8 }}
              transition={{ type: 'spring', stiffness: 420, damping: 30 }}
              style={{ transformOrigin: 'calc(100% - 24px) top' }}
              className="fixed inset-x-3 top-[62px] z-40 rounded-2xl border border-slate-200 bg-white/95 backdrop-blur-2xl p-3 shadow-[0_24px_60px_-14px_rgba(15,23,42,0.35)] dark:border-white/15 dark:bg-[#060B19]/95 dark:shadow-[0_24px_60px_-14px_rgba(0,0,0,0.85)] lg:hidden"
            >
              <nav className="grid grid-cols-2 gap-1" aria-label="মোবাইল মেনু">
                {mobileLinks.map((item, idx) => (
                  <motion.button
                    key={item.cat ?? item.label}
                    type="button"
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.025, duration: 0.18 }}
                    onClick={() => handleNavJump(item.target, item.cat)}
                    className="flex h-10 items-center rounded-xl px-3 text-left text-sm font-medium text-slate-700 hover:bg-slate-100 active:scale-[0.98] dark:text-slate-200 dark:hover:bg-white/10 cursor-pointer"
                  >
                    {item.label}
                  </motion.button>
                ))}
              </nav>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
