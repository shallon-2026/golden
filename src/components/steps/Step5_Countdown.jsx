import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useApp } from '../../context/AppContext';
import { useAudio } from '../../hooks/useAudio';

const COUNTDOWN_FROM = 10;

const NUMBER_STYLES = [
  { scale: 4,   rotate:  0,  color: 'from-gold-300 to-gold-600',   blur: '0px' },
  { scale: 3.8, rotate: -5,  color: 'from-gold-200 to-gold-500',   blur: '2px' },
  { scale: 4.2, rotate:  8,  color: 'from-white to-gold-400',      blur: '0px' },
  { scale: 3.5, rotate: -3,  color: 'from-gold-400 to-amber-600',  blur: '1px' },
  { scale: 4.5, rotate:  5,  color: 'from-gold-100 to-gold-500',   blur: '0px' },
  { scale: 3.9, rotate: -8,  color: 'from-gold-300 to-gold-700',   blur: '2px' },
  { scale: 4.1, rotate:  3,  color: 'from-white to-amber-400',     blur: '0px' },
  { scale: 4.3, rotate: -6,  color: 'from-gold-200 to-gold-600',   blur: '1px' },
  { scale: 3.7, rotate:  7,  color: 'from-gold-400 to-gold-200',   blur: '0px' },
  { scale: 5.0, rotate:  0,  color: 'from-white via-gold-200 to-gold-500', blur: '0px' },
];

const MESSAGES = [
  'The journey begins…',
  'Clear the path…',
  'Breathe in the magic…',
  'Feel the energy…',
  'Almost there…',
  'The universe aligns…',
  'Your moment awaits…',
  'Hearts are ready…',
  'The stars bow down…',
  'Step into your glory…',
];

