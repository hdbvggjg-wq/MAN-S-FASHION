import { AnimatePresence, motion } from 'framer-motion';
import { Check, Copy, MapPin, Phone, X } from 'lucide-react';
import { useState } from 'react';
import {
  DELIVERY_FEES,
  HELPLINE_DISPLAY,
  buildWhatsAppOrderText,
  buildWhatsAppOrderUrl,
  formatBdt,
} from '../data/products';
import type { CodOrder } from '../types/store';
import { WhatsAppIcon } from './WhatsAppIcon';

interface OrderConfirmationModalProps {
  order: CodOrder | null;
  onClose: () => void;
}

export function OrderConfirmationModal({ order, onClose }: OrderConfirmationModalProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (!order) return;
    try {
      await navigator.clipboard.writeText(buildWhatsAppOrderText(order));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API unavailable
    }
  };

  const whatsappUrl = order ? buildWhatsAppOrderUrl(order) : '#';

  return (
    <AnimatePresence>
      {order && (
        <div
          className="fixed inset-0 z-[90] flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="order-confirm-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-950/70 backdrop-blur-md"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 14 }}
            transition={{ type: 'spring', stiffness: 320, damping: 26 }}
            className="relative z-10 w-full max-w-lg overflow-hidden rounded-2xl glass-panel p-6 sm:p-7 shadow-[0_32px_90px_-16px_rgba(0,0,0,0.65)] max-h-[90vh] overflow-y-auto"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="কনফার্মেশন বন্ধ করুন"
              className="absolute top-4 right-4 inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-600 hover:text-[#0F172A] dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="flex flex-col items-center text-center">
              <div className="relative flex h-20 w-20 items-center justify-center">
                {/* Expanding Success Rings */}
                <motion.span
                  initial={{ scale: 0.6, opacity: 0.8 }}
                  animate={{ scale: 1.9, opacity: 0 }}
                  transition={{ duration: 0.9, ease: 'easeOut' }}
                  className="pointer-events-none absolute inset-0 rounded-full border-2 border-emerald-400"
                  aria-hidden="true"
                />
                <motion.span
                  initial={{ scale: 0.6, opacity: 0.65 }}
                  animate={{ scale: 1.55, opacity: 0 }}
                  transition={{ duration: 0.75, delay: 0.12, ease: 'easeOut' }}
                  className="pointer-events-none absolute inset-0 rounded-full bg-emerald-400/25"
                  aria-hidden="true"
                />

                {/* Subtle Burst Sparks */}
                {[0, 45, 90, 135, 180, 225, 270, 315].map((angle, idx) => {
                  const rad = (angle * Math.PI) / 180;
                  const dist = idx % 2 === 0 ? 48 : 38;
                  return (
                    <motion.span
                      key={angle}
                      initial={{ x: 0, y: 0, scale: 0, opacity: 1 }}
                      animate={{
                        x: Math.cos(rad) * dist,
                        y: Math.sin(rad) * dist,
                        scale: [0, 1.2, 0],
                        opacity: [1, 1, 0],
                      }}
                      transition={{ duration: 0.75, delay: 0.1, ease: 'easeOut' }}
                      className={`pointer-events-none absolute h-2 w-2 rounded-full ${
                        idx % 2 === 0 ? 'bg-emerald-400' : 'bg-[#00A3FF]'
                      }`}
                      aria-hidden="true"
                    />
                  );
                })}

                {/* Checkmark Emblem */}
                <motion.div
                  initial={{ scale: 0.4, opacity: 0, rotate: -15 }}
                  animate={{ scale: 1, opacity: 1, rotate: 0 }}
                  transition={{ delay: 0.05, type: 'spring', stiffness: 360, damping: 18 }}
                  className="relative z-10 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 to-emerald-600 shadow-[0_0_32px_rgba(16,185,129,0.55)]"
                >
                  <svg viewBox="0 0 24 24" className="h-9 w-9 fill-none stroke-white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                    <motion.path
                      d="M5 13l4 4L19 7"
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ duration: 0.45, delay: 0.2, ease: 'easeOut' }}
                    />
                  </svg>
                </motion.div>
              </div>

              <motion.p
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25 }}
                className="mt-4 text-xs font-semibold text-emerald-600 dark:text-emerald-400"
              >
                অর্ডার সফল হয়েছে!
              </motion.p>
              <motion.h3
                id="order-confirm-title"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="mt-1 font-display text-2xl font-bold text-[#0F172A] dark:text-white"
              >
                ধন্যবাদ, {order.customer.fullName}
              </motion.h3>
              <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300">
                আপনার অর্ডারটা সেভ হয়ে আছে — ওপরে অর্ডার আইকনে ক্লিক করলেই পরে দেখতে পারবেন।
              </p>
              <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                অর্ডার আইডি:{' '}
                <span className="font-mono text-sm font-semibold text-[#0F172A] dark:text-white tabular-nums">
                  {order.orderId}
                </span>
              </p>
            </div>

            <div className="mt-6 space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-700 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-300">
              <div className="flex items-center gap-2">
                <Phone className="h-3.5 w-3.5 shrink-0 text-[#0052CC] dark:text-[#00A3FF]" />
                <span className="tabular-nums">{order.customer.phone}</span>
              </div>
              <div className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0052CC] dark:text-[#00A3FF]" />
                <span>
                  {order.customer.address} ({DELIVERY_FEES[order.customer.deliveryArea].label})
                </span>
              </div>
            </div>

            <div className="mt-4 space-y-2 border-y border-slate-200 py-4 text-xs dark:border-white/10">
              {order.items.map((item) => (
                <div
                  key={`${item.productId}-${item.size}`}
                  className="flex items-center justify-between gap-3"
                >
                  <span className="text-slate-600 dark:text-slate-300">
                    {item.name} ({item.size}) &times; {item.quantity}
                  </span>
                  <span className="font-semibold text-[#0F172A] dark:text-white tabular-nums shrink-0">
                    {formatBdt(item.unitPrice * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-4 space-y-1.5 text-xs">
              <div className="flex justify-between text-slate-500 dark:text-slate-400">
                <span>মোট মূল্য</span>
                <span className="tabular-nums text-[#0F172A] dark:text-slate-200">
                  {formatBdt(order.subtotal)}
                </span>
              </div>
              <div className="flex justify-between text-slate-500 dark:text-slate-400">
                <span>ডেলিভারি চার্জ</span>
                <span className="tabular-nums text-[#0F172A] dark:text-slate-200">
                  {formatBdt(order.deliveryCharge)}
                </span>
              </div>
              <div className="flex justify-between pt-2 text-sm font-bold text-[#0F172A] dark:text-white">
                <span>মোট দিতে হবে (হাতে পেয়ে)</span>
                <span className="font-display text-base tabular-nums text-[#0052CC] dark:text-[#7DD3FC]">
                  {formatBdt(order.totalAmount)}
                </span>
              </div>
            </div>

            <div className="mt-6 space-y-2.5">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#25D366] hover:bg-[#20bd5a] text-sm font-semibold text-white shadow-[0_10px_28px_-8px_rgba(37,211,102,0.55)] transition-all active:scale-[0.98]"
              >
                <WhatsAppIcon className="h-5 w-5" />
                WhatsApp-এ অর্ডার পাঠান ({HELPLINE_DISPLAY})
              </a>

              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 text-xs font-semibold text-[#0F172A] hover:bg-slate-50 dark:border-white/15 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10 cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="h-4 w-4 text-emerald-500" />
                      কপি হয়েছে
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" />
                      রিসিট কপি করুন
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="royal-btn inline-flex h-11 flex-1 items-center justify-center rounded-xl px-4 text-xs font-semibold text-white cursor-pointer"
                >
                  কেনাকাটা চালিয়ে যান
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
