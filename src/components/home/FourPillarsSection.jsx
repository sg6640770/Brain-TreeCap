import { useEffect, useMemo, useRef, useState } from 'react';
import { Layers, Factory, Globe2, Coins } from 'lucide-react';
import GlobeHero from '../globe/GlobeHero';

/*
  Four pillars, animated. Everything here is SIMULATED, a small random walk
  that makes the panels feel like a live market. These are NOT real prices.
*/

const REDUCED = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const PILLARS = [
  {
    key: 'assets',
    icon: Layers,
    title: 'Multi Assets',
    blurb: 'Equities, bonds, gold and more in one portfolio.',
    rows: [
      { name: 'Equities', code: 'EQ', base: 100, vol: 0.5 },
      { name: 'Bonds', code: 'BD', base: 100, vol: 0.15 },
      { name: 'Gold', code: 'AU', base: 100, vol: 0.35 },
      { name: 'Real Estate', code: 'RE', base: 100, vol: 0.4 },
      { name: 'Cash', code: 'CA', base: 100, vol: 0.05 },
    ],
  },
  {
    key: 'industry',
    icon: Factory,
    title: 'Multi Industry',
    blurb: 'Spread across the sectors that move economies.',
    rows: [
      { name: 'Technology', code: 'TECH', base: 100, vol: 0.6 },
      { name: 'Healthcare', code: 'HLTH', base: 100, vol: 0.3 },
      { name: 'Financials', code: 'FIN', base: 100, vol: 0.35 },
      { name: 'Energy', code: 'NRG', base: 100, vol: 0.5 },
      { name: 'Consumer', code: 'CONS', base: 100, vol: 0.3 },
      { name: 'Industrials', code: 'IND', base: 100, vol: 0.35 },
    ],
  },
  {
    key: 'geo',
    icon: Globe2,
    title: 'Multi Geography',
    blurb: 'US, Europe, Asia and India, all in one place.',
    rows: [
      { name: 'S&P 500', code: 'US', base: 5800, vol: 0.12, dp: 0 },
      { name: 'FTSE 100', code: 'UK', base: 8300, vol: 0.1, dp: 0 },
      { name: 'Nikkei 225', code: 'JP', base: 38500, vol: 0.14, dp: 0 },
      { name: 'Nifty 50', code: 'IN', base: 24500, vol: 0.12, dp: 0 },
      { name: 'STI', code: 'SG', base: 3600, vol: 0.09, dp: 0 },
      { name: 'ADX', code: 'AE', base: 9400, vol: 0.1, dp: 0 },
    ],
  },
  {
    key: 'fx',
    icon: Coins,
    title: 'Multi Currency',
    blurb: 'Hold value in dollars, pounds, euros and more.',
    rows: [
      { name: 'USD/INR', code: '$', base: 84.2, vol: 0.05, dp: 2 },
      { name: 'GBP/INR', code: '£', base: 106.4, vol: 0.06, dp: 2 },
      { name: 'EUR/INR', code: '€', base: 91.1, vol: 0.06, dp: 2 },
      { name: 'AED/INR', code: 'د.إ', base: 22.9, vol: 0.04, dp: 2 },
      { name: 'SGD/INR', code: 'S$', base: 63.0, vol: 0.05, dp: 2 },
      { name: 'JPY/INR', code: '¥', base: 0.55, vol: 0.07, dp: 3 },
    ],
  },
];

const HISTORY = 28;

function seedState() {
  const out = {};
  PILLARS.forEach((p) => {
    out[p.key] = p.rows.map((r, i) => {
      const hist = [];
      let v = r.base;
      for (let k = 0; k < HISTORY; k++) {
        v *= 1 + (Math.sin(k * 0.7 + i * 1.9) * 0.4 + Math.cos(k * 0.31 + i) * 0.3) * (r.vol / 100);
        hist.push(v);
      }
      return { v, prev: v, open: hist[0], hist, dir: 0 };
    });
  });
  return out;
}

/** One shared simulation clock for all four panels. */
function useSimulation(active) {
  const [state, setState] = useState(seedState);
  useEffect(() => {
    if (!active || REDUCED()) return undefined;
    const id = setInterval(() => {
      setState((prev) => {
        const next = {};
        PILLARS.forEach((p) => {
          next[p.key] = prev[p.key].map((s, i) => {
            const r = p.rows[i];
            const drift = (r.base - s.v) / r.base * 0.012; // gentle pull back so values stay sane
            const shock = (Math.random() - 0.5) * 2 * (r.vol / 100) * 4.5;
            const v = s.v * (1 + shock + drift);
            const hist = s.hist.length >= HISTORY ? s.hist.slice(1) : s.hist.slice();
            hist.push(v);
            return { v, prev: s.v, open: s.open, hist, dir: v >= s.v ? 1 : -1 };
          });
        });
        return next;
      });
    }, 1100);
    return () => clearInterval(id);
  }, [active]);
  return state;
}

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

function Spark({ hist, up }) {
  const { d, area } = useMemo(() => {
    const min = Math.min(...hist);
    const max = Math.max(...hist);
    const span = max - min || 1;
    const pts = hist.map((v, i) => [(i / (hist.length - 1)) * 100, 24 - ((v - min) / span) * 22 - 1]);
    const line = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('');
    return { d: line, area: `${line}L100 26L0 26Z` };
  }, [hist]);
  const c = up ? '#1E9E73' : '#E5484D';
  return (
    <svg viewBox="0 0 100 26" preserveAspectRatio="none" className="pillar-spark" aria-hidden="true">
      <path d={area} fill={c} opacity="0.12" />
      <path d={d} fill="none" stroke={c} strokeWidth="1.6" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
    </svg>
  );
}

