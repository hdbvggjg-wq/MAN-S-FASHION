import { motion, useAnimationControls } from 'framer-motion';
import { Trash2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

interface HoldToConfirmButtonProps {
  onConfirm: () => void;
  holdDurationMs?: number;
  label?: string;
  confirmingLabel?: string;
  ariaLabel: string;
  className?: string;
}

/**
 * Press-and-hold safety action button (e.g., deleting a saved order receipt)
 * with smooth horizontal liquid fill progress so stray taps never delete data.
 */
export function HoldToConfirmButton({
  onConfirm,
  holdDurationMs = 700,
  label = 'মুছুন',
  confirmingLabel = 'ধরে রাখুন...',
  ariaLabel,
  className = '',
}: HoldToConfirmButtonProps) {
  const [holding, setHolding] = useState(false);
  const timerRef = useRef<number | null>(null);
  const barControls = useAnimationControls();

  const clearTimer = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  useEffect(() => () => clearTimer(), []);

  const startHold = () => {
    if (holding) return;
    setHolding(true);
    barControls.stop();
    void barControls.start({
      scaleX: 1,
      transition: { duration: holdDurationMs / 1000, ease: 'linear' },
    });
    timerRef.current = window.setTimeout(() => {
      clearTimer();
      setHolding(false);
      void barControls.set({ scaleX: 0 });
      onConfirm();
    }, holdDurationMs);
  };

  const cancelHold = () => {
    if (!holding) return;
    clearTimer();
    setHolding(false);
    barControls.stop();
    void barControls.start({
      scaleX: 0,
      transition: { duration: 0.22, ease: [0.16, 1, 0.3, 1] },
    });
  };

  return (
    <motion.button
      type="button"
      aria-label={ariaLabel}
      title="চেপে ধরে মুছুন"
      whileTap={{ scale: 0.95 }}
      onPointerDown={startHold}
      onPointerUp={cancelHold}
      onPointerLeave={cancelHold}
      onPointerCancel={cancelHold}
      onKeyDown={(e) => {
        if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) {
          e.preventDefault();
          startHold();
        }
      }}
      onKeyUp={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          cancelHold();
        }
      }}
      className={`relative inline-flex h-8 shrink-0 select-none items-center gap-1 overflow-hidden rounded-lg border px-2.5 text-[11px] font-semibold transition-colors cursor-pointer touch-none ${
        holding
          ? 'border-rose-500/80 text-rose-700 dark:border-rose-400/80 dark:text-rose-200'
          : 'border-slate-200/90 bg-white/70 text-slate-500 hover:border-rose-300 hover:text-rose-600 dark:border-white/12 dark:bg-white/[0.04] dark:text-slate-400 dark:hover:border-rose-500/45 dark:hover:text-rose-300'
      } ${className}`}
    >
      {/* Filling progress track */}
      <motion.span
        aria-hidden="true"
        initial={{ scaleX: 0 }}
        animate={barControls}
        className="pointer-events-none absolute inset-0 origin-left bg-rose-500/22 dark:bg-rose-500/32"
      />
      <Trash2 className="relative z-10 h-3.5 w-3.5 shrink-0" />
      <span className="relative z-10 whitespace-nowrap">
        {holding ? confirmingLabel : label}
      </span>
    </motion.button>
  );
}
