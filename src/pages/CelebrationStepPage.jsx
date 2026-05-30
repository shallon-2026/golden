import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useScrollDirection } from '../hooks/useScrollDirection';
import Step6_Celebration from '../components/steps/Step6_Celebration';

const CelebrationStepPage = ({ sparkler }) => {
  const navigate = useNavigate();
  const isScrollingUp = useScrollDirection();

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
        <Step6_Celebration 
          onNext={() => navigate('/celebrate/gallery')} 
          sparkler={sparkler} 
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
            onClick={() => navigate('/countdown')}
            className="nav-button nav-button-secondary"
          >
            ← Back to Countdown
          </button>
          <button
            onClick={() => navigate('/celebrate/gallery')}
            className="nav-button nav-button-primary"
          >
            Next: Gallery →
          </button>
        </motion.div>
      </div>
    </div>
  );
};

export default CelebrationStepPage;
