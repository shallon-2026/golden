import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useApp } from "../../context/AppContext";
import { useAudio } from "../../hooks/useAudio";

/* =========================================================
   LUCIDE CDN ICONS
========================================================= */
const lucide = (name) => `https://unpkg.com/lucide-static@latest/icons/${name}.svg`;

/* =========================================================
   MAIN FAREWELL COMPONENT
========================================================= */
export default function Step11_Farewell({ onNext, sparkler }) {
  const { username } = useApp();
  const { playSound } = useAudio();

  const [phase, setPhase] = useState("ceremony"); // ceremony → seal
  const [finalFade, setFinalFade] = useState(false);

  useEffect(() => {
    // Play a soft, final ambient sound
    playSound?.("climax");

    const timer1 = setTimeout(() => setPhase("seal"), 6000);
    const timer2 = setTimeout(() => {
      setFinalFade(true);
      // Final celebration right before the screen goes black
      sparkler?.spawnExplosion(window.innerWidth / 2, window.innerHeight / 2, 100, 2.0);
    }, 10000);
    const timer3 = setTimeout(() => onNext?.(), 12500);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
    };
  }, [onNext, playSound, sparkler]);

  // Smooth cinematic easing
  const cinematicEase = [0.65, 0, 0.35, 1];

  return (
    <div style={styles.page}>
      
      {/* Ambient Background Orbs (Continuity) */}
      <motion.div
        style={styles.bgOrb1}
        animate={{ y: [0, 40, 0], opacity: [0.3, 0.5, 0.3] }}
        transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        style={styles.bgOrb2}
        animate={{ x: [0, -40, 0], opacity: [0.2, 0.4, 0.2] }}
        transition={{ duration: 16, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* ── CINEMATIC LETTERBOX BARS (Aperture Effect) ── */}
      <motion.div
        initial={{ scaleY: 0 }}
        animate={{ scaleY: phase === "seal" ? 1 : 0 }}
        transition={{ duration: 1.8, ease: cinematicEase }}
        style={{ ...styles.letterboxBar, top: 0, transformOrigin: "top" }}
      />
      <motion.div
        initial={{ scaleY: 0 }}
        animate={{ scaleY: phase === "seal" ? 1 : 0 }}
        transition={{ duration: 1.8, ease: cinematicEase }}
        style={{ ...styles.letterboxBar, bottom: 0, transformOrigin: "bottom" }}
      />

      {/* ── MAIN CONTENT STAGE ── */}
      <div style={styles.stage}>
        <AnimatePresence mode="wait">
          
          {/* PHASE 1: THE CEREMONY */}
          {phase === "ceremony" && (
            <motion.div
              key="ceremony"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, filter: "blur(10px)" }}
              transition={{ duration: 1.2 }}
              style={styles.container}
            >
              <motion.div
                initial={{ scale: 0, rotate: -45 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: "spring", stiffness: 150, damping: 15, delay: 0.2 }}
                style={styles.iconWrapper}
              >
                <img src={lucide("feather")} alt="Story" style={styles.iconImg} />
              </motion.div>

              <motion.h1
                initial={{ y: 30, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 1, delay: 0.4, ease: cinematicEase }}
                style={styles.title}
              >
                The Journey Concludes
              </motion.h1>

              <motion.p
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 0.85 }}
                transition={{ duration: 1, delay: 0.7, ease: cinematicEase }}
                style={styles.text}
              >
                <span style={styles.goldText}>{username}</span>, you have walked through 
                reflection, celebration, memory, and meaning.
              </motion.p>

              <motion.div
                initial={{ width: 0, opacity: 0 }}
                animate={{ width: "120px", opacity: 1 }}
                transition={{ delay: 1.2, duration: 1.5, ease: "easeOut" }}
                style={styles.goldLine}
              />
            </motion.div>
          )}

          {/* PHASE 2: THE SEAL */}
          {phase === "seal" && (
            <motion.div
              key="seal"
              initial={{ opacity: 0, scale: 0.95, filter: "blur(10px)" }}
              animate={{ opacity: finalFade ? 0 : 1, scale: 1, filter: "blur(0px)" }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.5, ease: cinematicEase }}
              style={styles.container}
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 200, damping: 20, delay: 0.3 }}
                style={styles.iconWrapper}
              >
                <img src={lucide("award")} alt="Seal" style={styles.iconImg} />
              </motion.div>

              <motion.h2
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 1, delay: 0.5 }}
                style={styles.sealTitle}
              >
                Sealed in Gold
              </motion.h2>

              <motion.p
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 0.8 }}
                transition={{ duration: 1, delay: 0.8 }}
                style={styles.sealText}
              >
                May your story continue to unfold with brilliance.
              </motion.p>
            </motion.div>
          )}

        </AnimatePresence>
      </div>

      {/* ── FINAL FADE TO BLACK OVERLAY ── */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: finalFade ? 1 : 0 }}
        transition={{ duration: 2.5, ease: "easeInOut" }}
        style={styles.fadeOverlay}
      />
    </div>
  );
}

