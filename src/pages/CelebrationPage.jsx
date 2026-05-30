// CelebrationPage.jsx
import React, { useEffect } from 'react';

import Step6_Celebration from '../components/steps/Step6_Celebration';
import Step7_Gallery     from '../components/steps/Step7_Gallery';
import Step8_Quotes      from '../components/steps/Step8_Quotes';
import Step9_Wishes      from '../components/steps/Step9_Wishes';
import Step10_Planner    from '../components/steps/Step10_Planner';
import Step11_Farewell   from '../components/steps/Step11_Farewell';
import Step12_YouTube    from '../components/steps/Step12_YouTube';

const scrollTo = (id) => {
  if (!id) return;
  setTimeout(() => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, 300);
};

const SectionDivider = ({ label, icon }) => (
  <div className="relative flex items-center justify-center py-10 px-4 overflow-hidden">
    {/* Background glow */}
    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
      <div className="w-64 h-px bg-gradient-to-r from-transparent via-yellow-400/40 to-transparent" />
    </div>

    {/* Left line */}
    <div className="flex-1 h-px bg-gradient-to-r from-transparent via-green-400/30 to-yellow-400/60 max-w-xs" />

    {/* Center badge */}
    <div className="relative mx-4 flex items-center gap-2.5 px-5 py-2.5 rounded-full
                    border border-yellow-400/30 bg-gradient-to-r from-green-950/80 via-emerald-900/80 to-green-950/80
                    shadow-[0_0_20px_rgba(212,175,55,0.15)] backdrop-blur-sm select-none">
      {/* Inner shimmer */}
      <div className="absolute inset-0 rounded-full bg-gradient-to-r from-yellow-400/5 via-yellow-400/10 to-yellow-400/5" />
      <span className="text-base relative z-10">{icon}</span>
      <span className="relative z-10 text-[11px] uppercase tracking-[0.25em] font-semibold
                       bg-gradient-to-r from-yellow-300 via-yellow-200 to-yellow-400
                       bg-clip-text text-transparent whitespace-nowrap">
        {label}
      </span>
    </div>

    {/* Right line */}
    <div className="flex-1 h-px bg-gradient-to-l from-transparent via-green-400/30 to-yellow-400/60 max-w-xs" />
  </div>
);

const CelebrationPage = ({ sparkler, scrollTo: scrollToId }) => {
  useEffect(() => {
    if (scrollToId) scrollTo(scrollToId);
  }, [scrollToId]);

  return (
    <div className="relative w-full min-h-screen bg-gradient-to-b from-green-950 via-emerald-950 to-green-950">
      {/* Ambient background pattern */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-yellow-400/3 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-green-400/5 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 w-full h-px
                        bg-gradient-to-r from-transparent via-yellow-400/8 to-transparent" />
      </div>

      <div className="relative z-10">
        <section id="sec-celebration">
          <Step6_Celebration onNext={() => scrollTo('sec-gallery')} sparkler={sparkler} />
        </section>

        <SectionDivider label="Your Living Memories" icon="🖼️" />

        <section id="sec-gallery">
          <Step7_Gallery onNext={() => scrollTo('sec-quotes')} sparkler={sparkler} />
        </section>

        <SectionDivider label="Words For Your Soul" icon="✨" />

        <section id="sec-quotes">
          <Step8_Quotes onNext={() => scrollTo('sec-wishes')} sparkler={sparkler} />
        </section>

        <SectionDivider label="Your Birthday Wish" icon="💌" />

        <section id="sec-wishes">
          <Step9_Wishes onNext={() => scrollTo('sec-planner')} sparkler={sparkler} />
        </section>

        <SectionDivider label="Your Golden Workspace" icon="📋" />

        <section id="sec-planner">
          <Step10_Planner onNext={() => scrollTo('sec-farewell')} sparkler={sparkler} />
        </section>

        <SectionDivider label="Until We Meet Again" icon="👑" />

        <section id="sec-farewell">
          <Step11_Farewell onNext={() => scrollTo('sec-youtube')} sparkler={sparkler} />
        </section>

        <SectionDivider label="Your Golden Cinema" icon="🎬" />

        <section id="sec-youtube">
          <Step12_YouTube sparkler={sparkler} />
        </section>
      </div>
    </div>
  );
};

export default CelebrationPage;