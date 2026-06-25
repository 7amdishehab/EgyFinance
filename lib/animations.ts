import type { Variants } from "framer-motion";

/**
 * Shared animation variants — tuned for performance on low-end devices:
 * - Shorter durations (0.4s instead of 0.55–0.7s)
 * - Smaller y offsets (16px instead of 24–40px) — less reflow
 * - Consistent easing curve: [0.22, 1, 0.36, 1] (custom out)
 * - Stagger delays kept small to avoid long animation queues
 */

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] },
  },
};

export const fadeUpSlow: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] },
  },
};

export const fadeIn: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.3 } },
};

export const stagger = (s = 0.06, d = 0): Variants => ({
  hidden: {},
  visible: { transition: { staggerChildren: s, delayChildren: d } },
});

export const staggerFast = (s = 0.05): Variants => ({
  hidden: {},
  visible: { transition: { staggerChildren: s } },
});

export const scaleIn: Variants = {
  hidden: { opacity: 0, scale: 0.95 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] },
  },
};

export const slideRight: Variants = {
  hidden: { opacity: 0, x: -16 },
  visible: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] },
  },
};
