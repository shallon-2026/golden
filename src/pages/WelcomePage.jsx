// WelcomePage.jsx
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useApp } from '../context/AppContext';
import { useAudio } from '../hooks/useAudio';
import GoldInput from '../components/ui/GoldInput';
import toast from 'react-hot-toast';

/* ───────────────────────────────────────── */
/* Shared Styles */
/* ───────────────────────────────────────── */

const pageStyle = {
  position: 'relative',
  display: 'flex',
  minHeight: '100vh',
  alignItems: 'center',
  justifyContent: 'center',
  overflow: 'hidden',
  padding: '48px 16px',
  background: 'linear-gradient(135deg,#052e16,#022c22,#064e3b)',
};

const cardStyle = {
  position: 'relative',
  overflow: 'hidden',
  borderRadius: '24px',
  border: '1px solid rgba(212,175,55,0.25)',
  background: 'linear-gradient(135deg,rgba(5,46,22,0.95),rgba(6,78,59,0.95))',
  backdropFilter: 'blur(12px)',
  boxShadow:
    '0 30px 80px rgba(0,0,0,0.6), 0 0 40px rgba(212,175,55,0.08)',
  padding: '48px',
  textAlign: 'center',
  maxWidth: '520px',
  width: '100%',
};

const goldGradientText = {
  background: 'linear-gradient(to bottom,#fef08a,#facc15,#b45309)',
  WebkitBackgroundClip: 'text',
  WebkitTextFillColor: 'transparent',
};

const primaryButtonEnabled = {
  width: '100%',
  padding: '16px',
  borderRadius: '16px',
  fontWeight: 600,
  fontSize: '14px',
  border: 'none',
  cursor: 'pointer',
  background: 'linear-gradient(to right,#facc15,#fbbf24,#facc15)',
  color: '#052e16',
  boxShadow: '0 4px 20px rgba(212,175,55,0.35)',
  transition: 'all 0.3s ease',
};

const primaryButtonDisabled = {
  ...primaryButtonEnabled,
  background: 'rgba(255,255,255,0.05)',
  color: 'rgba(255,255,255,0.2)',
  border: '1px solid rgba(255,255,255,0.1)',
  cursor: 'not-allowed',
  boxShadow: 'none',
};

/* ───────────────────────────────────────── */
/* Decorative Corner Accent */
/* ───────────────────────────────────────── */

const CornerAccent = ({ position }) => {
  const map = {
    tl: { top: 16, left: 16 },
    tr: { top: 16, right: 16, transform: 'rotate(90deg)' },
    bl: { bottom: 16, left: 16, transform: 'rotate(-90deg)' },
    br: { bottom: 16, right: 16, transform: 'rotate(180deg)' },
  };

  return (
    <div
      style={{
        position: 'absolute',
        width: 24,
        height: 24,
        pointerEvents: 'none',
        ...map[position],
      }}
    >
      <div
        style={{
          width: '100%',
          height: 1,
          background:
            'linear-gradient(to right, rgba(212,175,55,0.4), transparent)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: 1,
          height: '100%',
          background:
            'linear-gradient(to bottom, rgba(212,175,55,0.4), transparent)',
        }}
      />
    </div>
  );
};

/* ───────────────────────────────────────── */
/* Component */
/* ───────────────────────────────────────── */

