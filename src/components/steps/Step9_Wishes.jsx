import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useApp } from "../../context/AppContext";
import { useAudio } from "../../hooks/useAudio";
import { api } from "../../api/client";
import toast from "react-hot-toast";

const lucide = (name) => `https://unpkg.com/lucide-static@latest/icons/${name}.svg`;

function Step9_Wishes({ onNext, sparkler }) {
  const { username } = useApp();
  const { playSound } = useAudio();

  const [showFab, setShowFab] = useState(false);
  const [open, setOpen] = useState(false);

  const [wish, setWish] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const lastY = useRef(0);

  // show only when scrolling DOWN + past threshold
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY || 0;
      const goingDown = y > lastY.current;
      lastY.current = y;
      setShowFab(goingDown && y > 180);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // ESC closes modal
  useEffect(() => {
    const onKey = (e) => {
      if (!open) return;
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const handleSend = async () => {
    const trimmed = wish.trim();
    if (trimmed.length < 5) {
      toast.error("Please write a meaningful message.");
      return;
    }

    setSending(true);
    playSound?.("success");

    try {
      await api.sendWish(trimmed, username);
      setSent(true);

      sparkler?.spawnExplosion(
        window.innerWidth / 2,
        window.innerHeight / 2,
        70,
        1.4
      );

      toast.success("Your wish has been delivered.");
      setTimeout(() => {
        setOpen(false);
        onNext?.();
      }, 700);
    } catch {
      toast.error("Unable to send your wish.");
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <AnimatePresence>
        {showFab && (
          <motion.button
            type="button"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            whileHover={{ y: -2, scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setOpen(true)}
            style={wishFab}
            aria-label="Open wishes"
          >
            <img src={lucide("send")} alt="" width={18} height={18} style={iconImg} />
            <span style={{ fontWeight: 900 }}>Wish</span>
          </motion.button>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={overlay}
            onMouseDown={() => setOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 14, scale: 0.98 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              style={modal}
              onMouseDown={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
            >
              <div style={modalHeader}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <div style={badge}>
                    <img src={lucide("mail")} alt="" width={16} height={16} style={iconImg} />
                  </div>
                  <div>
                    <div style={modalTitle}>Birthday Wish</div>
                    <div style={modalSub}>Secure delivery • Esc to close</div>
                  </div>
                </div>

                <button type="button" onClick={() => setOpen(false)} style={closeBtn} aria-label="Close">
                  <img src={lucide("x")} alt="" width={18} height={18} style={iconImg} />
                </button>
              </div>

              {!sent ? (
                <div style={body}>
                  <textarea
                    value={wish}
                    onChange={(e) => setWish(e.target.value)}
                    placeholder="Write your heartfelt birthday message…"
                    style={textarea}
                    rows={6}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
                        e.preventDefault();
                        handleSend();
                      }
                    }}
                  />

                  <div style={metaRow}>
                    <span style={{ fontSize: 12, color: "rgba(255,255,255,0.6)" }}>
                      From: <span style={{ color: "rgba(250,204,21,0.95)" }}>{username}</span>
                    </span>
                    <span style={{ fontSize: 12, color: "rgba(255,255,255,0.5)" }}>
                      Ctrl+Enter to send
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={handleSend}
                    disabled={sending}
                    style={{
                      ...primaryBtn,
                      opacity: sending ? 0.7 : 1,
                      cursor: sending ? "not-allowed" : "pointer",
                    }}
                  >
                    {sending ? "Sending…" : "Send Wish"}
                  </button>
                </div>
              ) : (
                <div style={success}>
                  <div style={{ fontSize: 44, marginBottom: 12 }}>✅</div>
                  <div style={{ fontWeight: 900, fontSize: 18 }}>Wish Delivered</div>
                  <div style={{ marginTop: 10, color: "rgba(255,255,255,0.7)", lineHeight: 1.5 }}>
                    “{wish.slice(0, 140)}{wish.length > 140 ? "…" : ""}”
                  </div>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

export default Step9_Wishes;

/* styles */
const iconImg = { filter: "invert(1)", opacity: 0.9 };

const wishFab = {
  position: "fixed",
  right: 18,
  bottom: 18,
  zIndex: 9999,
  display: "flex",
  alignItems: "center",
  gap: 10,
  padding: "12px 14px",
  borderRadius: 999,
  border: "1px solid rgba(250,204,21,0.35)",
  background: "rgba(6,78,59,0.85)",
  backdropFilter: "blur(12px)",
  color: "white",
  boxShadow: "0 18px 45px rgba(0,0,0,0.45)",
};

const overlay = {
  position: "fixed",
  inset: 0,
  zIndex: 10000,
  background: "rgba(0,0,0,0.55)",
  backdropFilter: "blur(8px)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  padding: 16,
};

const modal = {
  width: "min(860px, 96vw)",
  borderRadius: 22,
  overflow: "hidden",
  border: "1px solid rgba(250,204,21,0.25)",
  background: "linear-gradient(180deg, rgba(6,78,59,0.92), rgba(2,44,34,0.92))",
  boxShadow: "0 30px 90px rgba(0,0,0,0.6)",
};

const modalHeader = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  padding: "16px 16px 12px",
  borderBottom: "1px solid rgba(255,255,255,0.08)",
};

const badge = {
  width: 36,
  height: 36,
  borderRadius: 12,
  display: "grid",
  placeItems: "center",
  background: "rgba(250,204,21,0.12)",
  border: "1px solid rgba(250,204,21,0.25)",
};

const modalTitle = { fontWeight: 900, letterSpacing: "0.02em", fontSize: 14 };
const modalSub = { marginTop: 2, fontSize: 12, color: "rgba(255,255,255,0.6)" };

const closeBtn = {
  border: "1px solid rgba(255,255,255,0.12)",
  background: "rgba(255,255,255,0.06)",
  borderRadius: 12,
  padding: 10,
  cursor: "pointer",
};

const body = { padding: 16 };

const textarea = {
  width: "100%",
  padding: "14px 14px",
  borderRadius: 16,
  border: "1px solid rgba(250,204,21,0.22)",
  background: "rgba(255,255,255,0.06)",
  color: "white",
  fontSize: 15,
  outline: "none",
  resize: "vertical",
};

const metaRow = {
  marginTop: 10,
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: 12,
  flexWrap: "wrap",
};

const primaryBtn = {
  marginTop: 14,
  width: "100%",
  padding: "12px 14px",
  borderRadius: 16,
  border: "1px solid rgba(250,204,21,0.35)",
  background: "linear-gradient(90deg, rgba(250,204,21,0.95), rgba(251,191,36,0.95))",
  color: "#052e16",
  fontWeight: 900,
  cursor: "pointer",
};

const success = {
  padding: 18,
  textAlign: "center",
};