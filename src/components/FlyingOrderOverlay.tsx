import { AnimatePresence, motion } from 'framer-motion';
import type { StudioPlateVariant } from '../types/store';
import { StudioGarmentPlate } from './StudioGarmentPlate';

export interface FlyingOrderItem {
  id: string;
  name: string;
  image?: string;
  plateVariant?: StudioPlateVariant;
  startX: number;
  startY: number;
  endX: number;
  endY: number;
}

interface FlyingOrderOverlayProps {
  items: FlyingOrderItem[];
  onComplete: (id: string) => void;
}

/**
 * Animates a glowing studio-lit garment thumbnail along a smooth curved arc
 * directly into the navbar Bag/Order icon when an item is confirmed.
 */
export function FlyingOrderOverlay({ items, onComplete }: FlyingOrderOverlayProps) {
  return (
    <div className="pointer-events-none fixed inset-0 z-[120] overflow-hidden" aria-hidden="true">
      <AnimatePresence>
        {items.map((item) => {
          const midX = (item.startX + item.endX) / 2;
          const arcLift = Math.min(130, Math.max(60, Math.abs(item.endY - item.startY) * 0.35));
          const midY = Math.min(item.startY, item.endY) - arcLift;

          return (
            <motion.div
              key={item.id}
              initial={{
                x: item.startX - 36,
                y: item.startY - 36,
                scale: 1,
                opacity: 1,
                rotate: -6,
              }}
              animate={{
                x: [item.startX - 36, midX - 36, item.endX - 36],
                y: [item.startY - 36, midY - 36, item.endY - 36],
                scale: [1.06, 0.72, 0.22],
                opacity: [1, 0.96, 0.2],
                rotate: [-6, 10, 0],
              }}
              transition={{
                duration: 0.72,
                times: [0, 0.45, 1],
                ease: [0.22, 1, 0.36, 1],
              }}
              onAnimationComplete={() => onComplete(item.id)}
              className="fixed left-0 top-0 h-[72px] w-[72px] overflow-hidden rounded-2xl border-2 border-[#00A3FF] bg-[#0E1729] shadow-[0_0_32px_rgba(0,163,255,0.75),0_18px_36px_-8px_rgba(0,0,0,0.65)]"
            >
              <StudioGarmentPlate
                src={item.image}
                alt={item.name}
                variant={item.plateVariant}
                className="h-full w-full"
              />
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
