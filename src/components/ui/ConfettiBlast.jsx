// ConfettiBlast.jsx
import React, { useEffect, useRef, useState } from 'react';
import ReactConfetti from 'react-confetti';

const useWindowDimensions = () => {
  const [dims, setDims] = useState({
    width:  typeof window !== 'undefined' ? window.innerWidth  : 1200,
    height: typeof window !== 'undefined' ? window.innerHeight : 800,
  });

  useEffect(() => {
    const handle = () => setDims({ width: window.innerWidth, height: window.innerHeight });
    window.addEventListener('resize', handle);
    return () => window.removeEventListener('resize', handle);
  }, []);

  return dims;
};

// Gold + emerald-green palette
const THEME_COLORS = [
  '#D4AF37', '#F3E5AB', '#FFD700', '#FFFFFF',
  '#10B981', '#34D399', '#6EE7B7', '#A7F3D0',
  '#B8860B', '#E6C65B', '#FFFACD', '#059669',
  '#F0FFF4', '#C59B27', '#ECFDF5', '#065F46',
];

const ConfettiBlast = ({
  active     = false,
  duration   = 8000,
  intensity  = 'high',
  colors     = null,
  onComplete = null,
}) => {
  const [running, setRunning] = useState(false);
  const [recycle, setRecycle] = useState(true);
  const timerRef              = useRef(null);
  const { width, height }     = useWindowDimensions();

  const pieceCount = { low: 80, medium: 180, high: 350, infinite: 280 }[intensity] ?? 180;

  useEffect(() => {
    if (active) {
      setRunning(true);
      setRecycle(true);
      clearTimeout(timerRef.current);

      if (intensity !== 'infinite') {
        timerRef.current = setTimeout(() => {
          setRecycle(false);
          timerRef.current = setTimeout(() => {
            setRunning(false);
            onComplete?.();
          }, 3500);
        }, duration);
      }
    } else {
      setRecycle(false);
      clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setRunning(false), 3500);
    }
    return () => clearTimeout(timerRef.current);
  }, [active, duration, intensity, onComplete]);

  if (!running) return null;

  return (
    <ReactConfetti
      width={width}
      height={height}
      numberOfPieces={pieceCount}
      recycle={recycle}
      colors={colors ?? THEME_COLORS}
      gravity={0.12}
      wind={0.012}
      tweenDuration={5000}
      opacity={0.92}
      style={{
        position:      'fixed',
        top:           0,
        left:          0,
        zIndex:        9999,
        pointerEvents: 'none',
      }}
      confettiSource={{
        x: 0,
        y: height * 0.5,
        w: width,
        h: 0,
      }}
      initialVelocityX={{ min: -12, max: 12 }}
      initialVelocityY={{ min: -24, max: -6 }}
      drawShape={ctx => {
        // Mix of circles and rectangles for elegance
        const shape = Math.random();
        if (shape < 0.4) {
          ctx.beginPath();
          ctx.arc(0, 0, 4, 0, 2 * Math.PI);
          ctx.fill();
        } else if (shape < 0.7) {
          ctx.fillRect(-6, -3, 12, 6);
        } else {
          // Diamond
          ctx.beginPath();
          ctx.moveTo(0, -5);
          ctx.lineTo(4, 0);
          ctx.lineTo(0, 5);
          ctx.lineTo(-4, 0);
          ctx.closePath();
          ctx.fill();
        }
      }}
    />
  );
};

export default ConfettiBlast;