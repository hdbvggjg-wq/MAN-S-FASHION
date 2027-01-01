import { motion, useScroll, useSpring } from 'framer-motion';

export function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001,
  });

  return (
    <motion.div
      style={{ scaleX }}
      className="fixed top-0 left-0 right-0 z-[70] h-[2px] origin-left bg-gradient-to-r from-[#0052CC] via-[#00A3FF] to-[#E2E8F0] shadow-[0_0_12px_rgba(0,163,255,0.85)] pointer-events-none"
      aria-hidden="true"
    />
  );
}