/* =========================================================
   PROFESSIONAL STYLES
========================================================= */
const styles = {
  page: {
    minHeight: "100vh",
    background: "linear-gradient(135deg, #064e3b 0%, #022c22 100%)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "60px 24px",
    position: "relative",
    overflow: "hidden",
    color: "#ffffff",
    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
  },

  // Ambient Orbs
  bgOrb1: {
    position: "absolute",
    width: "min(600px, 80vw)",
    height: "min(600px, 80vw)",
    borderRadius: "50%",
    background: "radial-gradient(circle, rgba(250, 204, 21, 0.12), transparent 70%)",
    top: "-10%",
    right: "-10%",
    filter: "blur(100px)",
    zIndex: 0,
    pointerEvents: "none",
  },
  bgOrb2: {
    position: "absolute",
    width: "min(500px, 70vw)",
    height: "min(500px, 70vw)",
    borderRadius: "50%",
    background: "radial-gradient(circle, rgba(34, 197, 94, 0.1), transparent 70%)",
    bottom: "-10%",
    left: "-10%",
    filter: "blur(100px)",
    zIndex: 0,
    pointerEvents: "none",
  },

  // Cinematic Letterbox Bars
  letterboxBar: {
    position: "fixed",
    left: 0,
    width: "100%",
    height: "12vh", // Responsive height based on viewport
    background: "#000000",
    zIndex: 40,
    pointerEvents: "none",
  },

  // Content Stage
  stage: {
    position: "relative",
    zIndex: 10,
    width: "100%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },

  container: {
    textAlign: "center",
    maxWidth: "720px",
    width: "100%",
    padding: "0 20px",
  },

  // Iconography
  iconWrapper: {
    width: "72px",
    height: "72px",
    margin: "0 auto 32px",
    background: "rgba(250, 204, 21, 0.08)",
    borderRadius: "50%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    border: "1px solid rgba(250, 204, 21, 0.25)",
    boxShadow: "0 0 40px rgba(250, 204, 21, 0.15)",
  },
  iconImg: {
    width: "32px",
    height: "32px",
    filter: "invert(1)",
    opacity: 0.9,
  },

  // Ceremony Typography
  title: {
    fontSize: "clamp(32px, 7vw, 56px)",
    fontFamily: "Georgia, 'Times New Roman', serif",
    fontWeight: 700,
    marginBottom: "24px",
    lineHeight: 1.1,
    letterSpacing: "-0.02em",
  },
  text: {
    fontSize: "clamp(16px, 3vw, 20px)",
    lineHeight: 1.8,
    color: "rgba(255, 255, 255, 0.8)",
    marginBottom: "40px",
    maxWidth: "540px",
    marginInline: "auto",
  },
  goldText: {
    color: "#facc15",
    fontWeight: 600,
  },
  goldLine: {
    height: "2px",
    background: "linear-gradient(90deg, transparent, #facc15, transparent)",
    margin: "0 auto",
    borderRadius: "2px",
  },

  // Seal Typography
  sealTitle: {
    fontSize: "clamp(40px, 9vw, 72px)",
    fontFamily: "Georgia, 'Times New Roman', serif",
    fontWeight: 700,
    marginBottom: "24px",
    background: "linear-gradient(135deg, #facc15 0%, #fde68a 50%, #facc15 100%)",
    backgroundSize: "200% auto",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
    // Subtle breathing glow animation via CSS if needed, but Framer Motion handles the entrance
    filter: "drop-shadow(0 0 20px rgba(250, 204, 21, 0.3))",
  },
  sealText: {
    fontSize: "clamp(16px, 3vw, 22px)",
    color: "rgba(255, 255, 255, 0.75)",
    fontFamily: "Georgia, 'Times New Roman', serif",
    fontStyle: "italic",
    lineHeight: 1.6,
  },

  // Final Fade Overlay
  fadeOverlay: {
    position: "fixed",
    inset: 0,
    background: "#000000",
    zIndex: 9999, // Must be above letterbox bars
    pointerEvents: "none",
  },
};