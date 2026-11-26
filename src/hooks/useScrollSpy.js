import { useEffect, useState } from 'react';

// Returns the id of the last section whose top edge has passed the reading line.
// Pass a module-level (stable) array of ids; an empty array disables the spy.
export default function useScrollSpy(ids, readingLine = 0.3) {
  const [active, setActive] = useState(null);

  useEffect(() => {
    let frame = 0;

    const update = () => {
      frame = 0;
      if (!ids.length) {
        setActive(null);
        return;
      }
      const line = window.innerHeight * readingLine + 80;
      let current = null;
      ids.forEach((id) => {
        const element = document.getElementById(id);
        if (element && element.getBoundingClientRect().top <= line) current = id;
      });
      setActive(current);
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    schedule();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [ids, readingLine]);

  return active;
}