function fmt(v, dp) {
  const digits = dp ?? 2;
  return v.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits });
}

function Row({ row, s }) {
  const pct = ((s.v - s.open) / s.open) * 100;
  const up = pct >= 0;
  return (
    <li className="pillar-row">
      <span className="pillar-code">{row.code}</span>
      <span className="pillar-name">{row.name}</span>
      <Spark hist={s.hist} up={up} />
      <span className="pillar-val">
        <span key={s.v} className={`pillar-num ${s.dir > 0 ? 'flash-up' : s.dir < 0 ? 'flash-down' : ''}`}>
          {row.base > 1000 || row.dp != null ? fmt(s.v, row.dp) : `${fmt(s.v, 1)}`}
        </span>
        <span className={`pillar-pct ${up ? 'is-up' : 'is-down'}`}>
          <span aria-hidden="true">{up ? '▲' : '▼'}</span>
          {Math.abs(pct).toFixed(2)}%
        </span>
      </span>
    </li>
  );
}

function AssetMix({ rows, data }) {
  // Animated allocation bar: weights breathe with the simulated moves.
  const weights = rows.map((_, i) => Math.max(4, data[i].v / 100) * [38, 24, 14, 14, 10][i]);
  const total = weights.reduce((a, b) => a + b, 0);
  const colors = ['#2150E8', '#6C8DF5', '#D9A020', '#1E9E73', '#9AA8C4'];
  return (
    <div className="pillar-mix" aria-hidden="true">
      {weights.map((w, i) => (
        <span key={rows[i].code} style={{ width: `${(w / total) * 100}%`, background: colors[i] }} />
      ))}
    </div>
  );
}

function Heat({ data }) {
  return (
    <div className="pillar-heat" aria-hidden="true">
      {data.map((s, i) => {
        const pct = ((s.v - s.open) / s.open) * 100;
        const a = Math.min(1, Math.abs(pct) / 1.2) * 0.75 + 0.15;
        return (
          <span
            key={i}
            style={{ background: pct >= 0 ? `rgba(30,158,115,${a})` : `rgba(229,72,77,${a})` }}
          />
        );
      })}
    </div>
  );
}

function Ticker({ rows, data }) {
  // Running marquee of the same moves, duplicated for a seamless loop.
  const items = rows.map((r, i) => {
    const pct = ((data[i].v - data[i].open) / data[i].open) * 100;
    return (
      <span key={r.code} className="pillar-run-item">
        {r.code} <b className={pct >= 0 ? 'is-up' : 'is-down'}>{pct >= 0 ? '▲' : '▼'} {Math.abs(pct).toFixed(2)}%</b>
      </span>
    );
  });
  return (
    <div className="pillar-run" aria-hidden="true">
      <div className="pillar-run-track">
        <div>{items}</div>
        <div>{items}</div>
      </div>
    </div>
  );
}

function Card({ pillar, data, index, active, onHover }) {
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
      {pillar.key === 'assets' && <AssetMix rows={pillar.rows} data={data} />}
      {pillar.key === 'industry' && <Heat data={data} />}
      {(pillar.key === 'geo' || pillar.key === 'fx') && <Ticker rows={pillar.rows} data={data} />}
      <ul className="pillar-list">
        {pillar.rows.slice(0, 5).map((r, i) => (
          <Row key={r.code} row={r} s={data[i]} />
        ))}
      </ul>
    </article>
  );
}

const CHIP_POS = ['chip-tl', 'chip-bl', 'chip-tr', 'chip-br'];

export default function FourPillarsSection() {
  const [ref, visible] = useVisible();
  const state = useSimulation(visible);
  const [hover, setHover] = useState(null);
  const [auto, setAuto] = useState(0);

  // Spotlight rotates through the four pillars; hovering a card takes over.
  useEffect(() => {
    if (!visible || REDUCED()) return undefined;
    const id = setInterval(() => setAuto((a) => (a + 1) % 4), 3200);
    return () => clearInterval(id);
  }, [visible]);
  const active = hover ?? auto;

  const chipText = PILLARS.map((p) => {
    const i = auto % p.rows.length;
    const s = state[p.key][i];
    const pct = ((s.v - s.open) / s.open) * 100;
    return { label: p.rows[i].name, pct };
  });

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
            Assets, industries, geographies and currencies, moving together so no single market decides your outcome.
          </p>
        </header>

        <div className="pillar-stage mt-10">
          <div className="pillar-globe">
            <GlobeHero className="mx-auto max-w-[440px] xl:max-w-[520px]" />
            {PILLARS.map((p, i) => {
              const Icon = p.icon;
              const c = chipText[i];
              return (
                <div
                  key={p.key}
                  className={`globe-chip ${CHIP_POS[i]}${active === i ? ' is-active' : ''}`}
                  aria-hidden="true"
                >
                  <Icon size={14} strokeWidth={2} />
                  <span className="globe-chip-text">
                    <b>{p.title.replace('Multi ', '')}</b>
                    <span>{c.label}</span>
                  </span>
                  <span className={`globe-chip-pct ${c.pct >= 0 ? 'is-up' : 'is-down'}`}>
                    {c.pct >= 0 ? '▲' : '▼'}{Math.abs(c.pct).toFixed(2)}%
                  </span>
                </div>
              );
            })}
          </div>

          <div className="pillar-grid">
            {PILLARS.map((p, i) => (
              <Card key={p.key} pillar={p} data={state[p.key]} index={i} active={active === i} onHover={setHover} />
            ))}
          </div>
        </div>

        <p className="mt-6 text-center text-[12.5px] leading-5 text-[#6B7A99]">
          Illustrative simulation to show how diversification works. Not live prices, not a forecast.
        </p>
      </div>
    </section>
  );
}
