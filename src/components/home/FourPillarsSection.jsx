import { useEffect, useRef, useState } from 'react';
import { Layers, Factory, Globe2, Coins } from 'lucide-react';
import GlobeHero from '../globe/GlobeHero';

/*
  Four pillars, explained. Each card shows what that dimension adds to a portfolio: the items it
  spreads across, and what each one is for. One item per card lights up in turn.
  No prices, no percentages: this is a concept explainer, not a market screen.
*/

const REDUCED = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const PILLARS = [
  {
    key: 'assets', icon: Layers, title: 'Multi Assets', variant: 'mix',
    blurb: 'Equities, bonds, gold and more in one portfolio.',
    rows: [
      { name: 'Equities', code: 'EQ', role: 'Grow your wealth over time' },
      { name: 'Bonds', code: 'BD', role: 'Steady the ride' },
      { name: 'Gold', code: 'AU', role: 'A traditional safe haven' },
      { name: 'Real Estate', code: 'RE', role: 'Tangible, income-linked assets' },
      { name: 'Cash', code: 'CA', role: 'Ready when you need it' },
    ],
  },
  {
    key: 'industry', icon: Factory, title: 'Multi Industry', variant: 'tiles',
    blurb: 'Spread across the sectors that move economies.',
    rows: [
      { name: 'Technology', code: 'TECH', role: 'Builds the future' },
      { name: 'Healthcare', code: 'HLTH', role: 'Needed in every cycle' },
      { name: 'Financials', code: 'FIN', role: 'Powers the economy' },
      { name: 'Energy', code: 'NRG', role: 'Fuels growth' },
      { name: 'Consumer', code: 'CONS', role: 'Everyday spending' },
    ],
  },
  {
    key: 'geo', icon: Globe2, title: 'Multi Geography', variant: 'route',
    blurb: 'US, Europe, Asia and India, all in one place.',
    rows: [
      { name: 'United States', code: 'US', role: 'Home of many global leaders' },
      { name: 'United Kingdom', code: 'UK', role: 'Established, mature markets' },
      { name: 'Japan', code: 'JP', role: 'Asia\'s industrial heavyweight' },
      { name: 'India', code: 'IN', role: 'A fast-growing home market' },
      { name: 'Singapore', code: 'SG', role: 'Asia\'s financial hub' },
    ],
  },
  {
    key: 'fx', icon: Coins, title: 'Multi Currency', variant: 'coins',
    blurb: 'Hold value in dollars, pounds, euros and more.',
    rows: [
      { name: 'US Dollar', code: '$', role: 'The world\'s main reserve currency' },
      { name: 'British Pound', code: '£', role: 'Long-established and widely held' },
      { name: 'Euro', code: '€', role: 'One currency across Europe' },
      { name: 'UAE Dirham', code: 'AED', role: 'Gulf trade and travel' },
      { name: 'Singapore Dollar', code: 'S$', role: 'Asian stability' },
    ],
  },
];

const STEP_MS = 1900;

function useVisible() {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.05 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return [ref, visible];
}

function Strip({ variant, rows, on }) {
  return (
    <div className={`pl-strip pl-${variant}`} aria-hidden="true">
      {variant === 'route' && <span className="pl-route-line"><i key={on} /></span>}
      {rows.map((r, i) => (
        <span key={r.code} className={`pl-item${i === on ? ' is-on' : ''}`}>
          {variant === 'tiles' || variant === 'coins' ? r.code : ''}
        </span>
      ))}
    </div>
  );
}

function Card({ pillar, on, index, active, onHover }) {
  const Icon = pillar.icon;
  return (
    <article
      className={`pillar-card${active ? ' is-active' : ''}`}
      style={{ '--i': index }}
      onMouseEnter={() => onHover(index)}
      onFocus={() => onHover(index)}
      tabIndex={0}
    >
      <header className="pillar-head">
        <span className="pillar-icon"><Icon aria-hidden="true" size={20} strokeWidth={1.75} /></span>
        <div>
          <h3 className="pillar-title">{pillar.title}</h3>
          <p className="pillar-blurb">{pillar.blurb}</p>
        </div>
      </header>
      <Strip variant={pillar.variant} rows={pillar.rows} on={on} />
      <ul className="pillar-list">
        {pillar.rows.map((r, i) => (
          <li key={r.code} className={`pl-row${i === on ? ' is-on' : ''}`}>
            <span className="pillar-code">{r.code}</span>
            <span className="pl-text">
              <span className="pillar-name">{r.name}</span>
              <span className="pl-role">{r.role}</span>
            </span>
          </li>
        ))}
      </ul>
    </article>
  );
}

const CHIP_POS = ['chip-tl', 'chip-bl', 'chip-tr', 'chip-br'];

export default function FourPillarsSection() {
  const [ref, visible] = useVisible();
  const [hover, setHover] = useState(null);
  const [auto, setAuto] = useState(0);
  const [tick, setTick] = useState(0);

  // One item per card lights up in turn; the spotlight rotates through the four cards.
  useEffect(() => {
    if (!visible || REDUCED() || hover !== null) return undefined;
    const id = setInterval(() => setTick((t) => t + 1), STEP_MS);
    return () => clearInterval(id);
  }, [visible, hover]);
  useEffect(() => {
    if (!visible || REDUCED()) return undefined;
    const id = setInterval(() => setAuto((a) => (a + 1) % 4), 3800);
    return () => clearInterval(id);
  }, [visible]);
  const active = hover ?? auto;
  const onFor = (p, i) => (tick + i * 2) % p.rows.length;

  return (
    <section
      ref={ref}
      id="four-pillars"
      aria-labelledby="four-pillars-title"
      className="four-pillars bg-mist px-4 pb-[70px] pt-[40px] sm:px-6 xl:pb-[90px]"
      onMouseLeave={() => setHover(null)}
    >
      <div className="mx-auto max-w-[1280px]">
        <header className="text-center">
          <span className="brand-pill">One portfolio, four dimensions</span>
          <h2 id="four-pillars-title" className="brand-serif mt-4 text-[34px] leading-[1.15] !tracking-normal text-navy md:text-[46px]">
            See how your money works across the world.
          </h2>
          <p className="mx-auto mt-3 max-w-[620px] text-[16px] leading-[26px] text-[#475775]">
            Assets, industries, geographies and currencies, working together so no single market decides your outcome.
          </p>
        </header>

        <div className="pillar-stage mt-10">
          <div className="pillar-globe">
            <GlobeHero className="mx-auto max-w-[440px] xl:max-w-[520px]" />
            {PILLARS.map((p, i) => {
              const Icon = p.icon;
              return (
                <div
                  key={p.key}
                  className={`globe-chip ${CHIP_POS[i]}${active === i ? ' is-active' : ''}`}
                  aria-hidden="true"
                >
                  <Icon size={14} strokeWidth={2} />
                  <span className="globe-chip-text">
                    <b>{p.title.replace('Multi ', '')}</b>
                    <span>{p.rows[onFor(p, i)].name}</span>
                  </span>
                </div>
              );
            })}
          </div>

          <div className="pillar-grid">
            {PILLARS.map((p, i) => (
              <Card key={p.key} pillar={p} on={onFor(p, i)} index={i} active={active === i} onHover={setHover} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
