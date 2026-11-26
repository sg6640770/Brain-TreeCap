import { useEffect, useRef, useState } from 'react';
import { ArrowLeftRight, Cpu, Globe, GraduationCap, Plane, Home, HeartPulse } from 'lucide-react';

/* Illustrative animations. Every number here is made up to explain an idea, not a real price or forecast. */

const reduced = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Runs a timer only while the element is on screen. */
function useCycle(length, ms) {
  const ref = useRef(null);
  const [i, setI] = useState(0);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const io = new IntersectionObserver(([e]) => setOn(e.isIntersecting), { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (!on || reduced()) return undefined;
    const id = setInterval(() => setI((v) => (v + 1) % length), ms);
    return () => clearInterval(id);
  }, [on, length, ms]);
  return [ref, i, on];
}

/* ---------- 1. Build a $ corpus for $ needs ---------- */

const GOALS = [
  { label: 'Child’s education', icon: GraduationCap, target: 120000 },
  { label: 'Travel', icon: Plane, target: 15000 },
  { label: 'Settling abroad', icon: Home, target: 60000 },
  { label: 'Medical treatment', icon: HeartPulse, target: 40000 },
];

function FxVisual() {
  const [ref, i] = useCycle(GOALS.length, 3600);
  const goal = GOALS[i];
  const Icon = goal.icon;
  const [pct, setPct] = useState(0);
  const [rate, setRate] = useState(84.2);

  // Corpus fills toward the goal each time the goal changes.
  useEffect(() => {
    if (reduced()) {
      setPct(72);
      return undefined;
    }
    setPct(0);
    const start = performance.now();
    let raf = 0;
    const step = (now) => {
      const u = Math.min(1, (now - start) / 2800);
      setPct(Math.round(100 * (1 - Math.pow(1 - u, 3))));
      if (u < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [i]);

  useEffect(() => {
    if (reduced()) return undefined;
    const id = setInterval(() => setRate((r) => +(r + (Math.random() - 0.5) * 0.16).toFixed(2)), 900);
    return () => clearInterval(id);
  }, []);

  return (
    <div ref={ref} className="why-vis why-fx" aria-hidden="true">
      <div className="fx-swap">
        <span className="fx-coin fx-inr">₹</span>
        <span className="fx-flow"><i /><i /><i /></span>
        <span className="fx-coin fx-usd">$</span>
        <span className="fx-rate">₹{rate.toFixed(2)} = $1</span>
      </div>
      <div key={i} className="fx-goal">
        <span className="fx-goal-icon"><Icon size={16} strokeWidth={2} /></span>
        <span className="fx-goal-label">{goal.label}</span>
        <span className="fx-goal-amt">${Math.round((goal.target * pct) / 100).toLocaleString('en-US')}</span>
      </div>
      <div className="fx-bar"><span style={{ width: `${pct}%` }} /></div>
      <div className="fx-foot">
        <span>$ corpus</span>
        <span>Goal ${goal.target.toLocaleString('en-US')}</span>
      </div>
    </div>
  );
}

/* ---------- 2. Diversify beyond India: eggs in baskets ---------- */

const BASKETS = ['India', 'US', 'Europe', 'Asia'];
const EGGS = 4;

function BasketsVisual() {
  const [ref, fall, on] = useCycle(BASKETS.length, 4200);
  const [round, setRound] = useState(0);
  useEffect(() => {
    if (on) setRound((r) => r + 1);
  }, [fall, on]);

  return (
    <div ref={ref} className="why-vis why-baskets" aria-hidden="true">
      <div className="bk-row">
        {BASKETS.map((name, b) => {
          const hit = b === fall;
          return (
            <div key={name} className={`bk${hit ? ' is-hit' : ''}`}>
              <div className="bk-eggs">
                {Array.from({ length: EGGS }).map((_, e) => (
                  <span key={`${round}-${e}`} className="bk-egg" style={{ '--d': `${b * 120 + e * 140}ms`, '--k': e }} />
                ))}
              </div>
              <span className="bk-basket" />
              <span className="bk-name">{name}</span>
              {hit && <span key={round} className="bk-loss">−12%</span>}
            </div>
          );
        })}
      </div>
      <div className="bk-compare">
        <div className="bk-line">
          <span>All in one basket</span>
          <span className="bk-meter"><i key={`a${round}`} className="is-bad" /></span>
          <b className="is-down">−12%</b>
        </div>
        <div className="bk-line">
          <span>Spread across four</span>
          <span className="bk-meter"><i key={`b${round}`} className="is-ok" /></span>
          <b className="is-ok-text">−3%</b>
        </div>
      </div>
    </div>
  );
}

/* ---------- 3. Own the technologies of tomorrow ---------- */

const TECH = ['AI', 'Chips', 'Cloud', 'EVs', 'Robots', 'Biotech'];

function TechVisual() {
  const [ref, i, on] = useCycle(TECH.length, 1500);
  const [idx, setIdx] = useState(100);
  useEffect(() => {
    if (!on || reduced()) return undefined;
    const id = setInterval(() => setIdx((v) => +(v + 0.2 + Math.random() * 0.6).toFixed(1)), 800);
    return () => clearInterval(id);
  }, [on]);

  return (
    <div ref={ref} className="why-vis why-tech" aria-hidden="true">
      <div className="tc-orbit">
        <span className="tc-core"><Cpu size={22} strokeWidth={1.75} /></span>
        <span className="tc-ring" />
        <div className="tc-spin">
          {TECH.map((name, n) => (
            <span key={name} className="tc-slot" style={{ '--a': `${(360 / TECH.length) * n}deg` }}>
              <span className={`tc-node${i === n ? ' is-on' : ''}`}>{name}</span>
            </span>
          ))}
        </div>
      </div>
      <div className="tc-side">
        <span className="tc-tag">Innovation index</span>
        <span className="tc-val">{idx.toFixed(1)} <i>▲</i></span>
        <svg viewBox="0 0 120 44" className="tc-chart" preserveAspectRatio="none">
          <defs>
            <linearGradient id="tcfill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#D9A020" stopOpacity="0.35" />
              <stop offset="1" stopColor="#D9A020" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path className="tc-area" d="M0 40 L14 34 L28 36 L44 26 L58 28 L74 16 L90 18 L104 8 L120 4 L120 44 L0 44Z" fill="url(#tcfill)" />
          <path className="tc-line" pathLength="1" d="M0 40 L14 34 L28 36 L44 26 L58 28 L74 16 L90 18 L104 8 L120 4" fill="none" stroke="#D9A020" strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        </svg>
      </div>
    </div>
  );
}

const reasons = [
  { key: 'FX', icon: ArrowLeftRight, title: 'Build a $ corpus for your $ needs', text: 'Child’s education, Travel, Settling abroad, Medical Treatment.', Visual: FxVisual },
  { key: 'TOP', icon: Globe, title: 'Reduce risk by Diversifying beyond India.', text: 'Put eggs in different baskets.', Visual: BasketsVisual },
  { key: 'NEXT', icon: Cpu, title: 'Own the technologies of tomorrow', text: 'Be invested where the next big ideas are built.', Visual: TechVisual },
];

export default function WhyInvestGloballySection() {
  return (
    <section id="why-us" data-reveal className="bg-mist px-4 pb-[78px] pt-[32px] sm:px-6 xl:pb-[88px] xl:pt-[36px]">
      <div className="mx-auto max-w-[1188px]">
        <header className="text-center">
          <span className="brand-pill">Why invest globally</span>
          <h2 className="brand-serif mt-4 text-[36px] leading-[1.15] !tracking-normal text-navy md:text-[48px]">Three reasons people invest globally.</h2>
        </header>
        <div className="mt-10 grid gap-6 md:grid-cols-2 xl:mt-[60px] xl:grid-cols-3">
          {reasons.map((item, index) => (
            <article key={item.key} data-reveal-card style={{ '--reveal-delay': `${index * 80}ms` }} className="flex min-h-[314px] flex-col rounded-[28px] bg-white p-6 shadow-[0_8px_18px_rgba(10,27,61,0.035)] sm:p-7">
              <item.Visual />
              <div className="mt-5 flex items-start gap-3">
                <div aria-label={item.key} className="icon-badge inline-flex h-11 w-11 flex-none items-center justify-center rounded-xl bg-gold-tint text-gold-text">
                  <item.icon aria-hidden="true" size={20} strokeWidth={1.75} />
                </div>
                <h3 className="brand-serif text-[22px] leading-[1.3] !tracking-normal text-navy xl:text-[24px]">{item.title}</h3>
              </div>
              <p className="mt-3 text-[16px] leading-[26px] text-[#475775]">{item.text}</p>
              <p className="mt-auto pt-4 text-[11.5px] leading-4 text-[#8592AD]">Illustrative animation, not real data.</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
