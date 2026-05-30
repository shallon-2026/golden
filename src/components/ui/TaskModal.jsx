// TaskModal.jsx
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { api } from '../../api/client';
import GoldButton from './GoldButton';
import GoldInput  from './GoldInput';
import toast from 'react-hot-toast';

const PRIORITIES = [
  { value: 'low',    label: 'Low',    emoji: '🟢', color: '#10B981', bg: 'rgba(16,185,129,0.12)',  border: 'rgba(16,185,129,0.35)' },
  { value: 'medium', label: 'Medium', emoji: '🟡', color: '#D4AF37', bg: 'rgba(212,175,55,0.12)',  border: 'rgba(212,175,55,0.35)' },
  { value: 'high',   label: 'High',   emoji: '🟠', color: '#F97316', bg: 'rgba(249,115,22,0.12)',  border: 'rgba(249,115,22,0.35)' },
  { value: 'urgent', label: 'Urgent', emoji: '🔴', color: '#EF4444', bg: 'rgba(239,68,68,0.12)',   border: 'rgba(239,68,68,0.35)'  },
];

const OPENING_STYLES = [
  { value: 'none',     label: 'None',      icon: '—'  },
  { value: 'confetti', label: 'Confetti',  icon: '🎊' },
  { value: 'song',     label: 'Song',      icon: '🎵' },
  { value: 'message',  label: 'Message',   icon: '💌' },
];

