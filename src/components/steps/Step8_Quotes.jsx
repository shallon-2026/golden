import React, { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence, useInView } from "framer-motion";
import { useApp } from "../../context/AppContext";
import { Icons } from "../../icons";

/* ========================================================= */

const FALLBACK_QUOTES = [
  {
    text: "Growth comes quietly, but its impact is powerful.",
    author: "Reflection",
    color: "#facc15",
  },
  {
    text: "Strength is built through seasons you once thought would break you.",
    author: "Resilience",
    color: "#22c55e",
  },
  {
    text: "Every year adds depth to your story.",
    author: "Time",
    color: "#38bdf8",
  },
  {
    text: "Peace begins within and radiates outward.",
    author: "Wisdom",
    color: "#a78bfa",
  },
  {
    text: "Purpose gives meaning to every moment.",
    author: "Intent",
    color: "#f97316",
  },
  {
    text: "You are more capable than you realize.",
    author: "Belief",
    color: "#facc15",
  },
];

/* ========================================================= */

function Step8_Quotes({ onNext }) {
  const { username } = useApp();
  const [quotes] = useState(FALLBACK_QUOTES);
  const [active, setActive] = useState(0);

  const sectionRef = useRef(null);
  const inView = useInView(sectionRef, { once: false, amount: 0.4 });

  useEffect(() => {
    const interval = setInterval(() => {
      setActive((i) => (i + 1) % quotes.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [quotes]);

  const headerVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.8, ease: [0.23, 1, 0.32, 1] },
    },
  };

  const quoteVariants = {
    hidden: { opacity: 0, y: 15 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6 },
    },
    exit: {
      opacity: 0,
      y: -15,
      transition: { duration: 0.3 },
    },
  };

  const cardVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: (i) => ({
      opacity: 1,
      y: 0,
      transition: { delay: i * 0.08, duration: 0.5 },
    }),
    hover: {
      y: -6,
      boxShadow: "0 20px 50px rgba(250, 204, 21, 0.15)",
      transition: { duration: 0.3 },
    },
  };

  return (
    <div style={styles.page}>
      {/* Background Gradients */}
      <motion.div
        style={styles.gradientOrb1}
        animate={{
          y: [0, 30, 0],
        }}
        transition={{ duration: 10, repeat: Infinity }}
      />
      <motion.div
        style={styles.gradientOrb2}
        animate={{
          x: [0, -30, 0],
        }}
        transition={{ duration: 12, repeat: Infinity }}
      />

      <section ref={sectionRef} style={styles.section}>
        {/* Header */}
        <motion.div
          style={styles.header}
          variants={headerVariants}
          initial="hidden"
          animate={inView ? "visible" : "hidden"}
        >
          <motion.div
            style={styles.kickerWrapper}
            initial={{ opacity: 0 }}
            animate={inView ? { opacity: 1 } : {}}
            transition={{ delay: 0.1, duration: 0.6 }}
          >
            <span style={styles.kicker}>✨ Curated Wisdom</span>
          </motion.div>

          <motion.h2 style={styles.title}>Golden Verses</motion.h2>

          <motion.p style={styles.subtitle}>
            Words for <span className="gradient-gold">{username}</span>'s
            journey
          </motion.p>
        </motion.div>

        {/* Hero Quote - Compact */}
        <motion.div
          style={styles.heroSection}
          initial={{ opacity: 0 }}
          animate={inView ? { opacity: 1 } : {}}
          transition={{ delay: 0.3 }}
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={active}
              style={styles.heroQuote}
              variants={quoteVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
            >
              <motion.div
                style={styles.quoteContent}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.1 }}
              >
                <div
                  style={{
                    ...styles.quoteMark,
                    color: quotes[active].color,
                  }}
                >
                  {Icons.quote}
                </div>

                <p style={styles.heroText}>{quotes[active].text}</p>

                <div
                  style={{
                    ...styles.authorBar,
                    background: quotes[active].color,
                  }}
                />

                <span style={styles.heroAuthor}>{quotes[active].author}</span>
              </motion.div>
            </motion.div>
          </AnimatePresence>
        </motion.div>

        {/* Grid - Compact */}
        <motion.div style={styles.grid}>
          {quotes.map((quote, i) => (
            <motion.article
              key={i}
              style={{
                ...styles.card,
                borderTop:
                  i === active
                    ? `3px solid ${quote.color}`
                    : "3px solid transparent",
              }}
              custom={i}
              variants={cardVariants}
              initial="hidden"
              animate={inView ? "visible" : "hidden"}
              whileHover="hover"
              onClick={() => setActive(i)}
            >
              <motion.p style={styles.cardText}>{quote.text}</motion.p>
              <motion.span
                style={{
                  ...styles.cardAuthor,
                  color: quote.color,
                }}
              >
                {quote.author}
              </motion.span>
            </motion.article>
          ))}
        </motion.div>

        {/* Footer CTA */}
        <motion.div
          style={styles.footer}
          initial={{ opacity: 0 }}
          animate={inView ? { opacity: 1 } : {}}
          transition={{ delay: 0.8, duration: 0.6 }}
        >
          <motion.button
            style={styles.button}
            onClick={onNext}
            whileHover={{ scale: 1.05, boxShadow: "0 20px 50px rgba(250, 204, 21, 0.3)" }}
            whileTap={{ scale: 0.95 }}
          >
            Continue Your Journey
            <span style={styles.arrow}>→</span>
          </motion.button>
        </motion.div>
      </section>
    </div>
  );
}

