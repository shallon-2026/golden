import { useRef, useState, useCallback } from 'react';

export const useAudio = () => {
  const ctxRef  = useRef(null);
  const [playing, setPlaying] = useState(false);

  const getCtx = useCallback(() => {
    if (!ctxRef.current) {
      ctxRef.current = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (ctxRef.current.state === 'suspended') {
      ctxRef.current.resume();
    }
    return ctxRef.current;
  }, []);

  const playSound = useCallback((type) => {
    try {
      const ctx = getCtx();
      const now = ctx.currentTime;

      switch (type) {
        case 'unseal': {
          for (let i = 0; i < 6; i++) {
            const osc  = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(523.25 * (i + 1.2), now + i * 0.08);
            gain.gain.setValueAtTime(0.1 / (i + 1), now + i * 0.08);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 1.5 + i * 0.1);
            osc.connect(gain); gain.connect(ctx.destination);
            osc.start(now + i * 0.08);
            osc.stop(now + 1.8 + i * 0.1);
          }
          break;
        }
        case 'click': {
          const osc  = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(440, now);
          osc.frequency.exponentialRampToValueAtTime(220, now + 0.15);
          gain.gain.setValueAtTime(0.12, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
          osc.connect(gain); gain.connect(ctx.destination);
          osc.start(); osc.stop(now + 0.3);
          break;
        }
        case 'flip': {
          const osc  = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(329.63, now);
          osc.frequency.exponentialRampToValueAtTime(164.81, now + 0.3);
          gain.gain.setValueAtTime(0.15, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
          osc.connect(gain); gain.connect(ctx.destination);
          osc.start(); osc.stop(now + 0.5);
          break;
        }
        case 'success': {
          const freqs = [523.25, 659.25, 783.99];
          freqs.forEach((freq, i) => {
            const osc  = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, now + i * 0.12);
            gain.gain.setValueAtTime(0.12, now + i * 0.12);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5 + i * 0.12);
            osc.connect(gain); gain.connect(ctx.destination);
            osc.start(now + i * 0.12);
            osc.stop(now + 0.7 + i * 0.12);
          });
          break;
        }
        case 'countdown': {
          const osc  = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'square';
          osc.frequency.setValueAtTime(880, now);
          gain.gain.setValueAtTime(0.06, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
          osc.connect(gain); gain.connect(ctx.destination);
          osc.start(); osc.stop(now + 0.2);
          break;
        }
        case 'climax': {
          const freqs = [261.63, 329.63, 392.00, 523.25, 659.25, 1046.50];
          freqs.forEach((freq, i) => {
            const osc  = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = i % 2 === 0 ? 'sine' : 'triangle';
            osc.frequency.setValueAtTime(freq, now);
            gain.gain.linearRampToValueAtTime(0.1, now + 2);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 6);
            osc.connect(gain); gain.connect(ctx.destination);
            osc.start(now); osc.stop(now + 6.5);
          });
          break;
        }
        default: break;
      }
    } catch (err) {
      // Silently handle audio errors
    }
  }, [getCtx]);

  return { playSound, playing, setPlaying };
};