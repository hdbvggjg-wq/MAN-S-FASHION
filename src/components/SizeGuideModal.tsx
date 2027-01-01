import { AnimatePresence, motion } from 'framer-motion';
import { Ruler, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { WHATSAPP_NUMBER } from '../data/products';
import { WhatsAppIcon } from './WhatsAppIcon';

interface SizeRow {
  size: string;
  chest: string;
  length: string;
  shoulder: string;
}

const SIZE_TABLES: Record<'panjabi' | 'shirt', { label: string; rows: SizeRow[] }> = {
  panjabi: {
    label: 'পাঞ্জাবি',
    rows: [
      { size: 'M', chest: '৪০"', length: '৪০"', shoulder: '১৭"' },
      { size: 'L', chest: '৪২"', length: '৪২"', shoulder: '১৮"' },
      { size: 'XL', chest: '৪৪"', length: '৪৪"', shoulder: '১৯"' },
      { size: 'XXL', chest: '৪৬"', length: '৪৫"', shoulder: '২০"' },
    ],
  },
  shirt: {
    label: 'শার্ট ও জ্যাকেট',
    rows: [
      { size: 'M', chest: '৩৯"', length: '২৮"', shoulder: '১৭"' },
      { size: 'L', chest: '৪১"', length: '২৯"', shoulder: '১৮"' },
      { size: 'XL', chest: '৪৩"', length: '৩০"', shoulder: '১৯"' },
      { size: 'XXL', chest: '৪৫"', length: '৩১"', shoulder: '১৯.৫"' },
    ],
  },
};

const SIZE_HELP_URL = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
  "আসসালামু আলাইকুম, MAN'S FASHION থেকে সঠিক সাইজ জানতে চাই।",
)}`;

interface SizeGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SizeGuideModal({ isOpen, onClose }: SizeGuideModalProps) {
  const [activeTab, setActiveTab] = useState<'panjabi' | 'shirt'>('panjabi');

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const current = SIZE_TABLES[activeTab];

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-[85] flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="size-guide-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-950/65 backdrop-blur-md"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ type: 'spring', stiffness: 330, damping: 28 }}
            className="relative z-10 w-full max-w-lg overflow-hidden rounded-2xl glass-panel p-6 sm:p-7 shadow-[0_32px_90px_-16px_rgba(0,0,0,0.65)]"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="সাইজ চার্ট বন্ধ করুন"
              className="absolute top-4 right-4 inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white/85 text-slate-700 hover:text-[#0F172A] dark:border-white/15 dark:bg-[#060B19]/80 dark:text-slate-200 dark:hover:border-white/35 dark:hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-2.5 pr-10">
              <div className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#0052CC]/30 bg-[#0052CC]/10 text-[#0052CC] dark:border-[#00A3FF]/35 dark:bg-[#0052CC]/25 dark:text-[#7DD3FC]">
                <Ruler className="h-4 w-4" />
              </div>
              <div>
                <h3
                  id="size-guide-title"
                  className="font-display text-lg font-bold text-[#0F172A] dark:text-white"
                >
                  সাইজ চার্ট (ইঞ্চিতে মাপ)
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  বাংলাদেশি সাধারণ মাপ অনুযায়ী দেওয়া
                </p>
              </div>
            </div>

            {/* Category Tabs */}
            <div className="mt-5 grid grid-cols-2 gap-1.5 rounded-xl border border-slate-200 bg-slate-100/80 p-1 dark:border-white/10 dark:bg-white/[0.04]">
              {(['panjabi', 'shirt'] as const).map((tabKey) => {
                const isActive = activeTab === tabKey;
                return (
                  <button
                    key={tabKey}
                    type="button"
                    onClick={() => setActiveTab(tabKey)}
                    className={`relative rounded-lg py-2 text-xs font-semibold transition-colors cursor-pointer ${
                      isActive
                        ? 'text-white'
                        : 'text-slate-600 hover:text-[#0F172A] dark:text-slate-300 dark:hover:text-white'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="size-guide-tab"
                        transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                        className="absolute inset-0 rounded-lg bg-[#0052CC] shadow-sm dark:bg-[#0066EE]"
                      />
                    )}
                    <span className="relative z-10">{SIZE_TABLES[tabKey].label}</span>
                  </button>
                );
              })}
            </div>

            {/* Measurement Table */}
            <div className="mt-5 overflow-hidden rounded-xl border border-slate-200 dark:border-white/10">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300">
                    <th className="px-4 py-2.5">সাইজ</th>
                    <th className="px-4 py-2.5 text-center">বুক</th>
                    <th className="px-4 py-2.5 text-center">লম্বা</th>
                    <th className="px-4 py-2.5 text-center">কাঁধ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/80 dark:divide-white/10">
                  {current.rows.map((row) => (
                    <tr
                      key={row.size}
                      className="text-[#0F172A] transition-colors hover:bg-slate-50/80 dark:text-slate-100 dark:hover:bg-white/[0.03]"
                    >
                      <td className="px-4 py-3 font-display font-bold text-[#0052CC] dark:text-[#7DD3FC]">
                        {row.size}
                      </td>
                      <td className="px-4 py-3 text-center tabular-nums">{row.chest}</td>
                      <td className="px-4 py-3 text-center tabular-nums">{row.length}</td>
                      <td className="px-4 py-3 text-center tabular-nums">{row.shoulder}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-5 rounded-xl border border-slate-200/80 bg-slate-50/90 p-3.5 text-xs leading-relaxed text-slate-600 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-300">
              কোনো কনফিউশন থাকলে এক সাইজ বড় নেবেন — সাইজ না মিললে ৭ দিনের মধ্যে সহজেই বদলে দেব।
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <a
                href={SIZE_HELP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 items-center gap-2 rounded-xl border border-[#25D366]/45 bg-[#25D366]/12 px-4 text-xs font-semibold text-[#15803d] transition-colors hover:bg-[#25D366]/20 dark:text-[#4ade80]"
              >
                <WhatsAppIcon className="h-4 w-4 text-[#25D366]" />
                সাইজ নিয়ে WhatsApp-এ জিজ্ঞাসা করুন
              </a>
              <button
                type="button"
                onClick={onClose}
                className="inline-flex h-10 items-center justify-center rounded-xl border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-700 hover:text-[#0F172A] dark:border-white/15 dark:bg-white/5 dark:text-slate-200 dark:hover:text-white cursor-pointer"
              >
                ঠিক আছে
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
