// CountdownPage.jsx
import React, { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useApp } from "../context/AppContext";

const FROM = 10;

export default function CountdownPage({ sparkler }) {
  const { username, advanceStep } = useApp();

  const [count, setCount] = useState(FROM);
  const [video, setVideo] = useState(null);
  const [phase, setPhase] = useState("loading");

  const beatInterval = 1000; // 1 second beat sync

  /* ── Fetch YouTube Music ── */
  useEffect(() => {
    fetch(`/api/youtube/search?q=epic birthday countdown music&maxResults=1`)
      .then(res => res.json())
      .then(data => {
        if (data.videos?.length) {
          setVideo(data.videos[0]);
        }
        setPhase("intro");
      })
      .catch(() => setPhase("intro"));
  }, []);

  /* ── Start Countdown ── */
  useEffect(() => {
    if (phase !== "intro") return;

    const introTimer = setTimeout(() => {
      setPhase("counting");
    }, 1500);

    return () => clearTimeout(introTimer);
  }, [phase]);

  useEffect(() => {
    if (phase !== "counting") return;

    if (count <= 0) {
      setPhase("blast");
      setTimeout(() => advanceStep(6), 2000);
      return;
    }

    const timer = setTimeout(() => {
      sparkler?.spawnExplosion(
        window.innerWidth / 2,
        window.innerHeight / 2,
        70,
        1.2
      );
      setCount(c => c - 1);
    }, beatInterval);

    return () => clearTimeout(timer);
  }, [count, phase, sparkler, advanceStep]);

  return (
    <div style={page}>
      {/* YouTube Player */}
      {video && (
        <iframe
          title="countdown-music"
          src={`${video.embedUrl}?autoplay=1&controls=0`}
          allow="autoplay"
          style={hiddenPlayer}
        />
      )}

      <div style={centerWrapper}>
        <AnimatePresence mode="wait">
          {phase === "intro" && (
            <motion.h2
              key="intro"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              style={introText}
            >
              Get Ready, {username}...
            </motion.h2>
          )}

          {phase === "counting" && (
            <motion.div
              key={count}
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1.2, opacity: 1 }}
              exit={{ scale: 2, opacity: 0 }}
              transition={{ duration: 0.6 }}
              style={numberStyle}
            >
              {count}
            </motion.div>
          )}

          {phase === "blast" && (
            <motion.div
              key="blast"
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              style={blastWrapper}
            >
              <h1 style={blastTitle}>🎉 IT'S TIME! 🎉</h1>
              <p style={blastSubtitle}>Happy Birthday {username}!</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

/* ── Styles ── */

const page = {
  minHeight: "100vh",
  background:
    "radial-gradient(circle at center,#064e3b,#021a14)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  padding: "20px",
  position: "relative",
};

const hiddenPlayer = {
  position: "absolute",
  width: 0,
  height: 0,
  border: 0,
};

const centerWrapper = {
  textAlign: "center",
};

const introText = {
  fontSize: "clamp(24px,5vw,40px)",
  color: "white",
};

const numberStyle = {
  fontSize: "clamp(120px,20vw,260px)",
  fontWeight: 900,
  background:
    "linear-gradient(to right,#facc15,#fbbf24)",
  WebkitBackgroundClip: "text",
  WebkitTextFillColor: "transparent",
};

const blastWrapper = {
  textAlign: "center",
};

const blastTitle = {
  fontSize: "clamp(32px,6vw,60px)",
  fontWeight: 800,
  color: "white",
};

const blastSubtitle = {
  fontSize: "clamp(18px,4vw,28px)",
  marginTop: 10,
  opacity: 0.8,
};