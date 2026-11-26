import { useEffect, useRef, useState } from 'react';
import { BarChart3, Layers, RefreshCw, Wallet } from 'lucide-react';

/*
  "Your portfolio" guided tour. Four steps loop while the section is on screen; the step that is
  active tells PortfolioShowcase which part of the phone to spotlight (see "Portfolio tour" in
  explainers.css). Click a step to jump to it; hovering pauses.
*/

export const TOUR_FOCUS = ['balance', 'chart', 'layers', 'rebalance'];
const STEP_MS = 4600;

const steps = [
  { icon: Wallet, title: 'See your total value', text: 'One balance, with what you have gained so far.' },
  { icon: BarChart3, title: 'Watch it grow', text: 'The chart updates live. Switch between 3M and all-time.' },
  { icon: Layers, title: 'Four layers, one plan', text: 'Defensive, Core, Smart Beta and Conviction each do a different job.' },
  { icon: RefreshCw, title: 'We rebalance quarterly', text: 'Layers drift apart as markets move. Every quarter we bring them back.' },
];

export default function PortfolioTour({ onChange }) {
  const ref = useRef(null);
  const [step, setStep] = useState(0);
  const [onScreen, setOnScreen] = useState(false);
  const [hover, setHover] = useState(false);
  const [reduced] = useState(() => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const live = onScreen && !reduced;

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const io = new IntersectionObserver(([e]) => setOnScreen(e.isIntersecting), { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!live || hover) return undefined;
    const id = setTimeout(() => setStep((s) => (s + 1) % steps.length), STEP_MS);
    return () => clearTimeout(id);
  }, [live, hover, step]);

  useEffect(() => { onChange({ step, live }); }, [step, live, onChange]);

  return (
    <ol ref={ref} className="pf-tour mt-7 space-y-2" onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}>
      {steps.map(({ icon: Icon, title, text }, i) => (
        <li key={title}>
          <button
            type="button"
            className="pf-step"
            data-on={live && step === i}
            aria-current={step === i}
            onClick={() => setStep(i)}
          >
            <span className="pf-step-icon"><Icon size={18} strokeWidth={1.9} aria-hidden="true" /></span>
            <span className="min-w-0 text-left">
              <span className="block text-[15px] font-semibold leading-5 text-navy">{title}</span>
              <span className="pf-step-text block text-[14px] leading-[21px] text-[#475775]">{text}</span>
            </span>
            <span className="pf-step-bar" style={{ animationDuration: `${STEP_MS}ms`, animationPlayState: hover ? 'paused' : 'running' }} />
          </button>
        </li>
      ))}
    </ol>
  );
}
