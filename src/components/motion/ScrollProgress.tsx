import { motion, useScroll, useSpring } from 'motion/react';

/** Gold reading-progress line along the top of the window. */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 28, restDelta: 0.001 });

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[3px] origin-left bg-gradient-to-r from-[#9D7938] via-[#C6A15B] to-[#E8CE94] no-print"
    />
  );
}
