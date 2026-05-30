// Framer Motion variant presets for consistent animations
export const variants = {
  pageEnter: {
    initial:   { opacity: 0, scale: 0.97, y: 20 },
    animate:   { opacity: 1, scale: 1,    y: 0  },
    exit:      { opacity: 0, scale: 0.97, y: -20 },
    transition:{ duration: 0.7, ease: [0.25, 1, 0.5, 1] },
  },

  fadeUp: {
    initial:   { opacity: 0, y: 40 },
    animate:   { opacity: 1, y: 0  },
    transition:{ duration: 0.7, ease: [0.25, 1, 0.5, 1] },
  },

  scaleIn: {
    initial:   { opacity: 0, scale: 0.8 },
    animate:   { opacity: 1, scale: 1   },
    transition:{ duration: 0.5, ease: [0.175, 0.885, 0.32, 1.275] },
  },

  staggerContainer: {
    animate: { transition: { staggerChildren: 0.1, delayChildren: 0.2 } },
  },

  staggerItem: {
    initial: { opacity: 0, y: 30 },
    animate: { opacity: 1, y: 0  },
  },

  slideInLeft: {
    initial:   { opacity: 0, x: -60 },
    animate:   { opacity: 1, x: 0   },
    transition:{ duration: 0.6, ease: [0.25, 1, 0.5, 1] },
  },

  slideInRight: {
    initial:   { opacity: 0, x: 60 },
    animate:   { opacity: 1, x: 0  },
    transition:{ duration: 0.6, ease: [0.25, 1, 0.5, 1] },
  },

  popIn: {
    initial:   { scale: 0, opacity: 0 },
    animate:   { scale: 1, opacity: 1 },
    transition:{ type: 'spring', stiffness: 400, damping: 25 },
  },
};

export const transition = {
  spring:     { type: 'spring', stiffness: 300, damping: 30 },
  smooth:     { ease: [0.25, 1, 0.5, 1], duration: 0.7 },
  fast:       { duration: 0.3, ease: 'easeOut' },
  bouncy:     { type: 'spring', stiffness: 400, damping: 20 },
};