const TaskModal = ({ isOpen, onClose, task = null, onSaved, defaultDate = null }) => {
  const [title,         setTitle]         = useState('');
  const [description,   setDescription]   = useState('');
  const [scheduledDate, setScheduledDate] = useState('');
  const [priority,      setPriority]      = useState('medium');
  const [openingStyle,  setOpeningStyle]  = useState('none');
  const [songUrl,       setSongUrl]       = useState('');
  const [reminder,      setReminder]      = useState('');
  const [isRecurring,   setIsRecurring]   = useState(false);
  const [saving,        setSaving]        = useState(false);

  useEffect(() => {
    if (isOpen) {
      if (task) {
        setTitle(task.title || '');
        setDescription(task.description || '');
        setScheduledDate(
          task.scheduledDate
            ? new Date(task.scheduledDate).toISOString().slice(0, 16)
            : ''
        );
        setPriority(task.priority        || 'medium');
        setOpeningStyle(task.openingStyle || 'none');
        setSongUrl(task.songUrl          || '');
        setReminder(task.reminderMessage || '');
        setIsRecurring(task.isRecurring  || false);
      } else {
        setTitle(''); setDescription('');
        setScheduledDate(
          defaultDate
            ? new Date(defaultDate).toISOString().slice(0, 16)
            : new Date().toISOString().slice(0, 16)
        );
        setPriority('medium'); setOpeningStyle('none');
        setSongUrl(''); setReminder(''); setIsRecurring(false);
      }
    }
  }, [task, isOpen, defaultDate]);

  const handleSave = async () => {
    if (!title.trim())  { toast.error('Please add a task title');   return; }
    if (!scheduledDate) { toast.error('Please select a date/time'); return; }
    setSaving(true);
    try {
      const payload = {
        title: title.trim(),
        description: description.trim(),
        scheduledDate: new Date(scheduledDate).toISOString(),
        priority, openingStyle, isRecurring,
        songUrl:         openingStyle === 'song'    ? songUrl  : '',
        reminderMessage: openingStyle === 'message' ? reminder : '',
      };
      const res = task
        ? await api.updateTask(task._id, payload)
        : await api.createTask(payload);

      toast.success(task ? 'Task updated ✨' : 'Task scheduled ✨');
      onSaved?.(res.task);
      onClose();
    } catch (err) {
      toast.error(err.message || 'Something went wrong');
    } finally {
      setSaving(false);
    }
  };

  const selPriority = PRIORITIES.find(p => p.value === priority);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[500] flex items-end sm:items-center
                        justify-center p-0 sm:p-4">

          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={onClose}
            className="absolute inset-0 bg-green-950/80 backdrop-blur-md"
          />

          {/* Panel */}
          <motion.div
            initial={{ opacity: 0, y: 60, scale: 0.97 }}
            animate={{ opacity: 1, y: 0,  scale: 1 }}
            exit={{ opacity: 0, y: 40,  scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 380, damping: 32 }}
            className="relative w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl
                       overflow-hidden max-h-[92vh] flex flex-col"
            style={{
              background: 'linear-gradient(160deg, #052e16 0%, #064e3b 50%, #052e16 100%)',
            }}
          >
            {/* Priority colour top bar */}
            <motion.div
              className="h-0.5 w-full shrink-0"
              animate={{ background: `linear-gradient(90deg, transparent, ${selPriority?.color}, transparent)` }}
              transition={{ duration: 0.4 }}
            />

            {/* Priority glow */}
            <motion.div
              animate={{ background: selPriority?.color }}
              className="absolute top-0 left-1/2 -translate-x-1/2 w-72 h-24
                         rounded-full blur-3xl pointer-events-none opacity-10"
              transition={{ duration: 0.4 }}
            />

            {/* Header */}
            <div className="flex items-center justify-between px-6 pt-6 pb-4 shrink-0
                            border-b border-white/5">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl flex items-center justify-center
                                text-lg border border-white/10 bg-white/4">
                  📅
                </div>
                <div>
                  <h3 className="font-['Cinzel'] text-base font-semibold text-yellow-300/90">
                    {task ? 'Edit Task' : 'Schedule Task'}
                  </h3>
                  <p className="text-[10px] font-['Lato'] text-white/30 mt-0.5">
                    Plan your golden moments
                  </p>
                </div>
              </div>

              <motion.button
                whileHover={{ scale: 1.1, rotate: 90 }}
                whileTap={{ scale: 0.9 }}
                onClick={onClose}
                className="w-8 h-8 rounded-full bg-white/5 border border-white/10
                           flex items-center justify-center text-white/50
                           hover:text-white hover:bg-white/10 transition-colors text-sm"
              >
                ✕
              </motion.button>
            </div>

            {/* Scrollable body */}
            <div className="overflow-y-auto flex-1 px-6 py-5 space-y-5">

              <GoldInput
                label="Task Title"
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder="What needs to be done?"
                autoFocus
              />

              <GoldInput
                label="Description"
                textarea
                rows={3}
                value={description}
                onChange={e => setDescription(e.target.value)}
                placeholder="Add more details…"
              />

              <GoldInput
                label="Date & Time"
                type="datetime-local"
                value={scheduledDate}
                onChange={e => setScheduledDate(e.target.value)}
              />

              {/* ── PRIORITY ── */}
              <div className="space-y-2">
                <p className="text-[10px] font-['Cinzel'] uppercase tracking-[0.2em] text-white/35">
                  Priority Level
                </p>
                <div className="grid grid-cols-4 gap-2">
                  {PRIORITIES.map(p => (
                    <motion.button
                      key={p.value}
                      whileHover={{ scale: 1.04 }}
                      whileTap={{ scale: 0.96 }}
                      onClick={() => setPriority(p.value)}
                      className="py-2.5 rounded-xl text-[9px] font-['Cinzel']
                                 font-medium uppercase tracking-wider
                                 border transition-all duration-200
                                 flex flex-col items-center gap-1"
                      style={priority === p.value
                        ? { background: p.bg, borderColor: p.border, color: p.color }
                        : { background: 'rgba(255,255,255,0.03)', borderColor: 'rgba(255,255,255,0.07)', color: 'rgba(255,255,255,0.3)' }
                      }
                    >
                      <span className="text-sm">{p.emoji}</span>
                      <span>{p.label}</span>
                    </motion.button>
                  ))}
                </div>
              </div>

              {/* ── OPENING STYLE ── */}
              <div className="space-y-2">
                <p className="text-[10px] font-['Cinzel'] uppercase tracking-[0.2em] text-white/35">
                  Reminder Style
                </p>
                <div className="grid grid-cols-4 gap-2">
                  {OPENING_STYLES.map(s => (
                    <motion.button
                      key={s.value}
                      whileHover={{ scale: 1.04 }}
                      whileTap={{ scale: 0.96 }}
                      onClick={() => setOpeningStyle(s.value)}
                      className="py-2.5 rounded-xl text-[9px] font-['Cinzel']
                                 font-medium uppercase tracking-wider
                                 border transition-all duration-200
                                 flex flex-col items-center gap-1"
                      style={openingStyle === s.value
                        ? { background: 'rgba(212,175,55,0.12)', borderColor: 'rgba(212,175,55,0.4)', color: 'rgba(212,175,55,0.9)' }
                        : { background: 'rgba(255,255,255,0.03)', borderColor: 'rgba(255,255,255,0.07)', color: 'rgba(255,255,255,0.3)' }
                      }
                    >
                      <span className="text-base leading-none">{s.icon}</span>
                      <span>{s.label}</span>
                    </motion.button>
                  ))}
                </div>

                {/* Conditional fields */}
                <AnimatePresence>
                  {openingStyle === 'song' && (
                    <motion.div
                      key="song"
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.25 }}
                    >
                      <GoldInput
                        label="YouTube URL"
                        value={songUrl}
                        onChange={e => setSongUrl(e.target.value)}
                        placeholder="https://youtube.com/watch?v=…"
                        icon={<span className="text-xs">▶</span>}
                      />
                    </motion.div>
                  )}
                  {openingStyle === 'message' && (
                    <motion.div
                      key="message"
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.25 }}
                    >
                      <GoldInput
                        label="Reminder Message"
                        value={reminder}
                        onChange={e => setReminder(e.target.value)}
                        placeholder="Don't forget to…"
                        icon={<span className="text-xs">💌</span>}
                      />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* ── RECURRING TOGGLE ── */}
              <motion.button
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
                onClick={() => setIsRecurring(r => !r)}
                className="w-full flex items-center justify-between px-4 py-3.5
                           rounded-2xl border transition-all duration-300"
                style={isRecurring
                  ? { background: 'rgba(212,175,55,0.08)', borderColor: 'rgba(212,175,55,0.35)' }
                  : { background: 'rgba(255,255,255,0.03)', borderColor: 'rgba(255,255,255,0.08)' }
                }
              >
                <div className="flex items-center gap-3">
                  <span className="text-lg">🔁</span>
                  <div className="text-left">
                    <p className="text-[11px] font-['Cinzel'] uppercase tracking-wider
                                  text-white/60">
                      Recurring Task
                    </p>
                    <p className="text-[10px] font-['Lato'] text-white/25 font-light mt-0.5">
                      Repeats on the same schedule
                    </p>
                  </div>
                </div>

                {/* Toggle pill */}
                <motion.div
                  animate={{
                    background: isRecurring
                      ? 'linear-gradient(90deg, #D4AF37, #F59E0B)'
                      : 'rgba(255,255,255,0.1)',
                  }}
                  transition={{ duration: 0.3 }}
                  className="relative w-11 h-6 rounded-full shrink-0"
                >
                  <motion.div
                    animate={{ x: isRecurring ? 20 : 2 }}
                    transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                    className="absolute top-1 w-4 h-4 rounded-full bg-white
                               shadow-[0_1px_4px_rgba(0,0,0,0.3)]"
                  />
                </motion.div>
              </motion.button>
            </div>

            {/* Footer */}
            <div className="shrink-0 px-6 pb-6 pt-4 border-t border-white/5
                            flex gap-3 bg-green-950/50">
              <GoldButton variant="ghost" size="sm" onClick={onClose} className="flex-1">
                Cancel
              </GoldButton>
              <GoldButton
                size="sm"
                onClick={handleSave}
                loading={saving}
                disabled={!title.trim() || !scheduledDate}
                className="flex-1"
              >
                {task ? 'Update' : 'Schedule'}
              </GoldButton>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default TaskModal;