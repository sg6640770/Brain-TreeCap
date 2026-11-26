import { useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import useCycle from '../../hooks/useCycle';
import { pyramidLayers } from '../portfolio/pyramidData';

/* Illustrative animation. The numbers show how the ideas work, they are not real returns. */

/* ---------- 1. Pyramid builds from the base up ---------- */

const PY = { top: 8, bottom: 206, apexX: 150, halfBase: 138 };
const BANDS = [
  // base first: [yTop, yBottom]
  { layer: pyramidLayers[3], y: [160, 206], tag: 'Safest', note: 'Preserves your capital and pays steady income.' },
  { layer: pyramidLayers[2], y: [112, 156], tag: 'Steady growth', note: 'Broad global index ETFs capture market growth.' },
  { layer: pyramidLayers[1], y: [64, 108], tag: 'Tilted', note: 'Momentum-based ETFs and stocks add a tilt.' },
  { layer: pyramidLayers[0], y: [PY.top, 60], tag: 'Boldest', note: 'A small top layer of high-growth themes.' },
];
const half = (y) => 24 + ((y - PY.top) / (PY.bottom - PY.top)) * (PY.halfBase - 24); // flat tip so the top label fits
const poly = ([a, b]) => {
  const ha = half(a);
  const hb = half(b);
  return `${PY.apexX - ha},${a} ${PY.apexX + ha},${a} ${PY.apexX + hb},${b} ${PY.apexX - hb},${b}`;
};

function PyramidCard() {
  const [ref, step] = useCycle(6, 1900, 1); // 1..4 builds, 5 = all together, 0 = reset
  const built = step === 0 ? 0 : Math.min(step, 4);
  const caption =
    step === 0
      ? 'Starting fresh'
      : step === 5
        ? 'All four layers work together, rebalanced every quarter.'
        : `${BANDS[step - 1].layer.name}: ${BANDS[step - 1].note}`;

  return (
    <div ref={ref} className="ex-card">
      <div className="ex-head"><span className="ex-num">1</span><h4>The layered pyramid</h4></div>
      <p className="ex-sub">Built from the safest layer up to the boldest.</p>
      <div className="ex-stage" aria-hidden="true">
        <svg viewBox="0 0 300 214" className="py-svg">
          <defs>
            {BANDS.map(({ layer }) => (
              <linearGradient key={layer.key} id={`pyg-${layer.key}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor={layer.colors.frontEnd} />
                <stop offset="1" stopColor={layer.colors.frontStart} />
              </linearGradient>
            ))}
          </defs>
          {BANDS.map(({ layer, y }, idx) => {
            const on = built > idx;
            const isNew = built === idx + 1 && step !== 5;
            const dark = idx >= 2;
            return (
              <g key={layer.key} className={`py-layer${on ? ' is-on' : ''}${isNew ? ' is-new' : ''}${step === 5 ? ' is-all' : ''}`} style={{ '--i': idx }}>
                <polygon points={poly(y)} fill={`url(#pyg-${layer.key})`} strokeLinejoin="round" />
                <text x={PY.apexX} y={(y[0] + y[1]) / 2 + 4} textAnchor="middle" fill={dark ? '#fff' : '#0a1b3d'} fontSize={idx === 3 ? 10 : 11.5} fontWeight="700">
                  {layer.name}
                </text>
              </g>
            );
          })}
        </svg>
        <div className="py-axis py-axis-l"><span>Return</span><i /></div>
        <div className="py-axis py-axis-r"><span>Allocation</span><i /></div>
      </div>
      <div key={step} className="ex-caption">{caption}</div>
      <div className="ex-dots">
        {[1, 2, 3, 4, 5].map((n) => <span key={n} className={n === step ? 'is-on' : n < step ? 'is-done' : ''} />)}
      </div>
    </div>
  );
}

/* ---------- 2. Barbell: core + growth sleeve under stress ---------- */

const PHASES = [
  { g: 25, tone: 'start', label: 'Start: 75% core, 25% growth sleeve' },
  { g: 40, tone: 'up', label: 'Growth themes rally' },
  { g: 25, tone: 'start', label: 'Quarterly rebalance resets the mix', rebalance: true },
  { g: 0, tone: 'down', label: 'Worst case: growth sleeve falls to zero' },
  { g: 25, tone: 'start', label: 'Rebalance and carry on', rebalance: true },
];
const CORE = 75;

function useTween(target, ms = 900) {
  const [v, setV] = useState(target);
  useEffect(() => {
    const from = v;
    const t0 = performance.now();
    let raf = 0;
    const step = (now) => {
      const u = Math.min(1, (now - t0) / ms);
      setV(from + (target - from) * (1 - Math.pow(1 - u, 3)));
      if (u < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target, ms]);
  return v;
}

function BarbellCard() {
  const [ref, p] = useCycle(PHASES.length, 2800);
  const ph = PHASES[p];
  const growth = useTween(ph.g);
  const total = CORE + growth;
  const plate = (w) => 28 + w * 1.15; // plate height from weight

  return (
    <div ref={ref} className="ex-card">
      <div className="ex-head"><span className="ex-num">2</span><h4>The barbell approach</h4></div>
      <p className="ex-sub">A big safe core, a small bold sleeve. A bad year for the sleeve cannot sink the core.</p>
      <div className="ex-stage bb-stage" aria-hidden="true">
        <div className="bb-bar-wrap">
          <div className={`bb-plate bb-core`} style={{ height: plate(CORE) }}>
            <b>{CORE}%</b><span>Core</span>
          </div>
          <div className="bb-bar"><i className={ph.tone === 'down' ? 'is-down' : ph.tone === 'up' ? 'is-up' : ''} /></div>
          <div className={`bb-plate bb-growth is-${ph.tone}`} style={{ height: plate(growth) }}>
            <b>{Math.round(growth)}%</b><span>Growth</span>
          </div>
        </div>
        <div className="bb-total">
          <div className="bb-seg">
            <span className="bb-seg-core" style={{ width: `${(CORE / 115) * 100}%` }} />
            <span className={`bb-seg-growth is-${ph.tone}`} style={{ width: `${(growth / 115) * 100}%` }} />
          </div>
          <div className="bb-readout">
            <span>Portfolio value</span>
            <b className={ph.tone === 'up' ? 'is-ok-text' : ph.tone === 'down' ? 'is-down' : ''}>{total.toFixed(0)}</b>
            <em>started at 100</em>
          </div>
        </div>
      </div>
      <div key={p} className={`ex-caption${ph.rebalance ? ' is-rebalance' : ''}`}>
        {ph.rebalance && <RefreshCw size={14} aria-hidden="true" />}
        {ph.label}
        {ph.tone === 'down' && <small>Core intact: the most you can lose is the sleeve’s share.</small>}
      </div>
      <div className="ex-dots">
        {PHASES.map((_, n) => <span key={n} className={n === p ? 'is-on' : ''} />)}
      </div>
    </div>
  );
}

export default function PyramidBarbellExplainer() {
  return (
    <div className="mx-auto mt-14 max-w-[1000px]">
      <div className="text-center">
        <span className="brand-pill">See it in action</span>
        <h3 className="brand-serif mt-3 text-[26px] leading-tight !tracking-normal text-navy md:text-[32px]">How the pyramid and barbell work together</h3>
      </div>
      <div className="mt-7 grid gap-5 md:grid-cols-2">
        <PyramidCard />
        <BarbellCard />
      </div>
      <p className="mt-4 text-center text-[12px] leading-5 text-[#8592AD]">Illustrative animation to explain the idea. Not real returns or a forecast.</p>
    </div>
  );
}
