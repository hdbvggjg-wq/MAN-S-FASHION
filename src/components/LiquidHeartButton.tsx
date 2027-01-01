import { AnimatePresence, motion } from 'framer-motion';
import { useId, useState } from 'react';

interface LiquidHeartButtonProps {
  active: boolean;
  onToggle: (e: React.MouseEvent<HTMLButtonElement>) => void;
  ariaLabel: string;
  className?: string;
  sizeClass?: string;
}

const DROPLETS = [
  { angle: -90, dist: 16, r: 2.1, color: '#38BDF8' },
  { angle: -30, dist: 17, r: 1.9, color: '#FB7185' },
  { angle: 30, dist: 16, r: 2.0, color: '#F43F5E' },
  { angle: 90, dist: 15, r: 1.7, color: '#7DD3FC' },
  { angle: 150, dist: 17, r: 2.1, color: '#FB7185' },
  { angle: 210, dist: 16, r: 1.8, color: '#38BDF8' },
];

const HEART_PATH =
  'M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z';

/**
 * Tactile Liquid Heart wishlist toggle with rising wave fill,
 * elastic squash-pop spring, and radial droplet burst.
 */
export function LiquidHeartButton({
  active,
  onToggle,
  ariaLabel,
  className = '',
  sizeClass = 'h-4 w-4',
}: LiquidHeartButtonProps) {
  const clipId = useId();
  const [burstKey, setBurstKey] = useState(0);

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!active) {
      setBurstKey((k) => k + 1);
    }
    onToggle(e);
  };

  return (
    <motion.button
      type="button"
      onClick={handleClick}
      aria-label={ariaLabel}
      aria-pressed={active}
      whileTap={{ scale: 0.8 }}
      className={`relative inline-flex items-center justify-center overflow-visible cursor-pointer ${className}`}
    >
      {/* Radial liquid droplet burst on activation */}
      <AnimatePresence>
        {burstKey > 0 && (
          <span
            key={burstKey}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 flex items-center justify-center"
          >
            <motion.span
              initial={{ scale: 0.35, opacity: 0.8 }}
              animate={{ scale: 1.9, opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.52, ease: [0.16, 1, 0.3, 1] }}
              className="absolute h-6 w-6 rounded-full border-2 border-rose-400/80"
            />
            {DROPLETS.map((d, i) => {
              const rad = (d.angle * Math.PI) / 180;
              return (
                <motion.span
                  key={i}
                  initial={{ x: 0, y: 0, scale: 0.4, opacity: 1 }}
                  animate={{
                    x: Math.cos(rad) * d.dist,
                    y: Math.sin(rad) * d.dist,
                    scale: 0,
                    opacity: 0,
                  }}
                  transition={{
                    duration: 0.52,
                    delay: i * 0.015,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  style={{
                    width: d.r * 2,
                    height: d.r * 2,
                    backgroundColor: d.color,
                  }}
                  className="absolute rounded-full"
                />
              );
            })}
          </span>
        )}
      </AnimatePresence>

      {/* Heart SVG with rising liquid wave fill */}
      <motion.svg
        viewBox="0 0 24 24"
        className={`relative z-10 ${sizeClass}`}
        animate={
          active
            ? {
                scale: [1, 0.72, 1.32, 0.94, 1.06, 1],
                scaleX: [1, 1.18, 0.88, 1.08, 0.98, 1],
              }
            : { scale: 1, scaleX: 1 }
        }
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      >
        <defs>
          <clipPath id={clipId}>
            <path d={HEART_PATH} />
          </clipPath>
        </defs>

        {/* Liquid fill wave rising inside clipped heart */}
        <g clipPath={`url(#${clipId})`}>
          <motion.g
            initial={false}
            animate={{ y: active ? 0 : 22 }}
            transition={{ type: 'spring', stiffness: 220, damping: 20 }}
          >
            <motion.path
              d="M-6 2 Q0 -2 6 2 T18 2 T30 2 V26 H-6 Z"
              fill={active ? '#F43F5E' : '#F43F5E'}
              animate={active ? { x: [0, -6, 0] } : { x: 0 }}
              transition={{ duration: 1.1, ease: 'easeInOut' }}
            />
            <rect x="-6" y="4" width="36" height="22" fill="#E11D48" />
          </motion.g>
        </g>

        {/* Heart outline */}
        <path
          d={HEART_PATH}
          fill="none"
          stroke={active ? '#FDA4AF' : 'currentColor'}
          strokeWidth={active ? 1.5 : 1.9}
          strokeLinejoin="round"
        />
      </motion.svg>
    </motion.button>
  );
}
