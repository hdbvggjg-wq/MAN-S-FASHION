import { motion } from 'framer-motion';
import { WHATSAPP_HELP_URL } from '../data/products';
import { WhatsAppIcon } from './WhatsAppIcon';

export function FloatingWhatsAppButton() {
  return (
    <div className="fixed bottom-5 right-4 z-[60] flex items-center gap-2.5 sm:bottom-6 sm:right-6">
      <a
        href={WHATSAPP_HELP_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="hidden sm:inline-flex items-center rounded-xl border border-slate-200/90 bg-white/85 px-3 py-1.5 text-xs font-semibold text-[#0F172A] shadow-lg backdrop-blur-xl transition-colors hover:border-[#25D366]/60 dark:border-white/15 dark:bg-[#0B1224]/85 dark:text-slate-100 whitespace-nowrap"
      >
        কিছু জানতে WhatsApp করুন
      </a>

      <motion.a
        href={WHATSAPP_HELP_URL}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="WhatsApp-এ যোগাযোগ করুন (01919350961)"
        whileHover={{ scale: 1.08, y: -2 }}
        whileTap={{ scale: 0.94 }}
        transition={{ type: 'spring', stiffness: 360, damping: 24 }}
        className="relative inline-flex h-13 w-13 items-center justify-center rounded-full border border-white/30 bg-[#25D366] text-white shadow-[0_12px_30px_-6px_rgba(37,211,102,0.65)] hover:bg-[#20bd5a]"
      >
        <WhatsAppIcon className="h-7 w-7" />
        <span
          className="pointer-events-none absolute -inset-1 rounded-full border border-[#25D366]/45 animate-ping opacity-40"
          aria-hidden="true"
        />
      </motion.a>
    </div>
  );
}
