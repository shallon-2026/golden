// NoteModal.jsx
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { api } from '../../api/client';
import GoldButton from './GoldButton';
import GoldInput  from './GoldInput';
import toast from 'react-hot-toast';

const NOTE_COLORS = [
  { value: '#D4AF37', label: 'Gold'     },
  { value: '#10B981', label: 'Emerald'  },
  { value: '#8B5CF6', label: 'Violet'   },
  { value: '#EC4899', label: 'Rose'     },
  { value: '#3B82F6', label: 'Sapphire' },
  { value: '#F97316', label: 'Amber'    },
  { value: '#FFFFFF', label: 'White'    },
  { value: '#34D399', label: 'Mint'     },
];

const NOTE_TYPES = [
  { value: 'note',     label: 'Quick Note', icon: '📝' },
  { value: 'document', label: 'Document',   icon: '📄' },
  { value: 'list',     label: 'Checklist',  icon: '✅' },
];

const NoteModal = ({ isOpen, onClose, note = null, onSaved }) => {
  const [title,   setTitle]   = useState('');
  const [content, setContent] = useState('');
  const [type,    setType]    = useState('note');
  const [color,   setColor]   = useState('#D4AF37');
  const [tags,    setTags]    = useState('');
  const [saving,  setSaving]  = useState(false);
  const [step,    setStep]    = useState(0); // 0=type/color, 1=content

  useEffect(() => {
    if (isOpen) {
      setStep(0);
      if (note) {
        setTitle(note.title     || '');
        setContent(note.content || '');
        setType(note.type       || 'note');
        setColor(note.color     || '#D4AF37');
        setTags((note.tags || []).join(', '));
      } else {
        setTitle(''); setContent(''); setType('note');
        setColor('#D4AF37'); setTags('');
      }
    }
  }, [note, isOpen]);

  const handleSave = async () => {
    if (!title.trim()) { toast.error('Please add a title'); return; }
    setSaving(true);
    try {
      const payload = {
        title:   title.trim(),
        content: content.trim(),
        type, color,
        tags: tags.split(',').map(t => t.trim()).filter(Boolean),
      };
      const res = note
        ? await api.updateNote(note._id, payload)
        : await api.createNote(payload);

      toast.success(note ? 'Note updated ✨' : 'Note saved ✨');
      onSaved?.(res.note);
      onClose();
    } catch (err) {
      toast.error(err.message || 'Something went wrong');
    } finally {
      setSaving(false);
    }
  };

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

          {/* Modal panel */}
          <motion.div
            initial={{ opacity: 0, y: 60, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 40, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 380, damping: 32 }}
            className="relative w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl
                       overflow-hidden max-h-[92vh] flex flex-col"
            style={{ background: 'linear-gradient(160deg, #052e16 0%, #064e3b 50%, #052e16 100%)' }}
          >
            {/* Top accent bar */}
            <div className="h-px w-full"
              style={{ background: `linear-gradient(90deg, transparent, ${color}, transparent)` }} />

            {/* Color glow at top */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-32
                            rounded-full blur-3xl pointer-events-none opacity-20"
              style={{ background: color }} />

            {/* Header */}
            <div className="flex items-center justify-between px-6 pt-6 pb-4 shrink-0
                            border-b border-white/5">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl flex items-center justify-center
                                text-sm border border-white/10"
                  style={{ background: `${color}18` }}>
                  {NOTE_TYPES.find(t => t.value === type)?.icon || '📝'}
                </div>
                <h3 className="font-['Cinzel'] text-base font-semibold
                               text-transparent bg-clip-text"
                  style={{ backgroundImage: `linear-gradient(135deg, ${color}, #fff, ${color})` }}>
                  {note ? 'Edit Note' : 'New Note'}
                </h3>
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

              {/* ── TYPE SELECTOR ── */}
              <div className="space-y-2">
                <p className="text-[10px] font-['Cinzel'] uppercase tracking-[0.2em] text-white/35">
                  Note Type
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {NOTE_TYPES.map(t => (
                    <motion.button
                      key={t.value}
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => setType(t.value)}
                      className={`py-3 rounded-2xl text-[10px] font-['Cinzel'] font-medium
                                  uppercase tracking-wider transition-all duration-200
                                  flex flex-col items-center gap-1.5 border
                                  ${type === t.value
                                    ? 'border-yellow-400/40 bg-yellow-400/10 text-yellow-300'
                                    : 'border-white/8 bg-white/4 text-white/35 hover:border-white/15'
                                  }`}
                    >
                      <span className="text-base">{t.icon}</span>
                      <span className="text-[9px] tracking-widest">{t.label}</span>
                    </motion.button>
                  ))}
                </div>
              </div>

              {/* ── COLOR PICKER ── */}
              <div className="space-y-2">
                <p className="text-[10px] font-['Cinzel'] uppercase tracking-[0.2em] text-white/35">
                  Accent Colour
                </p>
                <div className="flex gap-2.5 flex-wrap">
                  {NOTE_COLORS.map(c => (
                    <motion.button
                      key={c.value}
                      whileHover={{ scale: 1.15 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => setColor(c.value)}
                      title={c.label}
                      className="relative w-7 h-7 rounded-full transition-all duration-200
                                 shadow-[0_2px_8px_rgba(0,0,0,0.3)]"
                      style={{ backgroundColor: c.value }}
                    >
                      <AnimatePresence>
                        {color === c.value && (
                          <motion.span
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            exit={{ scale: 0 }}
                            className="absolute inset-0 rounded-full flex items-center
                                       justify-center text-[10px] font-bold"
                            style={{ color: c.value === '#FFFFFF' ? '#000' : '#fff' }}
                          >
                            ✓
                          </motion.span>
                        )}
                      </AnimatePresence>
                      {color === c.value && (
                        <motion.span
                          layoutId="colorRing"
                          className="absolute -inset-1 rounded-full border-2"
                          style={{ borderColor: c.value }}
                          transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                        />
                      )}
                    </motion.button>
                  ))}
                </div>
              </div>

              {/* Divider */}
              <div className="h-px bg-gradient-to-r from-transparent via-white/8 to-transparent" />

              {/* ── TITLE ── */}
              <GoldInput
                label="Title"
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder="Give your note a name…"
                autoFocus
              />

              {/* ── CONTENT ── */}
              <GoldInput
                label="Content"
                textarea
                rows={type === 'list' ? 7 : 5}
                value={content}
                onChange={e => setContent(e.target.value)}
                placeholder={
                  type === 'list'
                    ? '- First item\n- Second item\n- Third item'
                    : type === 'document'
                      ? 'Begin your document…'
                      : 'Write your thoughts here…'
                }
              />

              {/* ── TAGS ── */}
              <GoldInput
                label="Tags"
                value={tags}
                onChange={e => setTags(e.target.value)}
                placeholder="birthday, personal, ideas…"
                hint="Separate tags with commas"
                icon={<span className="text-xs">🏷</span>}
              />

              {/* Tag preview */}
              <AnimatePresence>
                {tags.trim() && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="flex flex-wrap gap-1.5"
                  >
                    {tags.split(',').map(t => t.trim()).filter(Boolean).map(tag => (
                      <span
                        key={tag}
                        className="px-2.5 py-1 rounded-full text-[10px] font-['Lato']
                                   border font-light"
                        style={{
                          borderColor: `${color}35`,
                          color:       `${color}cc`,
                          background:  `${color}10`,
                        }}
                      >
                        #{tag}
                      </span>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Footer actions */}
            <div className="shrink-0 px-6 pb-6 pt-4 border-t border-white/5
                            flex gap-3 bg-green-950/50">
              <GoldButton variant="ghost" size="sm" onClick={onClose} className="flex-1">
                Cancel
              </GoldButton>
              <GoldButton
                size="sm"
                onClick={handleSave}
                loading={saving}
                disabled={!title.trim()}
                className="flex-1"
              >
                {note ? 'Update' : 'Save Note'}
              </GoldButton>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default NoteModal;