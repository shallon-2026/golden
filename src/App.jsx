import React, { useRef, useEffect } from 'react';
import {
  Routes, Route, useLocation, useNavigate,
} from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';

import { AppProvider, useApp, STEP_ROUTES, ROUTE_STEPS } from './context/AppContext';

// Layout
import ParticleCanvas  from './components/layout/ParticleCanvas';
import SparklerCanvas  from './components/layout/SparklerCanvas';
import AudioWidget     from './components/layout/AudioWidget';
import StepIndicator   from './components/ui/StepIndicator';
import StepGuard       from './components/guards/StepGuard';
import Footer         from './components/layout/Footer';

// Pages
import WelcomePage     from './pages/WelcomePage';
import OnboardingPage  from './pages/OnboardingPage';
import GalleryPage     from './pages/GalleryPage';
import SocialPage      from './pages/SocialPage';
import CountdownPage   from './pages/CountdownPage';
import CelebrationStepPage from './pages/CelebrationStepPage';
import GalleryStepPage from './pages/GalleryStepPage';
import QuotesWishesPage from './pages/QuotesWishesPage';
import YouTubeStepPage from './pages/YouTubeStepPage';
import FarewellStepPage from './pages/FarewellStepPage';

// ── Inner App (has access to context + router hooks) ──────────
const AppInner = () => {
  const location     = useLocation();
  const navigate     = useNavigate();
  const sparklerRef  = useRef(null);

  const { currentStep, username, goToStep } = useApp();

  // ── On first mount: restore route from saved step ─────────
  useEffect(() => {
    const savedStep  = currentStep || 1;
    const savedRoute = STEP_ROUTES[savedStep] || '/';
    const curRoute   = location.pathname;

    // If the URL doesn't match saved step, correct it
    if (curRoute !== savedRoute) {
      // Allow going to a previous step (back navigation)
      const urlStep = ROUTE_STEPS[curRoute];
      if (urlStep && urlStep <= savedStep) {
        // Fine — user navigated back
        return;
      }
      // Otherwise redirect to saved step
      navigate(savedRoute, { replace: true });
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Only on mount

  const showIndicator = ['/onboarding', '/gallery', '/social'].includes(location.pathname);
  const showAudio     = location.pathname !== '/';
  const stepNum       = ROUTE_STEPS[location.pathname] || 1;

  return (
    <div className="flex flex-col w-full min-h-screen">
      {/* ── Fixed background layers ── */}
      <ParticleCanvas />
      <SparklerCanvas ref={sparklerRef} />
      <AudioWidget visible={showAudio} />

      {/* ── Main content area ── */}
      <div className="flex-1 w-full">
        {/* ── Progress indicator (steps 2-4) ── */}
        {showIndicator && (
          <StepIndicator currentStep={stepNum} totalSteps={4} />
        )}

        {/* ── Animated route transitions ── */}
        <AnimatePresence mode="wait">
          <Routes location={location} key={location.pathname}>

          {/* Step 1 — Welcome & Username */}
          <Route
            path="/"
            element={
              <StepGuard stepNumber={1}>
                <WelcomePage sparkler={sparklerRef.current} />
              </StepGuard>
            }
          />

          {/* Step 2 — Onboarding Questions */}
          <Route
            path="/onboarding"
            element={
              <StepGuard stepNumber={2}>
                <OnboardingPage sparkler={sparklerRef.current} />
              </StepGuard>
            }
          />

          {/* Step 3 — Image Gallery */}
          <Route
            path="/gallery"
            element={
              <StepGuard stepNumber={3}>
                <GalleryPage sparkler={sparklerRef.current} />
              </StepGuard>
            }
          />

          {/* Step 4 — Social Question */}
          <Route
            path="/social"
            element={
              <StepGuard stepNumber={4}>
                <SocialPage sparkler={sparklerRef.current} />
              </StepGuard>
            }
          />

          {/* Step 5 — Countdown */}
          <Route
            path="/countdown"
            element={
              <StepGuard stepNumber={5}>
                <CountdownPage sparkler={sparklerRef.current} />
              </StepGuard>
            }
          />

          {/* Step 6 — Celebration */}
          <Route
            path="/celebrate"
            element={
              <StepGuard stepNumber={6}>
                <CelebrationStepPage sparkler={sparklerRef.current} />
              </StepGuard>
            }
          />

          {/* Step 6 sub-pages (dedicated pages) */}
          <Route
            path="/celebrate/gallery"
            element={
              <StepGuard stepNumber={6}>
                <GalleryStepPage sparkler={sparklerRef.current} />
              </StepGuard>
            }
          />
          <Route
            path="/celebrate/quotes-wishes"
            element={
              <StepGuard stepNumber={6}>
                <QuotesWishesPage sparkler={sparklerRef.current} />
              </StepGuard>
            }
          />
          <Route
            path="/celebrate/youtube"
            element={
              <StepGuard stepNumber={6}>
                <YouTubeStepPage sparkler={sparklerRef.current} />
              </StepGuard>
            }
          />
          <Route
            path="/celebrate/farewell"
            element={
              <StepGuard stepNumber={6}>
                <FarewellStepPage sparkler={sparklerRef.current} />
              </StepGuard>
            }
          />

          {/* Catch-all → restore saved step */}
          <Route
            path="*"
            element={<RedirectToSaved />}
          />

        </Routes>
        </AnimatePresence>
      </div>

      {/* ── Global Footer ── */}
      <Footer />
    </div>
  );
};

// Redirect unknown routes to saved step
const RedirectToSaved = () => {
  const { currentStep } = useApp();
  const navigate = useNavigate();
  useEffect(() => {
    navigate(STEP_ROUTES[currentStep] || '/', { replace: true });
  }, [currentStep, navigate]);
  return null;
};

// ── Root with providers ───────────────────────────────────────
const App = () => (
  <AppProvider>
    <AppInner />
  </AppProvider>
);

export default App;