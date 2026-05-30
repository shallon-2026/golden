// LoadingScreen.jsx
import React from 'react';
import { motion } from 'framer-motion';

const LoadingScreen = ({ message = 'Loading…' }) => (
  <div className="fixed inset-0 z-[9000] flex flex-col items-center justify-center
                  bg-gradient-to-br from-green-950 via-emerald-950 to-green-900
                  overflow-hidden">

    {/* Background ambient glows */}
    <div className="absolute inset-0 pointer-events-none">
      <motion.div
        animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.6, 0.3] }}
        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2
                   w-96 h-96 bg-yellow-400/5 rounded-full blur-3xl"
      />
      <motion.div
        animate={{ scale: [1.2, 1, 1.2], opacity: [0.2, 0.5, 0.2] }}
        transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2
                   w-64 h-64 bg-emerald-400/8 rounded-full blur-2xl"
      />

      {/* Subtle grid */}
      <div className="absolute inset-0 opacity-[0.02]"
        style={{
          backgroundImage: `linear-gradient(rgba(212,175,55,0.8) 1px, transparent 1px),
                            linear-gradient(90deg, rgba(212,175,55,0.8) 1px, transparent 1px)`,
          backgroundSize: '60px 60px',
        }} />
    </div>

    {/* Spinner assembly */}
    <div className="relative flex items-center justify-center mb-10">
      {/* Outer ring — slow clockwise */}
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 4, repeat: Infinity, ease: 'linear' }}
        className="absolute w-24 h-24 rounded-full"
        style={{
          background: 'conic-gradient(from 0deg, rgba(212,175,55,0) 0%, rgba(212,175,55,0.9) 100%)',
          WebkitMask: 'radial-gradient(farthest-side, transparent calc(100% - 2.5px), white calc(100% - 2px))',
        }}
      />

      {/* Middle ring — counter-clockwise */}
      <motion.div
        animate={{ rotate: -360 }}
        transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
        className="absolute w-16 h-16 rounded-full"
        style={{
          background: 'conic-gradient(from 180deg, rgba(52,211,153,0) 0%, rgba(52,211,153,0.8) 100%)',
          WebkitMask: 'radial-gradient(farthest-side, transparent calc(100% - 2px), white calc(100% - 1.5px))',
        }}
      />

      {/* Inner dot */}
      <motion.div
        animate={{ scale: [1, 1.2, 1], opacity: [0.6, 1, 0.6] }}
        transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
        className="w-5 h-5 rounded-full bg-gradient-to-br from-yellow-300 to-amber-500
                   shadow-[0_0_15px_rgba(212,175,55,0.6)]"
      />
    </div>

    {/* Message */}
    <motion.p
      animate={{ opacity: [0.5, 1, 0.5] }}
      transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
      className="font-['Cinzel'] text-sm tracking-[0.35em] uppercase
                 text-yellow-400/80 mb-5"
    >
      {message}
    </motion.p>

    {/* Bouncing dots */}
    <div className="flex gap-2 items-center">
      {[0, 1, 2, 3].map(i => (
        <motion.div
          key={i}
          animate={{ y: [0, -10, 0], opacity: [0.3, 1, 0.3] }}
          transition={{
            duration: 1.2,
            repeat: Infinity,
            delay: i * 0.18,
            ease: 'easeInOut',
          }}
          className="rounded-full"
          style={{
            width:      i === 1 || i === 2 ? 6 : 4,
            height:     i === 1 || i === 2 ? 6 : 4,
            background: i % 2 === 0
              ? 'rgba(212,175,55,0.7)'
              : 'rgba(52,211,153,0.7)',
          }}
        />
      ))}
    </div>

    {/* Decorative bottom line */}
    <motion.div
      animate={{ scaleX: [0, 1, 0], opacity: [0, 0.5, 0] }}
      transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
      className="absolute bottom-16 w-32 h-px
                 bg-gradient-to-r from-transparent via-yellow-400/50 to-transparent"
    />
  </div>
);

export default LoadingScreen;