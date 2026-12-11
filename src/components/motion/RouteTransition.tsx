import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';

const EASE = [0.76, 0, 0.24, 1] as const;

/**
 * Navy and gold curtain that lifts to reveal the new page. It never blocks clicks and
 * never delays navigation: the new page is already rendered underneath.
 */
export function RouteTransition() {
  const { pathname } = useLocation();
  const reducedMotion = useReducedMotion();
  const [route, setRoute] = useState({ pathname, visits: 0 });

  // Updated during render so the curtain is in the same paint as the new page
  if (route.pathname !== pathname) {
    setRoute({ pathname, visits: route.visits + 1 });
  }

  // No curtain on first load, in the admin portal, or when the visitor prefers less motion
  if (route.visits === 0 || reducedMotion || pathname.startsWith('/admin')) return null;

  return (
    <div
      key={route.visits}
      aria-hidden="true"
      className="route-curtain pointer-events-none fixed inset-0 z-[60] overflow-hidden no-print"
    >
      <motion.div
        className="absolute inset-0 bg-[#C6A15B]"
        initial={{ y: '0%' }}
        animate={{ y: '-101%' }}
        transition={{ duration: 0.55, delay: 0.2, ease: EASE }}
      />
      <motion.div
        className="absolute inset-0 flex items-center justify-center bg-[#0B1930]"
        initial={{ y: '0%' }}
        animate={{ y: '-101%' }}
        transition={{ duration: 0.55, delay: 0.12, ease: EASE }}
      >
        <motion.img
          src="/logo/android-chrome-192x192.png"
          alt=""
          className="h-20 w-20 rounded-2xl bg-white p-1.5"
          initial={{ scale: 0.7, opacity: 0.4 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.18, ease: 'easeOut' }}
        />
      </motion.div>
    </div>
  );
}
