import React, { useState, useEffect, useRef, useMemo } from "react";
import { motion, AnimatePresence, useInView } from "framer-motion";
import { useApp } from "../../context/AppContext";
import { useAudio } from "../../hooks/useAudio";

/* =========================================================
   CONSTANTS
========================================================= */
const MESSAGES = [
  "Another year of purpose and growth.",
  "Your presence makes the world better.",
  "Today honors your journey.",
  "May this year bring clarity and strength.",
  "A new chapter begins with confidence.",
];

const CONFETTI_COLORS = ["#facc15", "#fde68a", "#22c55e", "#ffffff", "#d97706", "#10b981"];

/* =========================================================
   VIGOROUS PHYSICS CONFETTI
========================================================= */
function VigorousConfetti() {
  const particles = useMemo(() => {
    return Array.from({ length: 200 }, (_, i) => {
      const angle = Math.random() * Math.PI * 2;
      const velocity = 600 + Math.random() * 800; // High velocity for vigorous burst
      return {
        id: i,
        x: Math.cos(angle) * velocity * (0.5 + Math.random()),
        yPeak: -Math.abs(Math.sin(angle) * velocity) - Math.random() * 400,
        yEnd: window.innerHeight * 1.2,
        rotate: Math.random() * 1440 - 720,
        size: 6 + Math.random() * 10,
        color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
        isCircle: Math.random() > 0.4,
        delay: Math.random() * 0.15, // Slight stagger for explosion effect
        duration: 2.5 + Math.random() * 2,
      };
    });
  }, []);

  return (
    <div style={styles.confettiContainer}>
      {particles.map((p) => (
        <motion.div
          key={p.id}
          style={{
            position: "absolute",
            width: p.size,
            height: p.isCircle ? p.size : p.size * 0.4,
            borderRadius: p.isCircle ? "50%" : "2px",
            background: p.color,
            left: "50%",
            top: "50%",
            zIndex: 50,
          }}
          initial={{ x: 0, y: 0, opacity: 1, rotate: 0, scale: 0 }}
          animate={{
            x: p.x,
            y: [0, p.yPeak, p.yEnd],
            opacity: [1, 1, 0],
            rotate: p.rotate,
            scale: [0, 1.2, 0.8],
          }}
          transition={{
            duration: p.duration,
            delay: p.delay,
            times: [0, 0.25, 1], // Peak at 25% of the animation
            ease: ["easeOut", "easeIn"], // Realistic gravity
          }}
        />
      ))}
    </div>
  );
}

