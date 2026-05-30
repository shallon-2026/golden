import React from "react";
import { useLocation } from "react-router-dom";
import { motion } from "framer-motion";

/* =========================================================
   LUCIDE CDN ICONS
========================================================= */
const lucide = (name) => `https://unpkg.com/lucide-static@latest/icons/${name}.svg`;

/* =========================================================
   FOOTER COMPONENT
========================================================= */
const Footer = () => {
  const location = useLocation();
  const currentYear = new Date().getFullYear();

  // Hide on welcome page
  if (location.pathname === "/") return null;

  const containerVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1], staggerChildren: 0.1 },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 10 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.4 } },
  };

  return (
    <motion.footer
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-100px" }}
      variants={containerVariants}
      style={styles.footer}
    >
      {/* Ambient Glow */}
      <div style={styles.glow} />

      <div style={styles.container}>
        {/* Top Grid */}
        <div style={styles.grid}>
          
          {/* Brand */}
          <motion.div variants={itemVariants} style={styles.brand}>
            <div style={styles.logoWrap}>
              <img src={lucide("crown")} alt="Crown" style={styles.logoIcon} />
              <h3 style={styles.brandTitle}>Golden Sovereign</h3>
            </div>
            <p style={styles.brandDesc}>
              A personalized celebration of your milestones and moments that matter.
            </p>
          </motion.div>

          {/* Experience Links */}
          <motion.div variants={itemVariants} style={styles.column}>
            <h4 style={styles.colTitle}>
              <img src={lucide("sparkles")} alt="" style={styles.colIcon} />
              Experience
            </h4>
            <ul style={styles.linkList}>
              {["Your Gallery", "Memories & Moments", "Music & Celebration"].map((text) => (
                <li key={text}>
                  <span style={styles.link}>{text}</span>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Support Links */}
          <motion.div variants={itemVariants} style={styles.column}>
            <h4 style={styles.colTitle}>
              <img src={lucide("heart-handshake")} alt="" style={styles.colIcon} />
              Support
            </h4>
            <ul style={styles.linkList}>
              {["Help Center", "Privacy Policy", "Contact Us"].map((text) => (
                <li key={text}>
                  <span style={styles.link}>{text}</span>
                </li>
              ))}
            </ul>
          </motion.div>
        </div>

        {/* Divider */}
        <div style={styles.divider} />

        {/* Bottom Bar */}
        <motion.div variants={itemVariants} style={styles.bottom}>
          <p style={styles.copyright}>
            © {currentYear} Golden Sovereign. All rights reserved.
          </p>
          <div style={styles.madeWith}>
            <span>Made with</span>
            <img src={lucide("sparkles")} alt="Sparkles" style={styles.sparkle} />
            <span>for your celebration</span>
          </div>
        </motion.div>
      </div>
    </motion.footer>
  );
};

export default Footer;

/* =========================================================
   PROFESSIONAL STYLES
========================================================= */
const styles = {
  footer: {
    position: "relative",
    width: "100%",
    marginTop: "auto",
    background: "linear-gradient(180deg, rgba(6, 78, 59, 0.0) 0%, rgba(2, 44, 34, 0.95) 100%)",
    borderTop: "1px solid rgba(250, 204, 21, 0.15)",
    color: "#ffffff",
    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
    overflow: "hidden",
    zIndex: 10,
  },

  // Ambient Glow
  glow: {
    position: "absolute",
    top: 0,
    left: "50%",
    transform: "translateX(-50%)",
    width: "600px",
    height: "1px",
    background: "linear-gradient(90deg, transparent, rgba(250, 204, 21, 0.3), transparent)",
    filter: "blur(4px)",
    pointerEvents: "none",
  },

  container: {
    maxWidth: "1200px",
    margin: "0 auto",
    padding: "clamp(32px, 5vw, 48px) 24px 24px",
    position: "relative",
    zIndex: 1,
  },

  // Grid Layout
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
    gap: "clamp(24px, 4vw, 40px)",
    marginBottom: "clamp(24px, 4vw, 40px)",
  },

  // Brand Section
  brand: {
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-start",
    gap: 12,
  },
  logoWrap: {
    display: "flex",
    alignItems: "center",
    gap: 10,
    marginBottom: 4,
  },
  logoIcon: {
    width: 24,
    height: 24,
    filter: "invert(1)",
    opacity: 0.9,
  },
  brandTitle: {
    fontSize: 20,
    fontWeight: 800,
    letterSpacing: "0.02em",
    background: "linear-gradient(135deg, #facc15, #fde68a)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
    margin: 0,
  },
  brandDesc: {
    fontSize: 14,
    color: "rgba(255, 255, 255, 0.6)",
    lineHeight: 1.6,
    maxWidth: 280,
    margin: 0,
  },

  // Columns
  column: {
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-start",
    gap: 16,
  },
  colTitle: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    fontSize: 13,
    fontWeight: 700,
    textTransform: "uppercase",
    letterSpacing: "0.1em",
    color: "rgba(250, 204, 21, 0.8)",
    margin: 0,
  },
  colIcon: {
    width: 14,
    height: 14,
    filter: "invert(1)",
    opacity: 0.7,
  },
  linkList: {
    listStyle: "none",
    padding: 0,
    margin: 0,
    display: "flex",
    flexDirection: "column",
    gap: 10,
  },
  link: {
    fontSize: 14,
    color: "rgba(255, 255, 255, 0.6)",
    cursor: "pointer",
    transition: "all 0.2s ease",
    display: "inline-block",
    position: "relative",
  },
  // Hover effect injected via CSS for cleaner JS
  // See style injection below

  // Divider
  divider: {
    height: 1,
    background: "linear-gradient(90deg, transparent, rgba(250, 204, 21, 0.15), transparent)",
    marginBottom: 24,
  },

  // Bottom Bar
  bottom: {
    display: "flex",
    flexWrap: "wrap",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 16,
    fontSize: 13,
    color: "rgba(255, 255, 255, 0.4)",
  },
  copyright: {
    margin: 0,
    fontWeight: 500,
  },
  madeWith: {
    display: "flex",
    alignItems: "center",
    gap: 6,
    fontWeight: 500,
  },
  sparkle: {
    width: 14,
    height: 14,
    filter: "invert(1)",
    opacity: 0.8,
  },
};

// Inject Hover Styles & Keyframes
const styleSheet = document.createElement("style");
styleSheet.innerText = `
  .footer-link-hover:hover {
    color: #facc15 !important;
    transform: translateX(4px);
  }
  @media (max-width: 640px) {
    .footer-link-hover:hover {
      transform: none;
    }
  }
`;
if (!document.getElementById("footer-styles")) {
  styleSheet.id = "footer-styles";
  document.head.appendChild(styleSheet);
}