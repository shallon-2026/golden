import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence, Reorder } from 'framer-motion';
import { useApp } from '../../context/AppContext';
import { useAudio } from '../../hooks/useAudio';
import { api } from '../../api/client';
import GoldButton from '../ui/GoldButton';
import toast from 'react-hot-toast';

const CATEGORIES = ['celebration', 'joy', 'memories', 'dreams', 'family', 'uncategorized'];

const CATEGORY_COLORS = {
  celebration:  { bg: 'bg-amber-500/10',   border: 'border-amber-500/40',  text: 'text-amber-400',  icon: '🎉' },
  joy:          { bg: 'bg-yellow-500/10',   border: 'border-yellow-500/40', text: 'text-yellow-400', icon: '✨' },
  memories:     { bg: 'bg-rose-500/10',     border: 'border-rose-500/40',   text: 'text-rose-400',   icon: '📸' },
  dreams:       { bg: 'bg-purple-500/10',   border: 'border-purple-500/40', text: 'text-purple-400', icon: '🌙' },
  family:       { bg: 'bg-emerald-500/10',  border: 'border-emerald-500/40',text: 'text-emerald-400',icon: '💛' },
  uncategorized:{ bg: 'bg-neutral-500/10',  border: 'border-neutral-500/40',text: 'text-neutral-400',icon: '📁' },
};

const ImageCard = ({ image, index, onCategoryChange, isDragging }) => {
  const [showTooltip, setShowTooltip] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);

  const catStyle = CATEGORY_COLORS[image.category] || CATEGORY_COLORS.uncategorized;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.8, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.8 }}
      transition={{
        layout: { type: 'spring', stiffness: 300, damping: 30 },
        default: { delay: index * 0.08 }
      }}
      className={`
        relative rounded-2xl overflow-hidden cursor-grab active:cursor-grabbing
        border transition-all duration-300
        ${catStyle.border} ${catStyle.bg}
        ${isDragging ? 'shadow-gold-lg scale-105 z-20' : 'hover:scale-[1.02] hover:shadow-gold'}
      `}
      onMouseEnter={() => setShowTooltip(true)}
      onMouseLeave={() => setShowTooltip(false)}
      onTouchStart={() => setShowTooltip(true)}
      onTouchEnd={() => setTimeout(() => setShowTooltip(false), 2000)}
    >
      {/* Image */}
      <div className="aspect-square relative overflow-hidden">
        {!imageLoaded && (
          <div className="absolute inset-0 bg-charcoal-50 animate-pulse flex items-center
                          justify-center text-gold-400/30 text-2xl">
            <i className="fa-solid fa-image" />
          </div>
        )}
        <img
          src={image.url}
          alt={image.category}
          className={`w-full h-full object-cover transition-all duration-700
                      ${imageLoaded ? 'opacity-100' : 'opacity-0'}`}
          onLoad={() => setImageLoaded(true)}
          draggable={false}
        />

        {/* Hover Quote Overlay */}
        <AnimatePresence>
          {showTooltip && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 5 }}
              className="absolute inset-0 bg-charcoal/90 backdrop-blur-sm
                         flex items-center justify-center p-4"
            >
              <div className="text-center space-y-3">
                <div className="w-8 h-px bg-gold-400/60 mx-auto" />
                <p className="font-handwritten text-lg text-gold-200 leading-snug">
                  "{image.quote}"
                </p>
                <div className="w-8 h-px bg-gold-400/60 mx-auto" />
                <span className={`text-[10px] uppercase tracking-widest ${catStyle.text} font-luxury`}>
                  {catStyle.icon} {image.category}
                </span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Category selector */}
      <div className="p-3">
        <select
          value={image.category}
          onChange={(e) => onCategoryChange(image.id, e.target.value)}
          onClick={(e) => e.stopPropagation()}
          className={`
            w-full text-[10px] font-semibold uppercase tracking-wider
            bg-transparent border border-current/20 rounded-lg px-2 py-1.5
            focus:outline-none cursor-pointer transition-all
            ${catStyle.text}
          `}
          style={{ fontFamily: "'Cinzel', serif" }}
        >
          {CATEGORIES.map(cat => (
            <option key={cat} value={cat} className="bg-charcoal text-white">
              {CATEGORY_COLORS[cat].icon} {cat.charAt(0).toUpperCase() + cat.slice(1)}
            </option>
          ))}
        </select>
      </div>

      {/* Drag handle indicator */}
      <div className="absolute top-2 right-2 bg-charcoal/60 backdrop-blur-sm
                      rounded-lg p-1.5 pointer-events-none">
        <i className="fa-solid fa-grip-dots-vertical text-gold-400/60 text-xs" />
      </div>
    </motion.div>
  );
};

