import { motion, useMotionTemplate, useMotionValue, useSpring, useTransform, useVelocity } from 'framer-motion';
import { type CSSProperties, type ReactNode, useRef } from 'react';

interface VelocityTiltCardProps {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  disabled?: boolean;
  maxTilt?: number;
}

/**
 * 3D perspective tilt card driven by pointer position AND velocity.
 * Inert on touch devices, sold-out items, or prefers-reduced-motion.
 */
export function VelocityTiltCard({
  children,
  className = '',
  style,
  disabled = false,
  maxTilt = 6.5,
}: VelocityTiltCardProps) {
  const cardRef = useRef<HTMLElement>(null);
  const pointerX = useMotionValue(0.5);
  const pointerY = useMotionValue(0.5);

  const velX = useVelocity(pointerX);
  const velY = useVelocity(pointerY);

  const targetRotateY = useTransform([pointerX, velX], ([px, vx]: number[]) => {
    const pos = (px - 0.5) * 2 * maxTilt;
    const boost = Math.max(-3.5, Math.min(3.5, vx * 0.9));
    return Math.max(-(maxTilt + 3), Math.min(maxTilt + 3, pos + boost));
  });

  const targetRotateX = useTransform([pointerY, velY], ([py, vy]: number[]) => {
    const pos = (0.5 - py) * 2 * maxTilt;
    const boost = Math.max(-3.5, Math.min(3.5, -vy * 0.9));
    return Math.max(-(maxTilt + 3), Math.min(maxTilt + 3, pos + boost));
  });

  const rotateX = useSpring(targetRotateX, { stiffness: 260, damping: 24, mass: 0.6 });
  const rotateY = useSpring(targetRotateY, { stiffness: 260, damping: 24, mass: 0.6 });

  const glareX = useTransform(pointerX, [0, 1], ['0%', '100%']);
  const glareY = useTransform(pointerY, [0, 1], ['0%', '100%']);
  const glareOpacity = useMotionValue(0);
  const smoothGlareOpacity = useSpring(glareOpacity, { stiffness: 240, damping: 28 });
  const glareBg = useMotionTemplate`radial-gradient(320px circle at ${glareX} ${glareY}, rgba(125, 211, 252, 0.2), transparent 62%)`;

  const canTilt = () => {
    if (disabled || typeof window === 'undefined') return false;
    const fine = window.matchMedia?.('(pointer: fine)').matches;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    return Boolean(fine && !reduced);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (!canTilt() || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    pointerX.set((e.clientX - rect.left) / rect.width);
    pointerY.set((e.clientY - rect.top) / rect.height);
    glareOpacity.set(1);
  };

  const handleMouseLeave = () => {
    pointerX.set(0.5);
    pointerY.set(0.5);
    glareOpacity.set(0);
  };

  return (
    <motion.article
      ref={cardRef}
      layout
      initial={{ opacity: 0, y: 20, scale: 0.97 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{ type: 'spring', stiffness: 240, damping: 26 }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        ...style,
        transformPerspective: 960,
        rotateX: disabled ? 0 : rotateX,
        rotateY: disabled ? 0 : rotateY,
      }}
      className={className}
    >
      {/* Dynamic pointer-reactive specular reflection */}
      {!disabled && (
        <motion.span
          aria-hidden="true"
          style={{ background: glareBg, opacity: smoothGlareOpacity }}
          className="pointer-events-none absolute inset-0 z-[7] rounded-2xl"
        />
      )}
      {children}
    </motion.article>
  );
}
