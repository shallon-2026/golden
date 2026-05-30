// GoldInput.jsx
import React, { forwardRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const GoldInput = forwardRef(({
  label,
  error,
  hint,
  icon,
  textarea       = false,
  rows           = 4,
  className      = '',
  containerClass = '',
  ...props
}, ref) => {
  const [focused, setFocused] = useState(false);

  const baseStyle = `
    w-full block
    bg-white/3
    border rounded-xl
    px-4 py-3.5
    text-white/90 text-[13px]
    font-['Lato'] font-light leading-relaxed
    placeholder-white/20
    outline-none
    transition-all duration-300
    ${icon ? 'pl-11' : ''}
    ${error
      ? 'border-red-400/50 bg-red-500/5 focus:border-red-400/80 focus:ring-2 focus:ring-red-400/10'
      : focused
        ? 'border-yellow-400/60 bg-yellow-400/4 ring-2 ring-yellow-400/10'
        : 'border-white/10 hover:border-yellow-400/25'
    }
    ${className}
  `;

  return (
    <div className={`flex flex-col gap-2 w-full ${containerClass}`}>

      {/* Label */}
      {label && (
        <motion.label
          animate={{ color: focused ? 'rgba(251,191,36,0.9)' : 'rgba(255,255,255,0.45)' }}
          transition={{ duration: 0.2 }}
          className="block text-[10px] font-['Cinzel'] font-medium uppercase
                     tracking-[0.2em] text-left"
        >
          {label}
        </motion.label>
      )}

      {/* Input wrapper */}
      <div className="relative w-full">

        {/* Icon */}
        {icon && (
          <div className="absolute left-3.5 top-1/2 -translate-y-1/2 z-10
                          pointer-events-none text-yellow-400/40 text-sm
                          transition-colors duration-300"
               style={{ color: focused ? 'rgba(251,191,36,0.6)' : undefined }}>
            {icon}
          </div>
        )}

        {/* Focus glow */}
        <AnimatePresence>
          {focused && !error && (
            <motion.span
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute -inset-px rounded-xl pointer-events-none"
              style={{ boxShadow: '0 0 0 3px rgba(212,175,55,0.08)' }}
            />
          )}
        </AnimatePresence>

        {textarea ? (
          <textarea
            ref={ref}
            rows={rows}
            className={`${baseStyle} resize-none`}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            {...props}
          />
        ) : (
          <input
            ref={ref}
            className={baseStyle}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            {...props}
          />
        )}
      </div>

      {/* Error message */}
      <AnimatePresence mode="wait">
        {error && (
          <motion.p
            key="error"
            initial={{ opacity: 0, y: -6, height: 0 }}
            animate={{ opacity: 1, y: 0, height: 'auto' }}
            exit={{ opacity: 0, y: -4, height: 0 }}
            transition={{ duration: 0.25 }}
            className="flex items-center gap-1.5 text-[11px] text-red-400
                       font-['Lato'] font-light mt-0.5"
          >
            <span className="w-3.5 h-3.5 rounded-full bg-red-400/15 border border-red-400/30
                             flex items-center justify-center shrink-0 text-[8px]">
              !
            </span>
            {error}
          </motion.p>
        )}
      </AnimatePresence>

      {/* Hint */}
      {hint && !error && (
        <p className="text-[11px] text-white/25 font-['Lato'] font-light mt-0.5 text-left">
          {hint}
        </p>
      )}
    </div>
  );
});

GoldInput.displayName = 'GoldInput';
export default GoldInput;