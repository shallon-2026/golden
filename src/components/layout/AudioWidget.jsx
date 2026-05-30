import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const AudioWidget = ({ visible = false }) => {
  const [playing, setPlaying] = useState(true);

  const toggle = () => {
    const iframe = document.getElementById('yt-audio-frame');
    if (!iframe) return;
    const cmd = playing ? 'pauseVideo' : 'playVideo';
    iframe.contentWindow.postMessage(
      JSON.stringify({ event: 'command', func: cmd, args: '' }),
      '*'
    );
    setPlaying(!playing);
  };

  return (
    <>
      {/* Hidden YouTube audio player */}
      <div className="absolute w-px h-px opacity-0 pointer-events-none overflow-hidden">
        <iframe
          id="yt-audio-frame"
          src="https://www.youtube.com/embed/CVG3HNaggFc?autoplay=1&loop=1&playlist=CVG3HNaggFc&enablejsapi=1&start=60"
          title="Golden Soundtrack"
          frameBorder="0"
          allow="autoplay; encrypted-media"
        />
      </div>

      <AnimatePresence>
        {visible && (
          <motion.div
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30, delay: 0.5 }}
            className="fixed bottom-6 right-6 z-50 flex items-center gap-3
                       bg-charcoal-100/95 border border-gold-400/25 px-3 py-2.5
                       rounded-full shadow-2xl backdrop-blur-xl"
          >
            <button
              onClick={toggle}
              className="w-11 h-11 rounded-full flex items-center justify-center
                         bg-gradient-to-br from-gold-400 to-gold-600 text-charcoal
                         shadow-lg transition-transform hover:scale-110 active:scale-95
                         shrink-0"
              aria-label={playing ? 'Pause music' : 'Play music'}
            >
              <i className={`fa-solid ${playing ? 'fa-music' : 'fa-volume-xmark'} text-sm`} />
            </button>
            <div className="flex flex-col pr-3 min-w-0">
              <span className="text-[10px] text-gold-400 font-semibold font-luxury
                               uppercase tracking-wider truncate">
                {playing ? 'Golden Soundtrack' : 'Music Paused'}
              </span>
              <span className="text-[9px] text-neutral-500">
                {playing ? '♪ Playing...' : 'Click to resume'}
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default AudioWidget;