const Step5_Countdown = ({ onNext, sparkler }) => {
  const { username } = useApp();
  const { playSound }= useAudio();

  const [count,     setCount]     = useState(null);   // null = "getting ready" phase
  const [phase,     setPhase]     = useState('intro'); // intro | countdown | blast
  const [message,   setMessage]   = useState('');
  const [particles, setParticles] = useState([]);
  const intervalRef               = useRef(null);
  const blastRef                  = useRef(null);

  // Generate floating particles around the number
  const genParticles = useCallback((n) => {
    return Array.from({ length: 12 }, (_, i) => ({
      id:    i,
      angle: (360 / 12) * i + Math.random() * 20,
      dist:  120 + Math.random() * 60,
      size:  3 + Math.random() * 5,
      delay: Math.random() * 0.4,
      dur:   0.8 + Math.random() * 0.6,
    }));
  }, []);

  // Start countdown after intro
  useEffect(() => {
    const introTimer = setTimeout(() => {
      setPhase('countdown');
      setCount(COUNTDOWN_FROM);
    }, 2000);
    return () => clearTimeout(introTimer);
  }, []);

  // Tick each second
  useEffect(() => {
    if (phase !== 'countdown' || count === null) return;

    setMessage(MESSAGES[COUNTDOWN_FROM - count] || '');
    setParticles(genParticles(count));

    // Burst sparks from center
    const cx = window.innerWidth  / 2;
    const cy = window.innerHeight / 2;

    if (count === 1) {
      playSound('climax');
      sparkler?.spawnExplosion(cx, cy, 120, 2.0, true);
      for (let i = 0; i < 6; i++) {
        setTimeout(() => {
          sparkler?.spawnExplosion(
            cx + (Math.random() - 0.5) * 400,
            cy + (Math.random() - 0.5) * 200,
            50, 1.5, true
          );
        }, i * 180);
      }
    } else {
      playSound('countdown');
      sparkler?.spawnExplosion(cx, cy, count * 3, 0.6 + (COUNTDOWN_FROM - count) * 0.15);
    }

    intervalRef.current = setTimeout(() => {
      if (count <= 1) {
        setPhase('blast');
        setTimeout(() => onNext(), 2200);
      } else {
        setCount(c => c - 1);
      }
    }, 1000);

    return () => clearTimeout(intervalRef.current);
  }, [count, phase, playSound, sparkler, genParticles, onNext]);

  const styleForCount = count !== null
    ? NUMBER_STYLES[COUNTDOWN_FROM - count] || NUMBER_STYLES[0]
    : NUMBER_STYLES[0];

  return (
    <div className="step-page overflow-hidden">
      {/* Radial glow background */}
      <div
        className="absolute inset-0 pointer-events-none transition-all duration-700"
        style={{
          background: phase === 'blast'
            ? 'radial-gradient(circle, rgba(212,175,55,0.25) 0%, transparent 70%)'
            : `radial-gradient(circle, rgba(212,175,55,${count ? (COUNTDOWN_FROM - count + 1) * 0.015 : 0.05}) 0%, transparent 70%)`,
        }}
      />

      <div className="relative z-10 flex flex-col items-center justify-center
                      w-full h-full min-h-screen px-4">

        <AnimatePresence mode="wait">

          {/* ── Intro Phase ── */}
          {phase === 'intro' && (
            <motion.div
              key="intro"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.2 }}
              transition={{ duration: 0.7 }}
              className="text-center space-y-4"
            >
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 3, ease: 'linear' }}
                className="w-16 h-16 rounded-full border-2 border-gold-400/30
                           border-t-gold-400 mx-auto"
              />
              <p className="font-luxury text-gold-400/70 text-sm uppercase tracking-[0.3em]">
                Preparing your celebration
              </p>
              <p className="font-handwritten text-3xl text-gold-200">
                Get ready, {username}...
              </p>
            </motion.div>
          )}

          {/* ── Countdown Phase ── */}
          {phase === 'countdown' && count !== null && (
            <motion.div
              key="countdown"
              className="relative flex flex-col items-center justify-center"
            >
              {/* Orbiting particles */}
              {particles.map(p => (
                <motion.div
                  key={p.id}
                  className="absolute rounded-full bg-gold-400"
                  style={{
                    width:  p.size,
                    height: p.size,
                    left: '50%',
                    top:  '50%',
                  }}
                  animate={{
                    x: Math.cos((p.angle * Math.PI) / 180) * p.dist - p.size / 2,
                    y: Math.sin((p.angle * Math.PI) / 180) * p.dist - p.size / 2,
                    opacity: [0, 1, 0],
                    scale:   [0.5, 1.2, 0.5],
                  }}
                  transition={{
                    duration:  p.dur,
                    delay:     p.delay,
                    ease:      'easeInOut',
                  }}
                />
              ))}

              {/* Number */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={count}
                  initial={{ opacity: 0, scale: 0.3, rotate: -20 }}
                  animate={{
                    opacity: 1,
                    scale: styleForCount.scale * 0.25,
                    rotate: styleForCount.rotate,
                  }}
                  exit={{
                    opacity: 0,
                    scale:   styleForCount.scale * 0.35,
                    y: -40,
                    filter: 'blur(8px)',
                  }}
                  transition={{
                    type: 'spring',
                    stiffness: 300,
                    damping: 18,
                    duration: 0.5,
                  }}
                  className={`
                    font-luxury font-black select-none
                    bg-gradient-to-br ${styleForCount.color}
                    clip-text text-[20vw] sm:text-[18vw] md:text-[220px]
                    leading-none
                  `}
                  style={{
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    filter: `drop-shadow(0 0 40px rgba(212,175,55,${0.4 + (COUNTDOWN_FROM - count) * 0.06}))`,
                  }}
                >
                  {count}
                </motion.div>
              </AnimatePresence>

              {/* Message */}
              <AnimatePresence mode="wait">
                <motion.p
                  key={message}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.4 }}
                  className="absolute -bottom-20 font-luxury text-sm sm:text-base
                             text-gold-400/70 uppercase tracking-[0.2em] text-center"
                >
                  {message}
                </motion.p>
              </AnimatePresence>

              {/* Ring progress */}
              <svg
                className="absolute pointer-events-none"
                width="300" height="300"
                style={{ top: '50%', left: '50%', transform: 'translate(-50%,-50%)' }}
              >
                <circle
                  cx="150" cy="150" r="140"
                  fill="none"
                  stroke="rgba(212,175,55,0.08)"
                  strokeWidth="2"
                />
                <motion.circle
                  cx="150" cy="150" r="140"
                  fill="none"
                  stroke="rgba(212,175,55,0.4)"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeDasharray={`${2 * Math.PI * 140}`}
                  animate={{
                    strokeDashoffset:
                      2 * Math.PI * 140 * (count / COUNTDOWN_FROM),
                  }}
                  transition={{ duration: 0.9, ease: 'linear' }}
                  style={{ transformOrigin: 'center', rotate: '-90deg' }}
                />
              </svg>
            </motion.div>
          )}

          {/* ── Blast Phase ── */}
          {phase === 'blast' && (
            <motion.div
              key="blast"
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ type: 'spring', stiffness: 200, damping: 15 }}
              className="text-center space-y-4"
            >
              <motion.div
                animate={{ scale: [1, 1.1, 1], rotate: [0, 5, -5, 0] }}
                transition={{ duration: 0.8, repeat: 2 }}
                className="text-6xl sm:text-8xl"
              >
                🎂
              </motion.div>
              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="font-luxury font-black text-4xl sm:text-6xl text-gold-gradient"
              >
                IT'S TIME!
              </motion.h1>
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.6 }}
                className="font-handwritten text-3xl text-gold-200"
              >
                Happy Birthday, {username}!
              </motion.p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default Step5_Countdown;