// StepIndicator.jsx
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const STEPS = [
  { num: 1, label: 'Welcome',    icon: '✉' },
  { num: 2, label: 'Your Story', icon: '✦' },
  { num: 3, label: 'Gallery',    icon: '⊞' },
  { num: 4, label: 'Social',     icon: '♥' },
  { num: 5, label: 'Countdown',  icon: '◎' },
  { num: 6, label: 'Celebrate',  icon: '♛' },
];

const StepIndicator = ({ currentStep, totalSteps = 6 }) => {
  const visible = STEPS.filter(s => s.num <= totalSteps);

  return (
    <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[100]">
      {/* Outer pill container */}
      <motion.div
        initial={{ opacity: 0, y: -16, scale: 0.9 }}
        animate={{ opacity: 1, y: 0,  scale: 1 }}
        transition={{ type: 'spring', stiffness: 350, damping: 30, delay: 0.3 }}
        className="flex items-center gap-0.5 sm:gap-1
                   rounded-full px-3 py-2 sm:px-4 sm:py-2.5
                   border border-white/10
                   shadow-[0_8px_32px_rgba(0,0,0,0.4),0_0_0_1px_rgba(212,175,55,0.08)]"
        style={{
          background: 'linear-gradient(135deg, rgba(5,46,22,0.95) 0%, rgba(6,78,59,0.95) 100%)',
          backdropFilter: 'blur(20px)',
        }}
      >
        {visible.map((step, i) => {
          const isDone   = currentStep > step.num;
          const isActive = currentStep === step.num;
          const isPending = currentStep < step.num;

          return (
            <React.Fragment key={step.num}>
              {/* Step node */}
              <motion.div
                title={step.label}
                initial={false}
                animate={{ scale: isActive ? 1.12 : 1 }}
                transition={{ type: 'spring', stiffness: 400, damping: 22 }}
                className="relative shrink-0"
              >
                <motion.div
                  animate={{
                    background: isDone
                      ? 'linear-gradient(135deg, rgba(52,211,153,0.25), rgba(16,185,129,0.15))'
                      : isActive
                        ? 'linear-gradient(135deg, rgba(212,175,55,0.9), rgba(251,191,36,0.7))'
                        : 'rgba(255,255,255,0.04)',
                  }}
                  transition={{ duration: 0.35 }}
                  className={`
                    relative flex items-center justify-center
                    w-7 h-7 sm:w-8 sm:h-8 rounded-full
                    border transition-colors duration-300
                    ${isDone
                      ? 'border-emerald-400/40'
                      : isActive
                        ? 'border-yellow-400/70 shadow-[0_0_12px_rgba(212,175,55,0.45)]'
                        : 'border-white/8'
                    }
                  `}
                >
                  {/* Icon / check */}
                  <AnimatePresence mode="wait">
                    {isDone ? (
                      <motion.span
                        key="check"
                        initial={{ scale: 0, rotate: -30 }}
                        animate={{ scale: 1, rotate: 0 }}
                        exit={{ scale: 0 }}
                        transition={{ type: 'spring', stiffness: 500, damping: 25 }}
                        className="text-emerald-400 text-[11px] font-bold"
                      >
                        ✓
                      </motion.span>
                    ) : (
                      <motion.span
                        key="icon"
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className={`text-[12px] leading-none
                          ${isActive ? 'text-green-950' : 'text-white/25'}`}
                      >
                        {step.icon}
                      </motion.span>
                    )}
                  </AnimatePresence>

                  {/* Active pulse ring */}
                  {isActive && (
                    <motion.span
                      className="absolute inset-0 rounded-full border border-yellow-400/50"
                      animate={{ scale: [1, 1.6], opacity: [0.7, 0] }}
                      transition={{ repeat: Infinity, duration: 1.6, ease: 'easeOut' }}
                    />
                  )}
                </motion.div>

                {/* Step label tooltip (desktop) */}
                {isActive && (
                  <motion.div
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="absolute -bottom-6 left-1/2 -translate-x-1/2
                               whitespace-nowrap text-[8px] font-['Cinzel']
                               tracking-[0.15em] uppercase text-yellow-400/60
                               hidden sm:block pointer-events-none"
                  >
                    {step.label}
                  </motion.div>
                )}
              </motion.div>

              {/* Connector */}
              {i < visible.length - 1 && (
                <div className="relative h-px w-3 sm:w-5 mx-0.5 shrink-0 overflow-hidden rounded-full
                                bg-white/6">
                  <motion.div
                    className="absolute inset-0 rounded-full"
                    animate={{
                      background: isDone
                        ? 'linear-gradient(90deg, rgba(52,211,153,0.5), rgba(212,175,55,0.5))'
                        : 'transparent',
                      width: isDone ? '100%' : '0%',
                    }}
                    transition={{ duration: 0.5, ease: 'easeOut' }}
                  />
                </div>
              )}
            </React.Fragment>
          );
        })}
      </motion.div>
    </div>
  );
};

export default StepIndicator;