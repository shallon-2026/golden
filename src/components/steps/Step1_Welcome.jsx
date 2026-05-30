import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useApp } from "../../context/AppContext";
import { useAudio } from "../../hooks/useAudio";
import GoldInput from "../ui/GoldInput";
import GoldButton from "../ui/GoldButton";
import toast from "react-hot-toast";

const Step1_Welcome = ({ onNext, sparkler }) => {
  const { createSession, isLoading } = useApp();
  const { playSound } = useAudio();

  const [phase, setPhase] = useState("welcome");
  const [username, setUsername] = useState("");
  const [error, setError] = useState("");

  const handleUnseal = () => {
    playSound("unseal");

    if (sparkler) {
      sparkler.spawnExplosion(
        window.innerWidth / 2,
        window.innerHeight / 2,
        70,
        1.5
      );
    }

    setTimeout(() => {
      setPhase("username");
    }, 700);
  };

  const handleSubmit = async () => {
    const trimmed = username.trim();

    if (trimmed.length < 2) {
      setError("Please enter at least 2 characters");
      return;
    }

    setError("");

    try {
      await createSession(trimmed);
      playSound("success");

      if (sparkler) {
        sparkler.spawnExplosion(
          window.innerWidth / 2,
          window.innerHeight / 2,
          100,
          1.8
        );
      }

      setTimeout(() => {
        onNext?.();
      }, 600);
    } catch (err) {
      console.error(err);
      toast.error(
        err.message || "Could not start the experience. Please try again."
      );
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      handleSubmit();
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-yellow-100 px-4 py-12 antialiased selection:bg-amber-400 selection:text-slate-900">
      
      {/* Dynamic Ambient Background Elements */}
      <div className="absolute inset-0 pointer-events-none z-0">
        <div className="absolute -top-40 -left-40 h-[600px] w-[600px] rounded-full bg-emerald-500/10 blur-[120px] md:h-[800px] md:w-[800px]" />
        <div className="absolute -bottom-40 -right-40 h-[600px] w-[600px] rounded-full bg-mint-400/10 blur-[120px] md:h-[800px] md:w-[800px]" />
        <div className="absolute top-1/2 left-1/2 h-[400px] w-[400px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/5 blur-[100px]" />
      </div>

      <AnimatePresence mode="wait">
        {/* ================= WELCOME SCREEN ================= */}
        {phase === "welcome" && (
          <motion.div
            key="welcome"
            initial={{ opacity: 0, y: 15, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -15, scale: 1.02 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-2xl"
          >
            <div className="relative overflow-hidden rounded-3xl border border-emerald-200/70 bg-white/95 p-6 text-center backdrop-blur-2xl shadow-[0_20px_50px_-20px_rgba(16,185,129,0.16),0_0_30px_rgba(16,185,129,0.08)] sm:p-16">
              
              {/* Premium Geometric Corner Highlights */}
              {
                "top-0 left-0 border-t-2 border-l-2",
                "top-0 right-0 border-t-2 border-r-2",
                "bottom-0 left-0 border-b-2 border-l-2",
                "bottom-0 right-0 border-b-2 border-r-2"
              .map((alignment, i) => (
                <div 
                  key={i} 
                  className={`absolute ${alignment} h-6 w-6 border-emerald-400/40 m-4 pointer-events-none`} 
                />
              ))}

              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15, duration: 0.5 }}
              >
                {/* Modern Pill Badge */}
                <div className="mb-6 flex justify-center">
                  <span className="inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/5 px-4 py-1.5 text-[11px] font-medium tracking-[0.2em] text-emerald-300 uppercase shadow-inner">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-ping" />
                    Exclusive Invitation
                  </span>
                </div>

                {/* Elegant Typography Hero */}
                <h1 className="bg-gradient-to-b from-slate-900 via-emerald-700 to-white bg-clip-text text-4xl font-extrabold tracking-tight text-transparent leading-[1.15] sm:text-6xl">
                  Welcome To Your <br />
                  <span className="bg-gradient-to-r from-emerald-600 to-emerald-300 bg-clip-text font-black">Special Journey</span>
                </h1>

                <p className="mx-auto mt-6 max-w-lg text-base text-slate-700 sm:text-lg">
                  A memorable interactive experience crafted explicitly for you. 
                  Prepare to step into something magnificent.
                </p>

                {/* Interactive Portal Area */}
                <div className="relative flex items-center justify-center py-10 my-2">
                  <motion.button
                    onClick={handleUnseal}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="group relative z-10 flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-b from-emerald-400 to-emerald-600 shadow-[0_0_40px_rgba(16,185,129,0.4),inset_0_2px_4px_rgba(255,255,255,0.4)] transition-all duration-300 hover:from-emerald-300 hover:to-emerald-500 cursor-pointer"
                  >
                    <i className="fa-solid fa-leaf text-3xl text-slate-950 transition-transform duration-500 group-hover:rotate-12" />
                    
                    {/* Inner Orbit Glow ring */}
                    <div className="absolute inset-0 rounded-full border border-white/20 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                  </motion.button>

                  {/* Pulsing Visual Wavefront Rings */}
                  <div className="absolute h-36 w-36 animate-[ping_2.5s_infinite] rounded-full border border-emerald-500/20 pointer-events-none" />
                  <div className="absolute h-48 w-48 animate-[ping_3.5s_infinite] rounded-full border border-emerald-400/10 pointer-events-none" />
                </div>

                <p className="text-[11px] font-bold tracking-[0.25em] text-emerald-700/80 uppercase">
                  Tap Portal To Unseal
                </p>
              </motion.div>

            </div>
          </motion.div>
        )}

        {/* ================= USERNAME SCREEN ================= */}
        {phase === "username" && (
          <motion.div
            key="username"
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-lg"
          >
            <div className="overflow-hidden rounded-3xl border border-emerald-300/70 bg-white/95 p-6 backdrop-blur-2xl shadow-[0_24px_60px_-15px_rgba(16,185,129,0.16)] sm:p-10">
              
              {/* Profile Icon Header */}
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: "spring", stiffness: 260, damping: 20 }}
                className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border border-emerald-300/40 bg-emerald-100 text-emerald-800 shadow-inner"
              >
                <i className="fa-solid fa-user-check text-2xl" />
              </motion.div>

              <div className="text-center mb-8">
                  <h2 className="bg-gradient-to-b from-slate-900 to-emerald-700 bg-clip-text text-2xl font-bold tracking-tight text-transparent sm:text-3xl">
                    Let's Personalize It
                  </h2>
                  <p className="mt-2 text-sm text-slate-600">
                </p>
              </div>

              <div className="space-y-6">
                <div className="relative">
                  <GoldInput
                    label="Your Name"
                    value={username}
                    onChange={(e) => {
                      setUsername(e.target.value);
                      setError("");
                    }}
                    onKeyDown={handleKeyDown}
                    placeholder="Enter your name..."
                    error={error}
                    autoFocus
                    autoComplete="given-name"
                    maxLength={50}
                    icon={<i className="fa-solid fa-user text-emerald-500/60" />}
                  />
                </div>

                <GoldButton
                  onClick={handleSubmit}
                  loading={isLoading}
                  disabled={username.trim().length < 2 || isLoading}
                  size="lg"
                  className="w-full bg-gradient-to-r from-emerald-500 to-teal-600 py-3.5 font-semibold text-white shadow-lg shadow-emerald-900/20 transition-all duration-300 hover:from-emerald-400 hover:to-teal-500 disabled:opacity-50 disabled:pointer-events-none cursor-pointer"
                >
                  <span className="flex items-center justify-center gap-2">
                    Continue Experience
                    <i className="fa-solid fa-arrow-right text-xs transition-transform group-hover:translate-x-1" />
                  </span>
                </GoldButton>

                <p className="text-center text-xs text-slate-500">
                  Secured workspace. Your info remains local throughout the session.
                </p>
              </div>

            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Step1_Welcome;