/* =========================================================
   MAIN CELEBRATION COMPONENT
========================================================= */
export default function Step6_Celebration({ onNext, sparkler }) {
  const { username } = useApp();
  const { playSound } = useAudio();

  const [msgIndex, setMsgIndex] = useState(0);
  const [showContinue, setShowContinue] = useState(false);
  const [burst, setBurst] = useState(false);

  const sectionRef = useRef(null);
  const isInView = useInView(sectionRef, { once: true, amount: 0.3 });

  // Trigger vigorous burst and sound on mount
  useEffect(() => {
    const burstTimer = setTimeout(() => {
      setBurst(true);
      playSound?.("climax");
      setTimeout(() => playSound?.("success"), 300); // Layered sound effect
    }, 400);

    const msgInterval = setInterval(() => {
      setMsgIndex((i) => (i + 1) % MESSAGES.length);
    }, 4500);

    const continueTimer = setTimeout(() => {
      setShowContinue(true);
    }, 3500);

    return () => {
      clearTimeout(burstTimer);
      clearTimeout(continueTimer);
      clearInterval(msgInterval);
    };
  }, [playSound]);

  return (
    <div style={styles.page}>
      {/* Background Image & Overlay */}
      <div style={styles.bgImage} />
      <div style={styles.bgOverlay} />

      {/* Vigorous Confetti Explosion */}
      <AnimatePresence>
        {burst && <VigorousConfetti />}
      </AnimatePresence>

      {/* Main Content */}
      <section ref={sectionRef} style={styles.section}>
        <motion.div
          initial={{ opacity: 0, y: 40, filter: "blur(10px)" }}
          animate={isInView ? { opacity: 1, y: 0, filter: "blur(0px)" } : {}}
          transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
          style={styles.container}
        >
          {/* Floating Crown */}
          <motion.div
            animate={{ y: [0, -12, 0], rotate: [0, 5, -5, 0] }}
            transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
            style={styles.crown}
          >
            👑
          </motion.div>

          {/* Glowing Name */}
          <motion.h1
            initial={{ opacity: 0, scale: 0.9 }}
            animate={isInView ? { opacity: 1, scale: 1 } : {}}
            transition={{ duration: 0.8, delay: 0.2 }}
            style={styles.name}
          >
            <span style={styles.nameGradient}>{username}</span>
          </motion.h1>

          <motion.h2
            initial={{ opacity: 0, y: 10 }}
            animate={isInView ? { opacity: 0.9, y: 0 } : {}}
            transition={{ delay: 0.4, duration: 0.8 }}
            style={styles.subtitle}
          >
            Happy Birthday
          </motion.h2>

          {/* Glass Message Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ delay: 0.6, duration: 0.8 }}
            style={styles.messageCard}
          >
            <AnimatePresence mode="wait">
              <motion.p
                key={msgIndex}
                initial={{ opacity: 0, y: 15, filter: "blur(4px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: -15, filter: "blur(4px)" }}
                transition={{ duration: 0.5 }}
                style={styles.message}
              >
                "{MESSAGES[msgIndex]}"
              </motion.p>
            </AnimatePresence>
          </motion.div>

          {/* Continue Button */}
          <AnimatePresence>
            {showContinue && (
              <motion.button
                initial={{ opacity: 0, y: 20, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                whileHover={{ scale: 1.05, boxShadow: "0 0 30px rgba(250, 204, 21, 0.5)" }}
                whileTap={{ scale: 0.95 }}
                transition={{ type: "spring", stiffness: 300, damping: 20 }}
                onClick={() => {
                  playSound?.("click");
                  sparkler?.spawnExplosion(window.innerWidth / 2, window.innerHeight / 2, 80, 1.5);
                  setTimeout(() => onNext(), 500);
                }}
                style={styles.button}
              >
                Continue the Journey →
              </motion.button>
            )}
          </AnimatePresence>
        </motion.div>
      </section>
    </div>
  );
}

/* =========================================================
   PROFESSIONAL STYLES
========================================================= */
const styles = {
  page: {
    minHeight: "100vh",
    position: "relative",
    overflow: "hidden",
    color: "white",
    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
  },
  
  // Background Image & Overlay
  bgImage: {
    position: "absolute",
    inset: 0,
    backgroundImage: "url('https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?q=80&w=2070&auto=format&fit=crop')",
    backgroundSize: "cover",
    backgroundPosition: "center",
    filter: "brightness(0.4) contrast(1.2)",
    zIndex: 0,
  },
  bgOverlay: {
    position: "absolute",
    inset: 0,
    background: "linear-gradient(135deg, rgba(6, 78, 59, 0.85) 0%, rgba(2, 44, 34, 0.95) 100%)",
    zIndex: 1,
  },

  // Confetti
  confettiContainer: {
    position: "fixed",
    inset: 0,
    pointerEvents: "none",
    zIndex: 100,
  },

  // Content
  section: {
    position: "relative",
    zIndex: 10,
    minHeight: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    padding: "40px 24px",
  },
  container: {
    width: "100%",
    maxWidth: "800px",
    textAlign: "center",
  },

  // Typography & Elements
  crown: {
    fontSize: "clamp(48px, 8vw, 80px)",
    marginBottom: "16px",
    filter: "drop-shadow(0 10px 20px rgba(0,0,0,0.5))",
  },
  name: {
    fontSize: "clamp(42px, 10vw, 96px)",
    fontWeight: 900,
    marginBottom: "12px",
    lineHeight: 1.05,
    letterSpacing: "-0.02em",
    textShadow: "0 20px 40px rgba(0,0,0,0.6)",
  },
  nameGradient: {
    background: "linear-gradient(90deg, #ffffff 0%, #facc15 50%, #ffffff 100%)",
    backgroundSize: "200% auto",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
    animation: "shimmer 4s linear infinite",
  },
  subtitle: {
    fontSize: "clamp(20px, 4vw, 36px)",
    marginBottom: "40px",
    opacity: 0.9,
    fontWeight: 300,
    letterSpacing: "0.05em",
    textTransform: "uppercase",
    textShadow: "0 4px 12px rgba(0,0,0,0.5)",
  },

  // Glass Card
  messageCard: {
    background: "rgba(255, 255, 255, 0.05)",
    border: "1px solid rgba(250, 204, 21, 0.25)",
    backdropFilter: "blur(16px)",
    WebkitBackdropFilter: "blur(16px)",
    borderRadius: "24px",
    padding: "clamp(24px, 4vw, 40px)",
    marginBottom: "48px",
    boxShadow: "0 20px 60px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.1)",
  },
  message: {
    fontSize: "clamp(18px, 3vw, 26px)",
    lineHeight: 1.6,
    fontWeight: 400,
    color: "rgba(255, 255, 255, 0.9)",
    fontFamily: "Georgia, 'Times New Roman', serif",
    fontStyle: "italic",
  },

  // Button
  button: {
    padding: "16px 40px",
    borderRadius: "99px",
    border: "none",
    cursor: "pointer",
    fontWeight: 800,
    fontSize: "clamp(14px, 2vw, 16px)",
    background: "linear-gradient(135deg, #facc15, #f59e0b)",
    color: "#022c22",
    boxShadow: "0 10px 30px rgba(250, 204, 21, 0.3)",
    letterSpacing: "0.02em",
  },
};

// Inject Shimmer Keyframes for the Name
const styleSheet = document.createElement("style");
styleSheet.innerText = `
  @keyframes shimmer {
    0% { background-position: 0% center; }
    100% { background-position: 200% center; }
  }
`;
if (!document.getElementById("shimmer-style")) {
  styleSheet.id = "shimmer-style";
  document.head.appendChild(styleSheet);
}