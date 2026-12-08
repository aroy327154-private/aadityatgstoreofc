import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { BrandLogo } from './BrandLogo';

/**
 * Circular ("Gol Gol") Radial Page Portal wrapper:
 * Expansively morphs each screen open from a central circle with spring scale & blur settle,
 * paired with a brief concentric liquid-glass ring ripple on enter.
 */
export const CircularPortalPage: React.FC<{
  pageKey: string;
  children: React.ReactNode;
}> = ({ pageKey, children }) => {
  return (
    <motion.div
      key={pageKey}
      initial={{
        opacity: 0,
        scale: 0.985,
        y: 8,
      }}
      animate={{
        opacity: 1,
        scale: 1,
        y: 0,
      }}
      exit={{
        opacity: 0,
        y: -4,
        transition: { duration: 0.09, ease: 'easeOut' },
      }}
      transition={{
        type: 'spring',
        stiffness: 440,
        damping: 32,
        mass: 0.78,
      }}
      className="relative"
    >
      {children}
    </motion.div>
  );
};

/**
 * Non-blocking Opening Portal (0.55s):
 * Smooth circular emblem fade into the pure black liquid-glass workspace.
 */
export const CircularIntroSplash: React.FC = () => {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const timer = window.setTimeout(() => setVisible(false), reduced ? 10 : 540);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="v22-circular-intro"
          aria-hidden="true"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.04 }}
          transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
          className="pointer-events-none fixed inset-0 z-[100] flex items-center justify-center bg-black/92"
        >
          <div className="relative flex items-center justify-center">
            <motion.span
              initial={{ scale: 0.55, opacity: 0.8 }}
              animate={{ scale: 2.2, opacity: 0 }}
              transition={{ duration: 0.52, ease: [0.16, 1, 0.3, 1] }}
              className="absolute w-28 h-28 rounded-full border border-white/35 shadow-[0_0_40px_rgba(255,255,255,0.20)]"
            />
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 1.12, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 420, damping: 28 }}
              className="relative px-6 py-4 rounded-full bg-white/[0.08] border border-white/25 shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_20px_60px_rgba(0,0,0,0.9)]"
            >
              <BrandLogo inverted size="md" />
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
