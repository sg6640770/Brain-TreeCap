import { useEffect, useState } from 'react';

/**
 * Unlike useInView (which latches to true once seen), this toggles:
 * true while the element is on screen, false when it scrolls away.
 * Used to pause continuous animations when nobody can see them.
 */
export default function useOnScreen(ref, threshold = 0.05) {
  // Without IntersectionObserver support, treat the element as always visible.
  const [onScreen, setOnScreen] = useState(() => typeof IntersectionObserver === 'undefined');

  useEffect(() => {
    const element = ref.current;
    if (!element) return undefined;
    if (typeof IntersectionObserver === 'undefined') return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => setOnScreen(entry.isIntersecting),
      { threshold },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref, threshold]);

  return onScreen;
}
