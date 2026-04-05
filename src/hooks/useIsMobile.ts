import { useState, useEffect } from 'react';

export function useIsMobile(): boolean {
  const [mobile, setMobile] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.innerWidth < 900 || 'ontouchstart' in window;
  });

  useEffect(() => {
    const check = () => setMobile(window.innerWidth < 900 || 'ontouchstart' in window);
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  return mobile;
}

/** Scale factor to fit the 1200x700 game canvas inside the current viewport */
export function useGameScale(): number {
  const [scale, setScale] = useState(() => {
    if (typeof window === 'undefined') return 1;
    return Math.min(window.innerWidth / 1200, window.innerHeight / 700);
  });

  useEffect(() => {
    const update = () => setScale(Math.min(window.innerWidth / 1200, window.innerHeight / 700));
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  return scale;
}
