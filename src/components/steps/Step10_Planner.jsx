import React, { useState, useEffect, useCallback, useRef, useMemo } from "react";
import { motion, AnimatePresence, Reorder } from "framer-motion";
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, addMonths, subMonths, parseISO, addDays } from "date-fns";
import { useApp } from "../../context/AppContext";
import { api } from "../../api/client";
import toast from "react-hot-toast";

/* =========================================================
   HELPERS & CONSTANTS
========================================================= */

const lucide = (name) => `https://unpkg.com/lucide-static@latest/icons/${name}.svg`;

const PRIORITY_COLORS = {
  Low: "#22c55e",
  Medium: "#facc15",
  High: "#f97316",
  Urgent: "#ef4444",
};

function useDebounced(value, delay = 450) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
}

/* =========================================================
   MAIN PLANNER COMPONENT
========================================================= */

export default function Step10_Planner({ onNext, sparkler }) {
  const { username } = useApp();

  const [tab, setTab] = useState("notes");
  const [notes, setNotes] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Calendar State
  const [viewMonth, setViewMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());

  const debounceRefs = useRef({});

  /* ── Real-Time Sync ── */
  const loadData = useCallback(async () => {
    try {
      const [nRes, tRes] = await Promise.all([api.getNotes(), api.getTasks()]);
      setNotes(nRes.notes || []);
      setTasks(tRes.tasks || []);
    } catch (err) {
      console.error("Sync failed", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 10000); // Poll every 10s
    return () => clearInterval(interval);
  }, [loadData]);

  /* ── Global Keyboard Shortcuts ── */
  useEffect(() => {
    const handleKey = (e) => {
      if (e.ctrlKey && e.key === "s") {
        e.preventDefault();
        loadData();
        toast.success("Workspace synced");
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [loadData]);

  /* ── Notes Handlers ── */
  const handleNoteReorder = async (newOrder) => {
    setNotes(newOrder);
    // Optionally save order to backend here
  };

  const handleInlineEdit = (id, value) => {
    setNotes((prev) => prev.map((n) => (n._id === id ? { ...n, title: value } : n)));
    
    // Auto-save debounce
    clearTimeout(debounceRefs.current[id]);
    debounceRefs.current[id] = setTimeout(async () => {
      try {
        await api.updateNote(id, { title: value });
      } catch {}
    }, 600);
  };

  const updateNotePriority = async (id, priority) => {
    setNotes((prev) => prev.map((n) => (n._id === id ? { ...n, priority } : n)));
    try {
      await api.updateNote(id, { priority });
    } catch {}
  };

  /* ── Tasks Handlers ── */
  const handleTaskDrop = async (taskId, newDate) => {
    try {
      await api.updateTask(taskId, { scheduledDate: newDate.toISOString() });
      toast.success("Task rescheduled");
      loadData();
    } catch {}
  };

  const isTaskDueSoon = (date) => {
    const now = new Date();
    const taskDate = new Date(date);
    return Math.abs(taskDate - now) < 5 * 60 * 1000; // 5 mins
  };

  /* ── Calendar Logic ── */
  const monthStart = startOfMonth(viewMonth);
  const monthEnd = endOfMonth(viewMonth);
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd });

  return (
    <div style={page}>
      <div style={wrapper}>
        
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -15 }} animate={{ opacity: 1, y: 0 }} style={header}>
          <h2 style={title}>Golden Workspace</h2>
          <p style={subtitle}>Organize your plans, {username}.</p>
        </motion.div>

        {/* Tabs */}
        <div style={tabBar}>
          {["notes", "tasks", "calendar"].map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              style={{
                ...tabBtn,
                background: tab === t ? "rgba(250,204,21,0.15)" : "transparent",
                borderColor: tab === t ? "rgba(250,204,21,0.5)" : "rgba(255,255,255,0.1)",
                color: tab === t ? "#facc15" : "white",
              }}
            >
              <img src={lucide(t === "notes" ? "file-text" : t === "tasks" ? "check-square" : "calendar")} alt="" width={14} height={14} style={{ filter: tab === t ? "none" : "invert(1)", opacity: 0.8 }} />
              <span style={{ textTransform: "capitalize" }}>{t}</span>
            </button>
          ))}
        </div>

        {/* Content Area */}
        <AnimatePresence mode="wait">
          {loading ? (
            <motion.div key="load" initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ textAlign: "center", padding: 40, opacity: 0.6 }}>Syncing workspace...</motion.div>
          ) : (
            <motion.div key={tab} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} transition={{ duration: 0.3 }}>
              
              {/* NOTES TAB */}
              {tab === "notes" && (
                <Reorder.Group axis="y" values={notes} onReorder={handleNoteReorder} style={grid}>
                  {notes.length === 0 && <EmptyState icon="file-text" text="No notes yet. Press Ctrl+N to create one." />}
                  {notes.map((note) => (
                    <Reorder.Item key={note._id} value={note} whileDrag={{ scale: 1.02 }} style={{ ...card, borderLeft: `4px solid ${PRIORITY_COLORS[note.priority] || "#facc15"}` }}>
                      <input
                        value={note.title}
                        onChange={(e) => handleInlineEdit(note._id, e.target.value)}
                        style={inlineInput}
                        placeholder="Untitled Note"
                      />
                      <div style={priorityRow}>
                        {Object.keys(PRIORITY_COLORS).map((p) => (
                          <div
                            key={p}
                            onClick={() => updateNotePriority(note._id, p)}
                            style={{ ...priorityDot, background: PRIORITY_COLORS[p], opacity: note.priority === p ? 1 : 0.3 }}
                            title={p}
                          />
                        ))}
                      </div>
                    </Reorder.Item>
                  ))}
                </Reorder.Group>
              )}

              {/* TASKS TAB */}
              {tab === "tasks" && (
                <div style={grid}>
                  {tasks.length === 0 && <EmptyState icon="check-square" text="No tasks scheduled." />}
                  {tasks.map((task) => (
                    <motion.div
                      key={task._id}
                      draggable
                      onDragStart={(e) => e.dataTransfer.setData("taskId", task._id)}
                      animate={isTaskDueSoon(task.scheduledDate) ? { scale: [1, 1.03, 1], boxShadow: ["0 0 0px rgba(250,204,21,0)", "0 0 20px rgba(250,204,21,0.4)", "0 0 0px rgba(250,204,21,0)"] } : {}}
                      transition={{ repeat: Infinity, duration: 2 }}
                      style={card}
                    >
                      <strong style={{ color: "#facc15" }}>{task.title}</strong>
                      <div style={meta}>{format(parseISO(task.scheduledDate), "MMM d, yyyy • h:mm a")}</div>
                    </motion.div>
                  ))}
                </div>
              )}

              {/* CALENDAR TAB */}
              {tab === "calendar" && (
                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 20 }}>
                    <button style={smallBtn} onClick={() => setViewMonth((m) => subMonths(m, 1))}>← Prev</button>
                    <h3 style={{ margin: 0 }}>{format(viewMonth, "MMMM yyyy")}</h3>
                    <button style={smallBtn} onClick={() => setViewMonth((m) => addMonths(m, 1))}>Next →</button>
                  </div>
                  <div style={calendarGrid}>
                    {days.map((day) => {
                      const hasTask = tasks.some((t) => isSameDay(parseISO(t.scheduledDate), day));
                      return (
                        <motion.div
                          key={day.toISOString()}
                          whileHover={{ scale: 1.05 }}
                          onDragOver={(e) => e.preventDefault()}
                          onDrop={(e) => {
                            const taskId = e.dataTransfer.getData("taskId");
                            if (taskId) handleTaskDrop(taskId, day);
                          }}
                          onClick={() => setSelectedDate(day)}
                          style={{
                            ...calendarCell,
                            background: isSameDay(day, selectedDate) ? "rgba(250,204,21,0.2)" : "rgba(255,255,255,0.03)",
                            borderColor: hasTask ? "#facc15" : "rgba(255,255,255,0.05)",
                          }}
                        >
                          {format(day, "d")}
                          {hasTask && <div style={{ width: 4, height: 4, borderRadius: "50%", background: "#facc15", margin: "4px auto 0" }} />}
                        </motion.div>
                      );
                    })}
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Continue */}
        <div style={footer}>
          <button style={primaryBtn} onClick={() => { sparkler?.spawnExplosion(window.innerWidth/2, window.innerHeight/2, 60, 1.3); onNext(); }}>
            Continue to Farewell →
          </button>
        </div>
      </div>

      {/* FLOATING AI NOTES WIDGET */}
      <FloatingNotesWidget onNoteCreated={loadData} />
    </div>
  );
}

