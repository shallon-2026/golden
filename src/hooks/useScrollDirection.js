import { useState, useEffect, useRef } from 'react';

/**
 * Hook to detect scroll direction (up or down)
 * Returns true when scrolling up, false when scrolling down
 */
export const useScrollDirection = () => {
  const [isScrollingUp, setIsScrollingUp] = useState(true);
  const lastScrollY = useRef(0);
  const scrollThreshold = 10; // pixels to scroll before triggering

  useEffect(() => {
    let ticking = false;

    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const currentScrollY = window.scrollY;
          const diff = lastScrollY.current - currentScrollY;

          // Only update if scrolled more than threshold
          if (Math.abs(diff) > scrollThreshold) {
            setIsScrollingUp(diff > 0);
            lastScrollY.current = currentScrollY;
          }

          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return isScrollingUp;
};
