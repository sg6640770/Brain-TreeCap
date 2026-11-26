import { useEffect, useRef, useState } from 'react';
import WrongStoryScene from './WrongStoryScene';
import useOnScreen from '../../hooks/useOnScreen';

const whatGoesWrong = [
  'The pick rests on a tip or one small piece of information',
  'Nothing tells you when to buy - or to sell.',
  'You accumulate stocks instead of a methodical portfolio.',
  'Returns end up below what you expected.',
];

function usePageVisible() {
  const [visible, setVisible] = useState(() => typeof document === 'undefined' || document.visibilityState === 'visible');
  useEffect(() => {
    const onChange = () => setVisible(document.visibilityState === 'visible');
    document.addEventListener('visibilitychange', onChange);
    return () => document.removeEventListener('visibilitychange', onChange);
  }, []);
  return visible;
}

export default function WhatGoesWrongSection() {
  const panelRef = useRef(null);
  const onScreen = useOnScreen(panelRef, 0.3);
  const pageVisible = usePageVisible();
  const [reduced] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  const [active, setActive] = useState(0);
  const [hovered, setHovered] = useState(false);

  // The story plays only while the panel is on screen and the tab is visible.
  const sceneRunning = onScreen && pageVisible;
  // Hovering pauses the auto-advance (never the scene itself), so a stage can always finish.
  const advancing = sceneRunning && !hovered && !reduced;

  return (
    <section data-reveal className="bg-mist px-4 py-[78px] sm:px-6 xl:py-[88px]">
      <div className="mx-auto max-w-[1188px]">
        <header className="text-center">
          <span className="mx-auto flex w-fit max-w-full items-center justify-center whitespace-normal rounded-full bg-gold-tint px-[14px] py-2 text-center text-[13px] font-semibold leading-4 text-gold-text">
            How most Indians invest in Global markets today
          </span>
          <h2 className="brand-serif mx-auto mt-4 max-w-[760px] text-[36px] leading-[1.15] !tracking-normal text-navy md:text-[48px]">
            Most picks start with a tip, not<br className="hidden md:block" /> research.
          </h2>
        </header>
        <div
          ref={panelRef}
          data-reveal
          onPointerEnter={(e) => { if (e.pointerType === 'mouse') setHovered(true); }}
          onPointerLeave={() => setHovered(false)}
          className="what-goes-wrong-panel mx-auto mt-8 w-full max-w-[1172px] rounded-[28px] bg-navy px-5 py-7 text-white sm:px-7 md:p-10 xl:mt-12"
        >
          <h3 className="brand-serif text-[28px] leading-[1.2] !tracking-normal text-white">What goes wrong</h3>
          <div className="mt-5 grid gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-start lg:gap-8">
            <ul className="grid gap-2 text-[16px] leading-6">
              {whatGoesWrong.map((statement, index) => {
                const isActive = active === index;
                return (
                  <li key={statement} style={{ '--reveal-delay': `${index * 90}ms` }} className="what-goes-wrong-item">
                    <button
                      type="button"
                      aria-pressed={isActive}
                      data-active={isActive}
                      onClick={() => setActive(index)}
                      className="wgw-item focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F7CD62]"
                    >
                      <span aria-hidden="true" className="wgw-x inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full">
                        <svg className="x-draw" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
                          <path d="M6 6L18 18" pathLength="1" />
                          <path d="M18 6L6 18" pathLength="1" />
                        </svg>
                      </span>
                      <span>{statement}</span>
                      {isActive && !reduced && (
                        <span
                          aria-hidden="true"
                          className="wgw-progress"
                          style={{ animationPlayState: advancing ? 'running' : 'paused' }}
                          onAnimationEnd={() => setActive((a) => (a + 1) % whatGoesWrong.length)}
                        />
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
            <WrongStoryScene stage={active} running={sceneRunning} />
          </div>
        </div>
      </div>
    </section>
  );
}
