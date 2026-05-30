import React, { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useScrollDirection } from '../hooks/useScrollDirection';
import Step11_Farewell from '../components/steps/Step11_Farewell';

const FarewellStepPage = ({ sparkler }) => {
  const navigate = useNavigate();
  const isScrollingUp = useScrollDirection();
  const inactivityTimerRef = useRef(null);

  useEffect(() => {
    // Set up inactivity detection (10 minutes = 600,000ms)
    const INACTIVITY_TIMEOUT = 10 * 60 * 1000; // 10 minutes

    const resetInactivityTimer = () => {
      if (inactivityTimerRef.current) {
        clearTimeout(inactivityTimerRef.current);
      }
      // Set new timer - no action needed here since farewell is the last page
      inactivityTimerRef.current = setTimeout(() => {
        // User has been inactive for 10 minutes - you could trigger auto-exit or show a warning
        console.log('User inactive for 10 minutes on farewell page');
      }, INACTIVITY_TIMEOUT);
    };

    // Track user activity
    const events = ['mousedown', 'keydown', 'scroll', 'touchstart'];
    events.forEach(event => {
      window.addEventListener(event, resetInactivityTimer);
    });

    // Initialize timer
    resetInactivityTimer();

    // Cleanup
    return () => {
      events.forEach(event => {
        window.removeEventListener(event, resetInactivityTimer);
      });
      if (inactivityTimerRef.current) {
        clearTimeout(inactivityTimerRef.current);
      }
    };
  }, []);

  return (
    <div className="relative w-full min-h-screen bg-gradient-to-b from-green-950 via-emerald-950 to-green-950">
      {/* Ambient background pattern */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-yellow-400/3 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-green-400/5 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 w-full h-px
                        bg-gradient-to-r from-transparent via-yellow-400/8 to-transparent" />
      </div>

      <div className="relative z-10">
        <Step11_Farewell
          sparkler={sparkler}
          onNext={() => navigate('/celebrate/youtube', { state: { autoplay: true } })}
        />

        {/* Navigation Footer */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: isScrollingUp ? 1 : 0, y: isScrollingUp ? 0 : 20 }}
          transition={{ duration: 0.3 }}
          style={{ pointerEvents: isScrollingUp ? 'auto' : 'none' }}
          className="nav-row"
        >
          <button
            onClick={() => navigate('/celebrate/youtube')}
            className="nav-button nav-button-secondary"
          >
            ← Back to YouTube
          </button>
          <button
            onClick={() => navigate('/')}
            className="nav-button nav-button-primary"
          >
            Start New Session →
          </button>
        </motion.div>
      </div>
    </div>
  );
};

export default FarewellStepPage;
