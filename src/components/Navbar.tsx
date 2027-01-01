import { AnimatePresence, motion } from 'framer-motion';
import { Heart, Menu, Moon, Search, ShoppingBag, Sun, X } from 'lucide-react';
import { useState } from 'react';
import type { CategoryId, CategoryOption } from '../types/store';
import type { RefObject } from 'react';
import { BrandMark } from './BrandMark';

interface NavbarProps {
  categories: CategoryOption[];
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
}

export function Navbar({
  categories,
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
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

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

          {/* Zone 3: Theme Toggle + Search + Wishlist + Bag + Mobile Menu */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            {/* Tactile Dark / Light Mode Toggle */}
            <motion.button
              type="button"
              whileTap={{ scale: 0.9 }}
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'লাইট মোডে যান' : 'ডার্ক মোডে যান'}
              title={theme === 'dark' ? 'লাইট মোড' : 'ডার্ক মোড'}
              className="relative inline-flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-lg border border-slate-200/90 bg-slate-100/80 text-slate-700 transition-colors hover:border-[#0052CC]/50 hover:text-[#0052CC] dark:border-white/15 dark:bg-white/5 dark:text-slate-200 dark:hover:border-[#00A3FF]/50 dark:hover:text-[#7DD3FC] cursor-pointer shrink-0 overflow-hidden"
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={theme}
                  initial={{ rotate: -60, opacity: 0, scale: 0.6 }}
                  animate={{ rotate: 0, opacity: 1, scale: 1 }}
                  exit={{ rotate: 60, opacity: 0, scale: 0.6 }}
                  transition={{ type: 'spring', stiffness: 360, damping: 24 }}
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

            <button
              type="button"
              onClick={onOpenSearch}
              aria-label="পণ্য খুঁজুন"
              className="inline-flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-lg border border-slate-200/90 bg-slate-100/80 text-slate-700 transition-colors hover:border-[#0052CC]/50 hover:text-[#0F172A] dark:border-white/12 dark:bg-white/5 dark:text-slate-200 dark:hover:border-[#00A3FF]/50 dark:hover:text-white cursor-pointer shrink-0"
            >
              <Search className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={onOpenWishlist}
              aria-label={`পছন্দের তালিকা (${wishlistCount})`}
              className="relative inline-flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-lg border border-slate-200/90 bg-slate-100/80 text-slate-700 transition-colors hover:border-[#0052CC]/50 hover:text-[#0F172A] dark:border-white/12 dark:bg-white/5 dark:text-slate-200 dark:hover:border-[#00A3FF]/50 dark:hover:text-white cursor-pointer shrink-0"
            >
              <Heart className="h-4 w-4" />
              {wishlistCount > 0 && (
                <motion.span
                  key={wishlistCount}
                  initial={{ scale: 0.6 }}
                  animate={{ scale: 1 }}
                  className="absolute -top-1 -right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#0F172A] px-1 text-[9px] font-bold text-white dark:bg-slate-100 dark:text-[#060B19] tabular-nums"
                >
                  {wishlistCount}
                </motion.span>
              )}
            </button>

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

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="মেনু খুলুন"
              className="inline-flex lg:hidden h-8 w-8 items-center justify-center rounded-lg border border-slate-200/90 bg-slate-100/80 text-slate-700 dark:border-white/12 dark:bg-white/5 dark:text-slate-200 cursor-pointer shrink-0"
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-x-0 top-14 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-2xl px-4 py-3 dark:border-white/15 dark:bg-[#060B19]/95 lg:hidden"
          >
            <nav className="grid grid-cols-2 gap-1" aria-label="মোবাইল মেনু">
              {mobileLinks.map((item) => (
                <button
                  key={item.cat ?? item.label}
                  type="button"
                  onClick={() => handleNavJump(item.target, item.cat)}
                  className="flex h-10 items-center rounded-lg px-3 text-left text-sm font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-white/10 cursor-pointer"
                >
                  {item.label}
                </button>
              ))}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