export default Step8_Quotes;

/* =========================================================
   STYLES
========================================================= */

const styles = {
  page: {
    minHeight: "100vh",
    background: "linear-gradient(135deg, #064e3b 0%, #022c22 100%)",
    padding: "60px 20px",
    color: "#ffffff",
    position: "relative",
    overflow: "hidden",
  },

  gradientOrb1: {
    position: "absolute",
    width: "500px",
    height: "500px",
    borderRadius: "50%",
    background:
      "radial-gradient(circle, rgba(250, 204, 21, 0.12), transparent 70%)",
    top: "-100px",
    right: "-100px",
    filter: "blur(120px)",
    zIndex: 0,
  },

  gradientOrb2: {
    position: "absolute",
    width: "400px",
    height: "400px",
    borderRadius: "50%",
    background:
      "radial-gradient(circle, rgba(34, 197, 94, 0.1), transparent 70%)",
    bottom: "-100px",
    left: "-100px",
    filter: "blur(120px)",
    zIndex: 0,
  },

  section: {
    maxWidth: "1000px",
    margin: "0 auto",
    position: "relative",
    zIndex: 1,
  },

  header: {
    textAlign: "center",
    marginBottom: "48px",
  },

  kickerWrapper: {
    marginBottom: "12px",
  },

  kicker: {
    fontSize: "clamp(0.75rem, 1.5vw, 0.9rem)",
    letterSpacing: "0.15em",
    fontWeight: 700,
    color: "#facc15",
    textTransform: "uppercase",
    fontFamily: "'Inter', sans-serif",
  },

  title: {
    fontSize: "clamp(32px, 5.5vw, 48px)",
    fontFamily: "'Playfair Display', serif",
    fontWeight: 800,
    marginBottom: "12px",
    lineHeight: 1.15,
  },

  subtitle: {
    fontSize: "clamp(15px, 2.5vw, 18px)",
    color: "rgba(255, 255, 255, 0.75)",
    fontFamily: "'Inter', sans-serif",
  },

  heroSection: {
    marginBottom: "40px",
  },

  heroQuote: {
    padding: "32px",
    borderRadius: "18px",
    background: "rgba(255, 255, 255, 0.06)",
    backdropFilter: "blur(20px)",
    border: "1px solid rgba(250, 204, 21, 0.2)",
    minHeight: "200px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },

  quoteContent: {
    textAlign: "center",
    width: "100%",
  },

  quoteMark: {
    width: "40px",
    height: "40px",
    margin: "0 auto 16px",
    opacity: 0.4,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },

  heroText: {
    fontSize: "clamp(16px, 3vw, 22px)",
    fontWeight: 600,
    lineHeight: 1.7,
    color: "#ffffff",
    margin: "16px 0",
    fontFamily: "'Inter', sans-serif",
  },

  authorBar: {
    height: "2px",
    width: "60px",
    margin: "16px auto",
    borderRadius: "2px",
  },

  heroAuthor: {
    fontSize: "clamp(13px, 2vw, 15px)",
    fontWeight: 700,
    color: "rgba(255, 255, 255, 0.7)",
    textTransform: "uppercase",
    letterSpacing: "0.1em",
    fontFamily: "'Inter', sans-serif",
  },

  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
    gap: "16px",
    marginBottom: "48px",
  },

  card: {
    padding: "24px",
    borderRadius: "14px",
    background: "rgba(255, 255, 255, 0.05)",
    backdropFilter: "blur(14px)",
    border: "1px solid rgba(255, 255, 255, 0.1)",
    cursor: "pointer",
    transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
  },

  cardText: {
    fontSize: "clamp(14px, 2.2vw, 15px)",
    lineHeight: 1.6,
    marginBottom: "14px",
    color: "rgba(255, 255, 255, 0.9)",
    minHeight: "60px",
    margin: 0,
    fontFamily: "'Inter', sans-serif",
  },

  cardAuthor: {
    fontSize: "clamp(12px, 2vw, 13px)",
    fontWeight: 700,
    textTransform: "uppercase",
    letterSpacing: "0.08em",
    display: "block",
    fontFamily: "'Inter', sans-serif",
  },

  footer: {
    textAlign: "center",
  },

  button: {
    padding: "clamp(12px, 2.5vw, 16px) clamp(28px, 4vw, 40px)",
    borderRadius: "14px",
    border: "none",
    background: "linear-gradient(135deg, #facc15 0%, #fbbf24 100%)",
    color: "#000",
    fontWeight: 700,
    fontSize: "clamp(0.95rem, 2vw, 1.05rem)",
    cursor: "pointer",
    transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
    display: "inline-flex",
    alignItems: "center",
    gap: "8px",
    fontFamily: "'Inter', sans-serif",
    boxShadow: "0 10px 30px rgba(250, 204, 21, 0.25)",
  },

  arrow: {
    fontSize: "1.2em",
    marginLeft: "4px",
  },
};