const WelcomePage = ({ sparkler }) => {
  const { createSession, isLoading, advanceStep, username } = useApp();
  const { playSound } = useAudio();

  const [phase, setPhase] = useState(username ? 'username' : 'envelope');
  const [nameVal, setNameVal] = useState(username || '');
  const [error, setError] = useState('');
  const [sealed, setSealed] = useState(true);

  const handleUnseal = () => {
    playSound('unseal');
    setSealed(false);
    setTimeout(() => setPhase('username'), 600);
  };

  const handleSubmit = async () => {
    const trimmed = nameVal.trim();
    if (trimmed.length < 2) {
      setError('Please enter at least 2 characters');
      return;
    }

    setError('');
    try {
      await createSession(trimmed);
      playSound('success');
      setTimeout(() => advanceStep(2), 500);
    } catch (err) {
      toast.error(err.message || 'Could not start session.');
    }
  };

  return (
    <div style={pageStyle}>
      <AnimatePresence mode="wait">
        {/* ENVELOPE */}
        {phase === 'envelope' && (
          <motion.div
            key="envelope"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6 }}
            style={cardStyle}
          >
            {['tl', 'tr', 'bl', 'br'].map((p) => (
              <CornerAccent key={p} position={p} />
            ))}

            <h1
              style={{
                ...goldGradientText,
                fontSize: '40px',
                fontWeight: 900,
                marginBottom: 12,
              }}
            >
              The Golden Sovereign
            </h1>

            <p style={{ color: 'rgba(255,255,255,0.5)', marginBottom: 40 }}>
              Break the golden seal to begin your experience.
            </p>

            <motion.button
              onClick={handleUnseal}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              style={{
                width: 120,
                height: 120,
                borderRadius: '50%',
                border: '4px solid rgba(255,255,255,0.2)',
                background:
                  'linear-gradient(135deg,#fde047,#facc15,#d97706)',
                fontSize: 36,
                fontWeight: 900,
                cursor: 'pointer',
                boxShadow:
                  '0 8px 30px rgba(212,175,55,0.4)',
              }}
            >
              A
            </motion.button>
          </motion.div>
        )}

        {/* ══════════════════════ USERNAME PHASE ══════════════════════ */}
{phase === 'username' && (
  <motion.div
    key="username"
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
    transition={{ duration: 0.5 }}
    style={{
      position: 'relative',
      zIndex: 10,
      width: '100%',
      maxWidth: '420px',
      margin: '0 auto',
      padding: '20px',
    }}
  >
    <motion.div
      initial={{ scale: 0.7, rotate: -8, opacity: 0 }}
      animate={{ scale: 1, rotate: 0, opacity: 1 }}
      transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      style={{
        borderRadius: '28px',
        padding: '40px 28px',
        background:
          'linear-gradient(135deg, rgba(5,46,22,0.95), rgba(6,78,59,0.95))',
        border: '1px solid rgba(212,175,55,0.25)',
        backdropFilter: 'blur(14px)',
        boxShadow:
          '0 40px 90px rgba(0,0,0,0.65), 0 0 40px rgba(212,175,55,0.08)',
        textAlign: 'center',
      }}
    >
      {/* Crown */}
      <motion.div
        initial={{ y: -80, scale: 0.5, opacity: 0 }}
        animate={{ y: 0, scale: 1, opacity: 1 }}
        transition={{ delay: 0.2, type: 'spring', stiffness: 180 }}
        style={{
          fontSize: '40px',
          marginBottom: '20px',
        }}
      >
        👑
      </motion.div>

      {/* Title */}
      <motion.h2
        initial={{ x: -120, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ delay: 0.35, duration: 0.7 }}
        style={{
          fontSize: '28px',
          fontWeight: 800,
          marginBottom: '10px',
          background:
            'linear-gradient(to bottom,#fef08a,#facc15,#b45309)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
        }}
      >
        Welcome, Sovereign
      </motion.h2>

      {/* Subtitle */}
      <motion.p
        initial={{ x: 120, opacity: 0 }}
        animate={{ x: 0, opacity: 0.6 }}
        transition={{ delay: 0.45, duration: 0.7 }}
        style={{
          fontSize: '14px',
          marginBottom: '32px',
          color: 'white',
        }}
      >
        Enter your name to personalise your royal experience.
      </motion.p>

      {/* Input */}
      <motion.div
        initial={{ y: 100, opacity: 0, scale: 0.9 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        transition={{ delay: 0.6, duration: 0.7 }}
        style={{ marginBottom: '22px' }}
      >
        <div style={{ position: 'relative' }}>
          <input
            value={nameVal}
            onChange={(e) => {
              setNameVal(e.target.value);
              setError('');
            }}
            onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
            placeholder="Your Royal Name"
            maxLength={50}
            style={{
              width: '100%',
              padding: '16px 18px',
              borderRadius: '16px',
              fontSize: '15px',
              border: error
                ? '1px solid #dc2626'
                : '1px solid rgba(212,175,55,0.3)',
              background: 'rgba(255,255,255,0.04)',
              color: 'white',
              outline: 'none',
              transition: 'all 0.3s ease',
              boxShadow:
                'inset 0 0 0 1px rgba(212,175,55,0.05)',
            }}
            onFocus={(e) => {
              e.target.style.boxShadow =
                '0 0 0 2px rgba(212,175,55,0.4)';
            }}
            onBlur={(e) => {
              e.target.style.boxShadow =
                'inset 0 0 0 1px rgba(212,175,55,0.05)';
            }}
          />

          {/* Glow underline */}
          <motion.div
            layout
            style={{
              height: '2px',
              marginTop: '6px',
              borderRadius: '4px',
              background:
                nameVal.length > 0
                  ? 'linear-gradient(to right,#facc15,#fbbf24)'
                  : 'transparent',
            }}
          />
        </div>

        {error && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            style={{
              color: '#f87171',
              fontSize: '12px',
              marginTop: '6px',
            }}
          >
            {error}
          </motion.div>
        )}
      </motion.div>

      {/* Button */}
      <motion.button
        initial={{ scale: 0.6, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.75, duration: 0.5 }}
        onClick={handleSubmit}
        disabled={nameVal.trim().length < 2 || isLoading}
        whileHover={{
          scale: nameVal.trim().length >= 2 ? 1.04 : 1,
        }}
        whileTap={{
          scale: nameVal.trim().length >= 2 ? 0.95 : 1,
        }}
        style={{
          width: '100%',
          padding: '16px',
          borderRadius: '18px',
          fontWeight: 700,
          fontSize: '14px',
          border: 'none',
          cursor:
            nameVal.trim().length >= 2
              ? 'pointer'
              : 'not-allowed',
          background:
            nameVal.trim().length >= 2
              ? 'linear-gradient(to right,#facc15,#fbbf24,#facc15)'
              : 'rgba(255,255,255,0.05)',
          color:
            nameVal.trim().length >= 2
              ? '#052e16'
              : 'rgba(255,255,255,0.3)',
          boxShadow:
            nameVal.trim().length >= 2
              ? '0 8px 30px rgba(212,175,55,0.4)'
              : 'none',
          transition: 'all 0.3s ease',
        }}
      >
        {isLoading
          ? 'Creating your experience...'
          : 'Begin My Golden Journey →'}
      </motion.button>

      {/* Footer */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.4 }}
        transition={{ delay: 1 }}
        style={{
          fontSize: '11px',
          marginTop: '18px',
          letterSpacing: '2px',
          color: '#facc15',
          textTransform: 'uppercase',
        }}
      >
        ✦ Private & Personalised ✦
      </motion.p>
    </motion.div>
  </motion.div>
)}


      </AnimatePresence>
    </div>
  );
};

export default WelcomePage;