const Step3_ImageGallery = ({ onNext, sparkler }) => {
  const { sessionId, setImageArrangement } = useApp();
  const { playSound } = useAudio();

  const [images,   setImages]   = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [saving,   setSaving]   = useState(false);
  const [filter,   setFilter]   = useState('all');
  const [view,     setView]     = useState('grid');  // 'grid' | 'list'

  useEffect(() => {
    const fetchImages = async () => {
      try {
        const res = await api.getImages();
        setImages(res.images);
      } catch {
        // Fallback images
        setImages([
          { id: '1', url: 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=400&q=80', category: 'celebration', quote: 'Every candle lit is a year worth celebrating.' },
          { id: '2', url: 'https://images.unsplash.com/photo-1464349095431-e9a21285b5f3?w=400&q=80', category: 'joy',         quote: 'Joy is not in things; it is in us.' },
          { id: '3', url: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&q=80', category: 'memories',    quote: 'Some moments are too beautiful to be forgotten.' },
          { id: '4', url: 'https://images.unsplash.com/photo-1504196606672-aef5c9cefc92?w=400&q=80', category: 'dreams',   quote: 'Dreams don\'t expire; only the dreamer does.' },
          { id: '5', url: 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?w=400&q=80', category: 'family',     quote: 'Where family is, the heart is always home.' },
          { id: '6', url: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=400&q=80', category: 'celebration', quote: 'Life is the party — you are the guest of honour.' },
        ]);
      } finally {
        setLoading(false);
      }
    };
    fetchImages();
  }, []);

  const handleCategoryChange = useCallback((id, newCat) => {
    playSound('click');
    setImages(prev => prev.map(img =>
      img.id === id ? { ...img, category: newCat } : img
    ));
  }, [playSound]);

  const handleSave = async () => {
    setSaving(true);
    playSound('success');

    const arrangement = images.map((img, i) => ({
      imageId:  img.id,
      category: img.category,
      position: i,
      url:      img.url,
    }));

    setImageArrangement(arrangement);

    try {
      await api.saveArrangement(arrangement);
    } catch {
      // Continue anyway
    }

    const cx = window.innerWidth  / 2;
    const cy = window.innerHeight / 2;
    sparkler?.spawnExplosion(cx, cy, 70, 1.4);

    setTimeout(() => {
      setSaving(false);
      onNext();
    }, 600);
  };

  const filteredImages = filter === 'all'
    ? images
    : images.filter(img => img.category === filter);

  const categoryCounts = CATEGORIES.reduce((acc, cat) => {
    acc[cat] = images.filter(i => i.category === cat).length;
    return acc;
  }, {});

  if (loading) {
    return (
      <div className="step-page items-center justify-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1.5, ease: 'linear' }}
          className="w-10 h-10 border-2 border-gold-400/30 border-t-gold-400 rounded-full"
        />
      </div>
    );
  }

  return (
    <div className="step-page items-start">
      <div className="w-full max-w-4xl mx-auto px-4 py-20 sm:py-10">

        {/* ── Header ── */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8 space-y-2"
        >
          <span className="text-[10px] uppercase tracking-[0.3em] text-gold-400/70
                           font-semibold font-luxury">
            Memory Organiser
          </span>
          <h2 className="font-luxury text-2xl sm:text-3xl font-bold text-gold-gradient">
            Arrange Your Gallery
          </h2>
          <p className="text-xs text-neutral-500 font-light max-w-sm mx-auto">
            Drag, reorder and categorise these golden memories. Hover any image to reveal its story.
          </p>
        </motion.div>

        {/* ── Category Filter + View Toggle ── */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="flex flex-wrap items-center gap-2 mb-6"
        >
          <button
            onClick={() => setFilter('all')}
            className={`px-3 py-1.5 rounded-full text-[10px] font-semibold uppercase tracking-wider
                        font-luxury transition-all duration-200
                        ${filter === 'all'
                          ? 'bg-gold-400 text-charcoal'
                          : 'bg-charcoal-50 text-gold-400/60 border border-gold-400/15 hover:border-gold-400/40'
                        }`}
          >
            All ({images.length})
          </button>

          {CATEGORIES.filter(c => categoryCounts[c] > 0).map(cat => {
            const style = CATEGORY_COLORS[cat];
            return (
              <button
                key={cat}
                onClick={() => setFilter(cat)}
                className={`px-3 py-1.5 rounded-full text-[10px] font-semibold uppercase tracking-wider
                            font-luxury transition-all duration-200
                            ${filter === cat
                              ? `${style.bg} ${style.text} border ${style.border}`
                              : 'bg-charcoal-50 text-neutral-500 border border-neutral-800 hover:border-gold-400/20'
                            }`}
              >
                {style.icon} {cat} ({categoryCounts[cat]})
              </button>
            );
          })}

          <div className="ml-auto flex gap-1.5">
            {['grid', 'list'].map(v => (
              <button
                key={v}
                onClick={() => setView(v)}
                className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all
                            ${view === v
                              ? 'bg-gold-400/20 text-gold-400 border border-gold-400/40'
                              : 'text-neutral-600 hover:text-gold-400/60'
                            }`}
              >
                <i className={`fa-solid fa-${v === 'grid' ? 'grip' : 'list'} text-xs`} />
              </button>
            ))}
          </div>
        </motion.div>

        {/* ── Image Grid (Reorderable) ── */}
        <Reorder.Group
          axis="y"
          values={images}
          onReorder={setImages}
          className={
            view === 'grid'
              ? 'grid grid-cols-2 sm:grid-cols-3 gap-4'
              : 'space-y-3'
          }
          as="div"
        >
          <AnimatePresence>
            {filteredImages.map((image, i) => (
              <Reorder.Item
                key={image.id}
                value={image}
                className={view === 'list' ? 'w-full' : ''}
              >
                {view === 'grid' ? (
                  <ImageCard
                    image={image}
                    index={i}
                    onCategoryChange={handleCategoryChange}
                    isDragging={false}
                  />
                ) : (
                  /* List View */
                  <motion.div
                    layout
                    className={`
                      flex items-center gap-4 p-4 rounded-2xl border cursor-grab
                      active:cursor-grabbing transition-all duration-300
                      ${CATEGORY_COLORS[image.category]?.border || 'border-gold-400/15'}
                      ${CATEGORY_COLORS[image.category]?.bg || 'bg-charcoal-50/40'}
                      hover:shadow-gold-sm
                    `}
                  >
                    <div className="w-16 h-16 rounded-xl overflow-hidden shrink-0">
                      <img src={image.url} alt="" className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-neutral-300 font-light truncate">
                        "{image.quote}"
                      </p>
                    </div>
                    <select
                      value={image.category}
                      onChange={(e) => handleCategoryChange(image.id, e.target.value)}
                      className={`
                        text-[10px] font-semibold uppercase tracking-wider
                        bg-transparent border border-current/20 rounded-lg px-2 py-1
                        focus:outline-none cursor-pointer shrink-0
                        ${CATEGORY_COLORS[image.category]?.text || 'text-gold-400'}
                      `}
                    >
                      {CATEGORIES.map(cat => (
                        <option key={cat} value={cat} className="bg-charcoal text-white">
                          {cat}
                        </option>
                      ))}
                    </select>
                    <i className="fa-solid fa-grip-vertical text-gold-400/30 shrink-0" />
                  </motion.div>
                )}
              </Reorder.Item>
            ))}
          </AnimatePresence>
        </Reorder.Group>

        {/* ── Mobile Drag Hint ── */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="text-center text-[10px] text-gold-400/30 mt-4 sm:hidden"
        >
          ↕ Hold & drag images to reorder them
        </motion.p>

        {/* ── Save & Continue ── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="flex flex-col sm:flex-row items-center justify-between
                     gap-4 mt-8 pt-6 border-t border-gold-400/10"
        >
          <div className="text-[11px] text-neutral-500 flex items-center gap-2">
            <i className="fa-solid fa-circle-info text-gold-400/40" />
            Hover images to see their hidden quotes
          </div>
          <GoldButton
            onClick={handleSave}
            loading={saving}
            size="lg"
          >
            Save My Gallery
            <i className="fa-solid fa-arrow-right ml-2" />
          </GoldButton>
        </motion.div>
      </div>
    </div>
  );
};

export default Step3_ImageGallery;