import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useApp } from "../context/AppContext";
import { useAudio } from "../hooks/useAudio";
import toast from "react-hot-toast";

/* =========================================================
   COMMUNITY CHALLENGE QUESTIONS
========================================================= */

const QUESTIONS = [
  {
    question: "Which word most represents unity in many communities?",
    icon: "🌍",
    options: ["Love", "Faith", "Power", "Tradition"],
    correct: "Love",
  },
  {
    question: "What is another widely known name for Jesus?",
    icon: "✝️",
    options: ["Messiah", "Teacher", "Shepherd", "Prophet"],
    correct: "Messiah",
  },
  {
    question: "What greeting connects people across cultures?",
    icon: "🤝",
    options: ["Peace be with you", "Victory", "Prosperity", "Authority"],
    correct: "Peace be with you",
  },
];

/* ========================================================= */

function SocialPage({ sparkler }) {
  const { username, answers, saveSocialAnswerFn, advanceStep } = useApp();
  const { playSound } = useAudio();

  const [questionObj, setQuestionObj] = useState(null);
  const [displayedText, setDisplayedText] = useState("");
  const [selected, setSelected] = useState(null);
  const [status, setStatus] = useState("idle");

  /* Random Question */
  useEffect(() => {
    const random =
      QUESTIONS[Math.floor(Math.random() * QUESTIONS.length)];
    setQuestionObj(random);
  }, []);

  /* Typewriter Animation */
  useEffect(() => {
    if (!questionObj) return;

    let index = 0;
    const text = questionObj.question;
    const interval = setInterval(() => {
      setDisplayedText(text.slice(0, index));
      index++;
      if (index > text.length) clearInterval(interval);
    }, 35);

    return () => clearInterval(interval);
  }, [questionObj]);

  const handleSelect = async (option) => {
    if (status === "correct") return;

    setSelected(option);

    if (option === questionObj.correct) {
      setStatus("correct");
      playSound("success");

      // Accessing previous answers from context
      await saveSocialAnswerFn({
        selectedOption: option,
        previousAnswers: answers,
        user: username,
      });

      sparkler?.spawnExplosion(
        window.innerWidth / 2,
        window.innerHeight / 2,
        80,
        1.6
      );

      setTimeout(() => advanceStep(5), 900);
    } else {
      setStatus("wrong");
      playSound("click");
      toast.error("Not quite. Try again.");
      setTimeout(() => {
        setSelected(null);
        setStatus("idle");
      }, 600);
    }
  };

  return (
    <div style={page}>
      <div style={wrapper}>
        {/* HEADER */}
        <motion.div
          initial={{ opacity: 0, y: -15 }}
          animate={{ opacity: 1, y: 0 }}
          style={header}
        >
          <div style={iconCircle}>
            {questionObj?.icon}
          </div>

          <h2 style={title}>Community Challenge</h2>

          <blockquote style={question}>
            {displayedText}
            <span style={cursor}>|</span>
          </blockquote>
        </motion.div>

        {/* ANSWER CARDS */}
        <motion.div
          animate={
            status === "wrong"
              ? { x: [0, -8, 8, -6, 6, 0] }
              : {}
          }
          transition={{ duration: 0.4 }}
          style={answersWrapper}
        >
          {questionObj?.options.map((option, i) => {
            const isSelected = selected === option;
            const isCorrect =
              status === "correct" &&
              option === questionObj.correct;

            return (
              <motion.div
                key={i}
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => handleSelect(option)}
                style={{
                  ...answerCard,
                  border: isCorrect
                    ? "2px solid #22c55e"
                    : isSelected
                    ? "2px solid #facc15"
                    : "1px solid rgba(255,255,255,0.2)",
                  background: isCorrect
                    ? "rgba(34,197,94,0.15)"
                    : isSelected
                    ? "rgba(250,204,21,0.15)"
                    : "rgba(255,255,255,0.05)",
                }}
              >
                {option}
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </div>
  );
}

export default SocialPage;

/* =========================================================
   STYLES — PREMIUM HORIZONTAL CARD SYSTEM
========================================================= */

const page = {
  minHeight: "100vh",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  padding: "40px 20px",
  background:
    "radial-gradient(circle at center,#064e3b,#021a14)",
};

const wrapper = {
  width: "100%",
  maxWidth: 900,
};

const header = {
  textAlign: "center",
  marginBottom: 40,
};

const iconCircle = {
  width: 60,
  height: 60,
  borderRadius: "50%",
  margin: "0 auto 16px",
  background: "rgba(255,255,255,0.08)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  fontSize: 24,
};

const title = {
  fontSize: "clamp(22px,4vw,30px)",
  fontWeight: 700,
  color: "white",
  marginBottom: 12,
};

const question = {
  fontSize: "clamp(18px,3vw,22px)",
  fontWeight: 500,
  lineHeight: 1.6,
  color: "rgba(255,255,255,0.9)",
};

const cursor = {
  animation: "blink 1s infinite",
};

const answersWrapper = {
  display: "grid",
  gridTemplateColumns:
    "repeat(auto-fit, minmax(200px, 1fr))",
  gap: 16,
};

const answerCard = {
  padding: "16px",
  borderRadius: 18,
  cursor: "pointer",
  fontSize: 15,
  fontWeight: 500,
  textAlign: "center",
  transition: "0.2s ease",
  backdropFilter: "blur(14px)",
};