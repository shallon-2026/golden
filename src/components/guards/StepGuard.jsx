import React, { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useApp, ROUTE_STEPS, STEP_ROUTES } from '../../context/AppContext';

/**
 * StepGuard — Wraps each page.
 * - If user tries to access a step they haven't reached → redirect to current step
 * - If user is ahead of the page they landed on → allow (they can go back)
 * - On refresh → stay on current saved step
 */
const StepGuard = ({ children, stepNumber }) => {
  const { currentStep, canAccessStep, username } = useApp();
  const navigate  = useNavigate();
  const location  = useLocation();

  useEffect(() => {
    const pageStep = stepNumber || ROUTE_STEPS[location.pathname] || 1;

    // Step 1 is always accessible
    if (pageStep === 1) return;

    // If no username yet, send back to start
    if (!username && pageStep > 1) {
      navigate('/', { replace: true });
      return;
    }

    // If trying to skip ahead
    if (!canAccessStep(pageStep)) {
      const correctRoute = STEP_ROUTES[currentStep] || '/';
      navigate(correctRoute, { replace: true });
    }
  }, [canAccessStep, currentStep, location.pathname, navigate, stepNumber, username]);

  // Render children if accessible
  return (
    <div className="w-full min-h-screen">
      {children}
    </div>
  );
};

export default StepGuard;