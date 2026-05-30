import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useApp } from "../context/AppContext";
import toast from "react-hot-toast";

export default function OnboardingPage() {
  const { saveAnswers, advanceStep } = useApp();

  const [questions, setQuestions] = useState([]);
  const [current, setCurrent] = useState(0);
  const [displayedText, setDisplayedText] = useState("");
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(true);

  /* ── Fetch & limit to 4 ── */
  useEffect(() => {
    fetch("/api/questions")
      .then(res => res.json())
      .then(data => {
        const limited = (data.questions || []).slice(0, 4);
        setQuestions(limited);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  /* ── Typewriter per question ── */
  useEffect(() => {
    if (!questions[current]) return;
    const text = questions[current].question;
    let index = 0;
    setDisplayedText("");

    const interval = setInterval(() => {
      setDisplayedText(text.slice(0, index));
      index++;
      if (index > text.length) clearInterval(interval);
    }, 25);

    return () => clearInterval(interval);
  }, [current, questions]);

  const handleNext = async () => {
    const q = questions[current];
    const value = answers[q.id]?.trim();

    if (!value) {
      toast.error("Please answer before continuing.");
      return;
    }

    if (current === questions.length - 1) {
      await saveAnswers(answers);
      advanceStep(3);
    } else {
      setCurrent(prev => prev + 1);
    }
  };

  if (loading) {
    return <CenteredMessage text="Loading questions..." />;
  }

  if (!questions.length) {
    return <CenteredMessage text="No questions available." />;
  }

  const question = questions[current];

  return (
    <div style={page}>
      <div style={wrapper}>
        <AnimatePresence mode="wait">
          <motion.div
            key={question.id}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.4 }}
            style={card}
          >
            <h2 style={title}>Onboarding</h2>

            <p style={questionStyle}>
              {displayedText}
              <span style={cursor}>|</span>
            </p>

            <textarea
              value={answers[question.id] || ""}
              onChange={(e) =>
                setAnswers({
                  ...answers,
                  [question.id]: e.target.value,
                })
              }
              placeholder={question.placeholder}
              style={textarea}
            />

            <div style={nav}>
              <span style={progress}>
                Question {current + 1} of {questions.length}
              </span>

              <button style={button} onClick={handleNext}>
                {current === questions.length - 1 ? "Finish" : "Next"}
              </button>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

/* ── Helper ── */

function CenteredMessage({ text }) {
  return (
    <div style={page}>
      <div style={wrapper}>
        <div style={card}>
          <p>{text}</p>
        </div>
      </div>
    </div>
  );
}

/* ── Styles ── */

const page = {
  minHeight: "100vh",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  padding: "40px 20px",
  background:
    "radial-gradient(circle at center,#064e3b,#021a14)",
};

const wrapper = { width: "100%", maxWidth: 720 };

const card = {
  padding: "clamp(24px,4vw,40px)",
  borderRadius: 20,
  background: "rgba(255,255,255,0.05)",
  backdropFilter: "blur(14px)",
  border: "1px solid rgba(255,255,255,0.12)",
};

const title = {
  fontSize: "clamp(22px,4vw,28px)",
  marginBottom: 20,
};

const questionStyle = {
  fontSize: "clamp(16px,2.5vw,20px)",
  marginBottom: 20,
};

const textarea = {
  width: "100%",
  minHeight: 120,
  padding: 14,
  borderRadius: 14,
  border: "1px solid rgba(255,255,255,0.25)",
  background: "rgba(255,255,255,0.08)",
  color: "white",
  resize: "vertical",
};

const nav = {
  display: "flex",
  justifyContent: "space-between",
  marginTop: 20,
};

const progress = { opacity: 0.6 };

const button = {
  padding: "10px 18px",
  borderRadius: 12,
  border: "none",
  background:
    "linear-gradient(to right,#facc15,#fbbf24)",
  fontWeight: 700,
  cursor: "pointer",
};

const cursor = { animation: "blink 1s infinite" };