/* =========================================================
   FLOATING AI NOTES WIDGET
========================================================= */

function FloatingNotesWidget({ onNoteCreated }) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [suggestion, setSuggestion] = useState("");
  const [loadingSug, setLoadingSug] = useState(false);
  const inputRef = useRef(null);

  const debouncedText = useDebounced(text, 450);

  const suggestionTail = useMemo(() => {
    if (!suggestion) return "";
    if (!text) return suggestion;
    return suggestion.startsWith(" ") ? suggestion : ` ${suggestion}`;
  }, [suggestion, text]);

  // Global Shortcuts for Widget
  useEffect(() => {
    const handleKey = (e) => {
      if (e.ctrlKey && e.key === "n") {
        e.preventDefault();
        setOpen(true);
      }
      if (e.key === "Escape" && open) {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open]);

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 50);
  }, [open]);

  // AI Suggestion Fetcher
  useEffect(() => {
    let alive = true;
    const run = async () => {
      const t = debouncedText.trim();
      if (!open || t.length < 2) {
        setSuggestion("");
        return;
      }
      setLoadingSug(true);
      try {
        const res = await api.aiSuggest(t, "notes");
        if (alive) setSuggestion(res.suggestion ? String(res.suggestion) : "");
      } catch {
        if (alive) setSuggestion("");
      } finally {
        if (alive) setLoadingSug(false);
      }
    };
    run();
    return () => { alive = false; };
  }, [debouncedText, open]);

  const acceptSuggestion = () => {
    if (!suggestion) return;
    setText((prev) => prev.trimEnd() + suggestionTail);
    setSuggestion("");
  };

  const saveNote = async () => {
    const trimmed = text.trim();
    if (!trimmed) return;
    try {
      await api.createNote({ title: trimmed, content: "", priority: "Medium" });
      toast.success("Note saved");
      onNoteCreated?.();
    } catch {
      toast.error("Failed to save note");
    }
    setText("");
    setSuggestion("");
    setOpen(false);
  };

  return (
    <>
      {/* Floating Button */}
      <motion.button
        type="button"
        whileHover={{ y: -2, scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={() => setOpen(true)}
        style={fab}
      >
        <img src={lucide("sparkles")} alt="" width={16} height={16} style={{ filter: "invert(1)" }} />
        <span style={{ fontWeight: 800, fontSize: 13 }}>AI Notes</span>
      </motion.button>

      {/* Modal */}
      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={overlay} onMouseDown={() => setOpen(false)}>
            <motion.div
              initial={{ opacity: 0, y: 22, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              style={modal}
              onMouseDown={(e) => e.stopPropagation()}
            >
              <div style={modalHeader}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <div style={badge}><img src={lucide("wand-2")} alt="" width={16} height={16} style={{ filter: "invert(1)" }} /></div>
                  <div>
                    <div style={modalTitle}>Golden AI Notes</div>
                    <div style={modalSub}>Enter to save • Tab to accept • Esc to close</div>
                  </div>
                </div>
                <button type="button" onClick={() => setOpen(false)} style={closeBtn}>
                  <img src={lucide("x")} alt="" width={18} height={18} style={{ filter: "invert(1)", opacity: 0.7 }} />
                </button>
              </div>

              <div style={inputWrap}>
                <div style={ghostWrap}>
                  <input
                    ref={inputRef}
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    placeholder="Write a quick note..."
                    style={input}
                    onKeyDown={(e) => {
                      if ((e.key === "Tab" || e.key === "ArrowRight") && suggestion) {
                        e.preventDefault();
                        acceptSuggestion();
                      }
                      if (e.key === "Enter") {
                        e.preventDefault();
                        saveNote();
                      }
                    }}
                  />
                  {suggestionTail && (
                    <div style={ghostText} aria-hidden="true">
                      <span style={{ visibility: "hidden" }}>{text}</span>
                      <span>{suggestionTail}</span>
                    </div>
                  )}
                </div>

                <div style={suggestionRow}>
                  <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                    <img src={lucide("bot")} alt="" width={14} height={14} style={{ filter: "invert(1)", opacity: 0.6 }} />
                    <span style={{ fontSize: 12, color: "rgba(255,255,255,0.6)" }}>
                      {loadingSug ? "Thinking..." : suggestion ? "Suggestion ready" : "Type to get AI suggestions"}
                    </span>
                  </div>
                  <button type="button" onClick={acceptSuggestion} disabled={!suggestion} style={{ ...acceptBtn, opacity: suggestion ? 1 : 0.4 }}>
                    Accept
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

/* =========================================================
   HELPER COMPONENTS
========================================================= */

function EmptyState({ icon, text }) {
  return (
    <div style={{ gridColumn: "1 / -1", padding: 60, textAlign: "center", opacity: 0.5, border: "1px dashed rgba(255,255,255,0.1)", borderRadius: 16 }}>
      <img src={lucide(icon)} alt="" width={32} height={32} style={{ filter: "invert(1)", marginBottom: 12, opacity: 0.5 }} />
      <p>{text}</p>
    </div>
  );
}

/* =========================================================
   STYLES (Green / White / Gold System)
========================================================= */

const page = { minHeight: "100vh", background: "linear-gradient(135deg,#064e3b,#022c22)", padding: "60px 20px", color: "white" };
const wrapper = { maxWidth: 1100, margin: "0 auto" };
const header = { textAlign: "center", marginBottom: 40 };
const title = { fontSize: "clamp(28px,5vw,36px)", fontWeight: 800, marginBottom: 8 };
const subtitle = { opacity: 0.7 };

const tabBar = { display: "flex", gap: 12, justifyContent: "center", marginBottom: 30 };
const tabBtn = { display: "flex", alignItems: "center", gap: 8, padding: "10px 18px", borderRadius: 14, border: "1px solid", cursor: "pointer", fontWeight: 600, transition: "0.2s ease", background: "transparent" };

const grid = { display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(280px,1fr))", gap: 20 };
const card = { padding: 20, borderRadius: 16, background: "rgba(255,255,255,0.06)", backdropFilter: "blur(14px)", border: "1px solid rgba(255,255,255,0.12)" };
const inlineInput = { width: "100%", background: "transparent", border: "none", color: "white", fontSize: 16, fontWeight: 600, outline: "none", marginBottom: 12 };
const priorityRow = { display: "flex", gap: 8 };
const priorityDot = { width: 16, height: 16, borderRadius: "50%", cursor: "pointer", transition: "0.2s" };
const meta = { fontSize: 12, opacity: 0.6, marginTop: 8 };

const calendarGrid = { display: "grid", gridTemplateColumns: "repeat(7,1fr)", gap: 8 };
const calendarCell = { padding: 16, textAlign: "center", borderRadius: 12, cursor: "pointer", border: "1px solid", transition: "0.2s" };
const smallBtn = { padding: "8px 14px", borderRadius: 10, border: "1px solid rgba(255,255,255,0.2)", background: "transparent", color: "white", cursor: "pointer" };

const footer = { textAlign: "center", marginTop: 60 };
const primaryBtn = { padding: "14px 28px", borderRadius: 18, border: "none", background: "linear-gradient(to right,#facc15,#fbbf24)", color: "#052e16", fontWeight: 800, cursor: "pointer", fontSize: 15 };

// Floating Widget Styles
const fab = { position: "fixed", left: 18, bottom: 18, zIndex: 9999, display: "flex", alignItems: "center", gap: 8, padding: "12px 16px", borderRadius: 999, border: "1px solid rgba(250,204,21,0.35)", background: "rgba(6,78,59,0.9)", backdropFilter: "blur(12px)", color: "white", boxShadow: "0 18px 45px rgba(0,0,0,0.45)", cursor: "pointer" };
const overlay = { position: "fixed", inset: 0, zIndex: 10000, background: "rgba(0,0,0,0.6)", backdropFilter: "blur(8px)", display: "flex", alignItems: "center", justifyContent: "center", padding: 16 };
const modal = { width: "min(600px, 96vw)", borderRadius: 22, overflow: "hidden", border: "1px solid rgba(250,204,21,0.25)", background: "linear-gradient(180deg, rgba(6,78,59,0.95), rgba(2,44,34,0.95))", boxShadow: "0 30px 90px rgba(0,0,0,0.6)" };
const modalHeader = { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "16px 16px 12px", borderBottom: "1px solid rgba(255,255,255,0.08)" };
const badge = { width: 36, height: 36, borderRadius: 12, display: "grid", placeItems: "center", background: "rgba(250,204,21,0.12)", border: "1px solid rgba(250,204,21,0.25)" };
const modalTitle = { fontWeight: 900, letterSpacing: "0.02em", fontSize: 14 };
const modalSub = { marginTop: 2, fontSize: 12, color: "rgba(255,255,255,0.6)" };
const closeBtn = { border: "1px solid rgba(255,255,255,0.12)", background: "rgba(255,255,255,0.06)", borderRadius: 12, padding: 8, cursor: "pointer" };
const inputWrap = { padding: 16 };
const ghostWrap = { position: "relative" };
const input = { width: "100%", padding: "14px 14px", borderRadius: 16, border: "1px solid rgba(250,204,21,0.22)", background: "rgba(255,255,255,0.06)", color: "white", fontSize: 15, outline: "none" };
const ghostText = { position: "absolute", inset: 0, padding: "14px 14px", fontSize: 15, color: "rgba(250,204,21,0.4)", pointerEvents: "none", whiteSpace: "nowrap", overflow: "hidden" };
const suggestionRow = { marginTop: 10, padding: "10px 12px", borderRadius: 14, border: "1px solid rgba(255,255,255,0.10)", background: "rgba(255,255,255,0.05)", display: "flex", alignItems: "center", justifyContent: "space-between" };
const acceptBtn = { padding: "6px 12px", borderRadius: 10, border: "1px solid rgba(250,204,21,0.35)", background: "linear-gradient(90deg, rgba(250,204,21,0.95), rgba(251,191,36,0.95))", color: "#052e16", fontWeight: 800, fontSize: 12, cursor: "pointer" };