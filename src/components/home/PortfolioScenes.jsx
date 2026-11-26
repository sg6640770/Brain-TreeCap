/*
  "Our portfolios": one looping scene per portfolio (CSS in explainers.css, "Our portfolios").
  The base styles are the finished picture; animations only run under .is-live.
*/

const LAYERS = [
  { name: 'Conviction', y: 8, x: 94, w: 44, fill: '#0A1B3D' },
  { name: 'Smart Beta', y: 30, x: 78, w: 76, fill: '#2150E8' },
  { name: 'Core Equity', y: 52, x: 62, w: 108, fill: '#4F74EA' },
  { name: 'Defensive & Income', y: 74, x: 46, w: 140, fill: '#8DA4F0' },
];

export const WealthScene = () => (
  <svg viewBox="0 0 320 104" className="pf-svg" aria-hidden="true">
    {LAYERS.map((l, i) => (
      <g key={l.name} className={`pf-layer pf-layer-${4 - i}`}>
        <rect x={l.x} y={l.y} width={l.w} height="18" rx="5" fill={l.fill} />
        <text x="204" y={l.y + 12.5} className="pf-text">{l.name}</text>
        <path d={`M${l.x + l.w + 4} ${l.y + 9}H198`} className="pf-leader" />
      </g>
    ))}
    {[[24, 34], [34, 70], [20, 92], [286, 24], [300, 62], [312, 100]].map(([cx, cy], i) => (
      <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="3.5" className={`pf-globe-dot pf-globe-dot-${i + 1}`} />
    ))}
    <text x="10" y="16" className="pf-text pf-text-gold">Global UCITS</text>
    <path d="M12 56l9-9 7 6 11-14" className="pf-trend" />
    <path d="M34 39h5v5" className="pf-trend" />
  </svg>
);

export const IncomeScene = () => (
  <svg viewBox="0 0 320 104" className="pf-svg" aria-hidden="true">
    <rect x="14" y="14" width="92" height="76" rx="14" className="pf-pot" />
    <rect x="22" y="22" width="76" height="60" rx="9" className="pf-pot-in" />
    <rect x="22" y="34" width="76" height="48" rx="9" className="pf-pot-fill" />
    <path d="M28 70l14-10 12 6 14-14 16-6" className="pf-pot-line" />
    <text x="60" y="100" className="pf-text pf-text-c">Stays invested</text>
    <path d="M110 52H206" className="pf-flow" />
    {[1, 2, 3].map((n) => (
      <g key={n} className={`pf-coin pf-coin-${n}`}>
        <circle r="7" className="pf-coin-c" />
        <text y="3.5" className="pf-coin-t" textAnchor="middle">$</text>
      </g>
    ))}
    <g className="pf-wallet">
      <rect x="214" y="28" width="86" height="48" rx="12" className="pf-wallet-b" />
      <path d="M214 44h86" className="pf-wallet-l" />
      <rect x="276" y="50" width="16" height="12" rx="4" className="pf-wallet-tab" />
    </g>
    <g className="pf-months">
      {['M1', 'M2', 'M3'].map((m, i) => (
        <g key={m} className={`pf-month pf-month-${i + 1}`}>
          <rect x={220 + i * 26} y="84" width="22" height="14" rx="7" className="pf-month-pill" />
          <text x={231 + i * 26} y="94" className="pf-month-t" textAnchor="middle">{m}</text>
        </g>
      ))}
    </g>
    <text x="108" y="40" className="pf-text pf-text-gold">Regular payouts</text>
  </svg>
);
