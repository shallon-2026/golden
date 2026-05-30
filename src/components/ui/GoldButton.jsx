// GoldButton.jsx
import React from 'react';
import { motion } from 'framer-motion';

const GoldButton = ({
  children,
  onClick,
  variant   = 'solid',
  size      = 'md',
  disabled  = false,
  loading   = false,
  className = '',
  icon,
  type      = 'button',
  ...props
}) => {

  const sizes = {
    sm: 'px-5 py-2.5 text-[11px] tracking-[0.18em]',
    md: 'px-7 py-3.5 text-[11px] tracking-[0.2em]',
    lg: 'px-10 py-4.5 text-[12px] tracking-[0.22em]',
  };

  const isDisabled = disabled || loading;

  return (
    <motion.button
      type={type}
      whileTap={isDisabled ? {} : { scale: 0.96 }}
      whileHover={isDisabled ? {} : { scale: 1.02 }}
      onClick={isDisabled ? undefined : onClick}
      disabled={isDisabled}
      className={`
        relative inline-flex items-center justify-center gap-2.5
        font-['Cinzel'] font-semibold uppercase rounded-xl
        transition-all duration-300 select-none overflow-hidden
        w-full shrink-0
        ${sizes[size]}
        ${variant === 'solid' ? `
          bg-gradient-to-r from-amber-600 via-yellow-400 to-amber-500
          text-green-950
          shadow-[0_4px_20px_rgba(212,175,55,0.35),inset_0_1px_0_rgba(255,255,255,0.25)]
          hover:shadow-[0_6px_30px_rgba(212,175,55,0.55),inset_0_1px_0_rgba(255,255,255,0.3)]
          disabled:opacity-40 disabled:cursor-not-allowed
          disabled:shadow-none
        ` : ''}
        ${variant === 'ghost' ? `
          bg-transparent
          border border-yellow-400/40
          text-yellow-400
          hover:bg-yellow-400/8
          hover:border-yellow-400/70
          hover:text-yellow-300
          disabled:opacity-30 disabled:cursor-not-allowed
        ` : ''}
        ${variant === 'minimal' ? `
          bg-transparent text-yellow-400/80
          hover:text-yellow-300 underline-offset-4 hover:underline
          disabled:opacity-30 disabled:cursor-not-allowed
        ` : ''}
        ${className}
      `}
      {...props}
    >
      {/* Shimmer for solid */}
      {variant === 'solid' && !isDisabled && (
        <motion.span
          className="absolute inset-0 pointer-events-none"
          animate={{ x: ['-100%', '200%'] }}
          transition={{ duration: 2.5, repeat: Infinity, ease: 'linear', repeatDelay: 1.5 }}
          style={{
            background: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.22) 50%, transparent 100%)',
            width: '60%',
          }}
        />
      )}

      {/* Border glow for ghost on hover */}
      {variant === 'ghost' && !isDisabled && (
        <span className="absolute inset-0 rounded-xl pointer-events-none
                         shadow-[inset_0_0_0_1px_rgba(212,175,55,0)]
                         hover:shadow-[inset_0_0_12px_rgba(212,175,55,0.1)]
                         transition-all duration-300" />
      )}

      {loading ? (
        <span className="flex items-center gap-2.5">
          <motion.span
            animate={{ rotate: 360 }}
            transition={{ duration: 0.9, repeat: Infinity, ease: 'linear' }}
            className="inline-block w-3.5 h-3.5 rounded-full
                       border-2 border-current/20 border-t-current"
          />
          <span className="font-['Lato'] font-light tracking-wider">Processing…</span>
        </span>
      ) : (
        <span className="flex items-center justify-center gap-2.5 w-full relative z-10">
          {icon && <span className="shrink-0 text-sm">{icon}</span>}
          {children}
        </span>
      )}
    </motion.button>
  );
};

export default GoldButton;