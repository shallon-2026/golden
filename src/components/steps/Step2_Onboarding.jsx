import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useApp } from '../../context/AppContext';
import { useAudio } from '../../hooks/useAudio';
import { api } from '../../api/client';
import GoldButton from '../ui/GoldButton';
import GoldInput from '../ui/GoldInput';
import toast from 'react-hot-toast';

const PROGRESS_BAR_WIDTH = {
  0: '0%',
  1: '33%',
  2: '66%',
  3: '100%',
};

const Step2_Onboarding = ({ onNext, sparkler }) => {
  const { username, saveAnswers } = useApp();
  const { playSound } = useAudio();

  const [questions, setQuestions] = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [answers,   setAnswers]   = useState({});
  const [current,   setCurrent]   = useState(0); // 0-based index
  const [animDir,   setAnimDir]   = useState(1);  // 1=forward, -1=backward
  const [saving,    setSaving]    = useState(false);

  useEffect(() => {
    const fetchQ = async () => {
      try {
        const res = await api.getQuestions();
        setQuestions(res.questions);
      } catch {
        // Fallback questions
        setQuestions([
          {
            id: 'q1', icon: '✨',
            question: 'What is one dream you have been quietly nurturing?',
            placeholder: 'Share your heart\'s deepest aspiration...',
          },
          {
            id: 'q2', icon: '🌱',
            question: 'What beautiful thing did you learn about yourself this year?',
            placeholder: 'Your deepest discovery...',
          },
          {
            id: 'q3', icon: '👑',
            question: 'What legacy do you wish to leave in hearts around you?',
            placeholder: 'Your lasting golden mark...',
          },
        ]);
      } finally {
        setLoading(false);
      }
    };
    fetchQ();
  }, []);

  const currentQ   = questions[current];
  const totalQ     = questions.length;
  const currentAns = answers[currentQ?.id] || '';
  const isLast     = current === totalQ - 1;

  const goNext = async () => {
    if (!currentAns.trim()) {
      toast.error('Please share your thoughts before continuing ✨');
      return;
    }
    playSound('click');

    if (isLast) {
      setSaving(true);
      try {
        await saveAnswers(answers);
        playSound('success');
        const cx = window.innerWidth / 2;
        const cy = window.innerHeight / 2;
        sparkler?.spawnExplosion(cx, cy, 60, 1.3);
        setTimeout(() => onNext(), 600);
      } catch {
        toast.error('Could not save your answers. Continuing anyway...');
        onNext();
      } finally {
        setSaving(false);
      }
    } else {
      setAnimDir(1);
      setCurrent(c => c + 1);
    }
  };

  const goPrev = () => {
    if (current === 0) return;
    playSound('click');
    setAnimDir(-1);
    setCurrent(c => c - 1);
  };

  const setCurrentAns = (val) => {
    if (!currentQ) return;
    setAnswers(prev => ({ ...prev, [currentQ.id]: val }));
  };

  if (loading) {
    return (
      <div className="step-page items-center justify-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1.5, ease: 'linear' }}
          className="w-10 h-10 border-2 border-gold-400/30 border-t-gold-400 rounded-full"
        />
      </div>
    );
  }

  return (
    <div className="step-page">
      <div className="w-full max-w-xl mx-auto px-4 py-20 sm:py-8">

        {/* ── Header ── */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-center mb-8"
        >
          <span className="text-[10px] uppercase tracking-[0.3em] text-gold-400/70
                           font-semibold font-luxury">
            Your Story, {username}
          </span>
          <h2 className="font-luxury text-2xl sm:text-3xl font-bold text-gold-gradient mt-2">
            The Golden Questionnaire
          </h2>
          <p className="text-xs text-neutral-500 mt-2 font-light">
            Three simple questions to begin your celebration
          </p>
        </motion.div>

        {/* ── Progress Bar ── */}
        <div className="mb-8">
          <div className="flex justify-between text-[10px] text-gold-400/60 mb-2 font-luxury">
            <span>Question {current + 1} of {totalQ}</span>
            <span>{Math.round(((current + 1) / totalQ) * 100)}% Complete</span>
          </div>
          <div className="h-1 bg-charcoal-50 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-gold-600 via-gold-400 to-gold-300 rounded-full"
              animate={{ width: `${((current + 1) / totalQ) * 100}%` }}
              transition={{ duration: 0.5, ease: 'easeInOut' }}
            />
          </div>
        </div>

        {/* ── Question Card ── */}
        <AnimatePresence mode="wait">
          <motion.div
            key={current}
            initial={{ opacity: 0, x: animDir * 60, scale: 0.97 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: animDir * -60, scale: 0.97 }}
            transition={{ duration: 0.5, ease: [0.25, 1, 0.5, 1] }}
          >
            <div className="glass-card gold-border-glow p-6 sm:p-8 space-y-6">

              {/* Question header */}
              <div className="flex items-start gap-4">
                <motion.div
                  initial={{ scale: 0, rotate: -30 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 20, delay: 0.1 }}
                  className="text-3xl sm:text-4xl shrink-0 mt-1"
                >
                  {currentQ?.icon || '✨'}
                </motion.div>
                <div className="space-y-1 flex-1">
                  <span className="text-[9px] uppercase tracking-widest text-gold-400/60 font-luxury">
                    Question {current + 1}
                  </span>
                  <h3 className="font-luxury text-base sm:text-lg font-semibold text-gold-100
                                 leading-snug">
                    {currentQ?.question}
                  </h3>
                </div>
              </div>

              {/* Answer textarea */}
              <GoldInput
                textarea
                rows={4}
                value={currentAns}
                onChange={(e) => setCurrentAns(e.target.value)}
                placeholder={currentQ?.placeholder || 'Share your thoughts...'}
                autoFocus
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && e.ctrlKey) goNext();
                }}
              />

              <p className="text-[10px] text-gold-400/30 text-right">
                {currentAns.length > 0 && `${currentAns.length} characters · `}
                Press Ctrl+Enter to continue
              </p>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* ── Navigation ── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="flex items-center justify-between mt-6 gap-4"
        >
          <GoldButton
            variant="ghost"
            size="sm"
            onClick={goPrev}
            disabled={current === 0}
            className="min-w-[100px]"
          >
            <i className="fa-solid fa-arrow-left mr-2" />
            Back
          </GoldButton>

          <div className="flex gap-2">
            {questions.map((_, i) => (
              <motion.div
                key={i}
                className={`rounded-full transition-all duration-300 ${
                  i === current
                    ? 'w-6 h-2 bg-gold-400'
                    : i < current
                      ? 'w-2 h-2 bg-gold-600/60'
                      : 'w-2 h-2 bg-charcoal-50 border border-gold-400/20'
                }`}
              />
            ))}
          </div>

          <GoldButton
            size="sm"
            onClick={goNext}
            loading={saving}
            disabled={!currentAns.trim()}
            className="min-w-[100px]"
          >
            {isLast ? (
              <>Continue <i className="fa-solid fa-arrow-right ml-2" /></>
            ) : (
              <>Next <i className="fa-solid fa-arrow-right ml-2" /></>
            )}
          </GoldButton>
        </motion.div>

        {/* ── Hint ── */}
        {current === 0 && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1 }}
            className="text-center text-[10px] text-neutral-600 mt-6 font-light"
          >
            These questions change every time the system restarts — no two celebrations are alike.
          </motion.p>
        )}
      </div>
    </div>
  );
};

export default Step2_Onboarding;