import React, {
  createContext, useContext, useCallback,
  useEffect, useRef,
} from 'react';
import { useNavigate } from 'react-router-dom';
import { usePersist, store } from '../hooks/usePersist';
import { api } from '../api/client';

// ── Route map: step number → URL path ────────────────────────
export const STEP_ROUTES = {
  1:  '/',
  2:  '/onboarding',
  3:  '/gallery',
  4:  '/social',
  5:  '/countdown',
  6:  '/celebrate',
};

export const ROUTE_STEPS = Object.fromEntries(
  Object.entries(STEP_ROUTES).map(([k, v]) => [v, Number(k)])
);

const AppContext = createContext(null);

export const AppProvider = ({ children }) => {
  const navigate = useNavigate();

  // ── All persisted state ───────────────────────────────────
  const [currentStep,       setCurrentStep]       = usePersist('step',             1);
  const [sessionId,         setSessionId]         = usePersist('session_id',       '');
  const [sessionToken,      setSessionToken]      = usePersist('token',            '');
  const [username,          setUsername]          = usePersist('username',         '');
  const [answers,           setAnswers]           = usePersist('answers',          {});
  const [socialAnswer,      setSocialAnswer]      = usePersist('social_answer',    '');
  const [imageArrangement,  setImageArrangement]  = usePersist('image_arrangement',[]);
  const [completedSteps,    setCompletedSteps]    = usePersist('completed_steps',  []);
  const [isLoading,         setIsLoading]         = usePersist('loading',          false);

  // Non-persisted
  const sessionIdRef = useRef(sessionId);
  useEffect(() => { sessionIdRef.current = sessionId; }, [sessionId]);

  // ── Restore axios headers on mount ────────────────────────
  useEffect(() => {
    if (sessionToken) {
      localStorage.setItem('gs_token',      sessionToken);
    }
    if (sessionId) {
      localStorage.setItem('gs_session_id', sessionId);
    }
  }, [sessionToken, sessionId]);

  // ── Create session ────────────────────────────────────────
  const createSession = useCallback(async (uname) => {
    setIsLoading(true);
    try {
      const trimmed = (uname || '').trim();
      if (trimmed.length < 2) throw new Error('Name must be at least 2 characters');

      const res = await api.createSession(trimmed);

      // Persist everything
      setSessionToken(res.token);
      setSessionId(res.sessionId);
      setUsername(res.username);

      // Also write raw for axios interceptor
      localStorage.setItem('gs_token',      res.token);
      localStorage.setItem('gs_session_id', res.sessionId);
      localStorage.setItem('gs_username',   res.username);

      sessionIdRef.current = res.sessionId;
      return res;
    } finally {
      setIsLoading(false);
    }
  }, [setIsLoading, setSessionId, setSessionToken, setUsername]);

  // ── Advance to next step + navigate ──────────────────────
  const advanceStep = useCallback((nextStep) => {
    if (typeof nextStep !== 'number' || nextStep < 1) return;

    // Mark previous step complete
    setCompletedSteps(prev => {
      const updated = Array.isArray(prev) ? [...prev] : [];
      if (!updated.includes(nextStep - 1)) updated.push(nextStep - 1);
      return updated;
    });

    setCurrentStep(nextStep);

    // Navigate to the correct route
    const route = STEP_ROUTES[nextStep] || '/';
    navigate(route, { replace: false });

    // Report to backend (fire-and-forget)
    const sid = sessionIdRef.current;
    if (sid) {
      api.updateStep(nextStep, nextStep - 1).catch(() => {});
    }
  }, [navigate, setCompletedSteps, setCurrentStep]);

  // ── Navigate to step directly (for guards/restore) ───────
  const goToStep = useCallback((step) => {
    const route = STEP_ROUTES[step] || '/';
    setCurrentStep(step);
    navigate(route, { replace: true });
  }, [navigate, setCurrentStep]);

  // ── Save answers ──────────────────────────────────────────
  const saveAnswers = useCallback(async (newAnswers) => {
    setAnswers(newAnswers);
    const sid = sessionIdRef.current;
    if (sid) api.saveAnswers(newAnswers).catch(() => {});
  }, [setAnswers]);

  // ── Save social answer ────────────────────────────────────
  const saveSocialAnswerFn = useCallback(async (answer) => {
    setSocialAnswer(answer);
    const sid = sessionIdRef.current;
    if (sid) api.saveSocial(answer).catch(() => {});
  }, [setSocialAnswer]);

  // ── Check if a step is accessible ────────────────────────
  const canAccessStep = useCallback((step) => {
    if (step === 1) return true;
    // Can access if previous step is completed or we're past it
    return currentStep >= step || completedSteps.includes(step - 1);
  }, [currentStep, completedSteps]);

  // ── Full reset ────────────────────────────────────────────
  const resetSession = useCallback(() => {
    store.clearAll();
    setCurrentStep(1);
    setSessionId('');
    setSessionToken('');
    setUsername('');
    setAnswers({});
    setSocialAnswer('');
    setImageArrangement([]);
    setCompletedSteps([]);
    navigate('/', { replace: true });
  }, [navigate, setCurrentStep, setSessionId, setSessionToken,
      setUsername, setAnswers, setSocialAnswer,
      setImageArrangement, setCompletedSteps]);

  const value = {
    // State
    currentStep,
    sessionId,
    sessionToken,
    username,
    answers,
    socialAnswer,
    imageArrangement,
    completedSteps,
    isLoading,

    // Setters
    setCurrentStep,
    setUsername,
    setAnswers,
    setImageArrangement,
    setIsLoading,

    // Actions
    createSession,
    advanceStep,
    goToStep,
    saveAnswers,
    saveSocialAnswerFn,
    canAccessStep,
    resetSession,
  };

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be inside <AppProvider>');
  return ctx;
};