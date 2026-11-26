import { BellOff, Check, X } from 'lucide-react';

/*
  "What goes wrong", told as a short animated story. One scene per problem:
    0  The pick rests on a tip      -> a chat message arrives, the research checklist stays empty
    1  No buy / sell signal         -> a price runs up, you buy the top, the loss grows while you wait
    2  Stocks, not a portfolio      -> random picks drop in and pile up with no plan
    3  Returns below expectations   -> the line you expected vs. the line you got
  Everything is an ILLUSTRATIVE scenario, not real market data.
  All motion is CSS (see "WHAT GOES WRONG story" in premium.css). The base styles are the finished
  state, so with reduced motion the final picture is shown without any movement.
*/

const DRAW_MS = 3200;
const W = 480;
const H = 190;

// ----- path helpers -----------------------------------------------------------------------

function polyline(points) {
  const cum = [0];
  for (let i = 1; i < points.length; i += 1) {
    cum.push(cum[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]));
  }
  const total = cum[cum.length - 1];
  return { total, frac: (i) => cum[i] / total };
}

const toPath = (pts) => pts.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x} ${y}`).join(' ');
const pct = (value, max) => `${(value / max) * 100}%`;

// scene 1: price runs up, peaks, then slides
const SELL_PTS = [
  [0, 150], [40, 138], [80, 120], [120, 96], [160, 70], [200, 42], [215, 36],
  [235, 48], [260, 70], [285, 92], [300, 86], [325, 118], [350, 132], [370, 126],
  [400, 152], [430, 160], [480, 172],
];
const PEAK_I = 6;
const SELL_I = 10;
const WAIT_I = 14;

// scene 0: the tip "surges"
const SURGE_PTS = [[0, 62], [30, 58], [60, 52], [90, 42], [120, 30], [150, 16], [200, 6]];

// scene 3: expected (smooth curve) vs actual (noisy, lower)
const EXPECTED_PTS = (() => {
  const [p0, p1, p2, p3] = [[0, 150], [130, 142], [300, 84], [480, 38]];
  const out = [];
  for (let k = 0; k <= 28; k += 1) {
    const t = k / 28;
    const a = (1 - t) ** 3;
    const b = 3 * (1 - t) ** 2 * t;
    const c = 3 * (1 - t) * t ** 2;
    const d = t ** 3;
    out.push([
      +(a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0]).toFixed(1),
      +(a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]).toFixed(1),
    ]);
  }
  return out;
})();
const ACTUAL_PTS = [
  [0, 150], [45, 143], [85, 150], [125, 132], [165, 140], [205, 124], [240, 134],
  [275, 119], [315, 131], [355, 122], [395, 132], [435, 123], [480, 122],
];
const GAP_POLYGON = (() => {
  const upper = EXPECTED_PTS.filter(([x]) => x >= 240);
  const lower = ACTUAL_PTS.filter(([x]) => x >= 240).reverse();
  return [...upper, ...lower].map(([x, y]) => `${x},${y}`).join(' ');
})();

const CHIPS = [
  { label: 'Tip: XYZ', color: '#F87171', r: '-7deg', lift: 6 },
  { label: 'IPO buzz', color: '#F7CD62', r: '5deg', lift: 0 },
  { label: 'Friend\u2019s pick', color: '#5B8CFF', r: '-3deg', lift: 12 },
  { label: 'News pick', color: '#C084FC', r: '8deg', lift: 2 },
  { label: 'Forum pick', color: '#2DD4BF', r: '-8deg', lift: 10 },
  { label: 'Hot sector', color: '#FB923C', r: '4deg', lift: 0 },
  { label: 'Insider hint', color: '#F472B6', r: '-5deg', lift: 8 },
  { label: 'Trending', color: '#4ADE9A', r: '6deg', lift: 3 },
];

// ----- shared bits --------------------------------------------------------------------------

function Grid() {
  return (
    <g stroke="rgba(255,255,255,0.07)" strokeWidth="1">
      {[38, 76, 114, 152].map((y) => (
        <line key={y} x1="0" x2={W} y1={y} y2={y} />
      ))}
    </g>
  );
}

/** A line that draws itself, with a bright dot running at its head. */
function DrawnLine({ pts, color, delay = 0, duration = DRAW_MS, width = 2.6 }) {
  const d = toPath(pts);
  const style = { animationDelay: `${delay}ms`, animationDuration: `${duration}ms` };
  return (
    <>
      <path d={d} pathLength="1" fill="none" stroke={color} strokeWidth={width} strokeLinejoin="round" strokeLinecap="round" className="wgw-line" style={style} />
      <path d={d} pathLength="1" fill="none" stroke="#fff" strokeWidth="7" strokeLinecap="round" className="wgw-head" style={style} />
    </>
  );
}

function Chart({ children, className = '' }) {
  return (
    <div className={`relative w-full ${className}`} style={{ aspectRatio: `${W} / ${H}` }}>
      <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full" aria-hidden="true" focusable="false">
        <Grid />
        {children}
      </svg>
    </div>
  );
}

function Tag({ x, y, delay, tone, below = false, blink = false, children }) {
  const tones = {
    blue: 'border-[#5B8CFF] bg-[#16306E] text-white',
    amber: 'border-[#F7CD62] bg-[#3A2F12] text-[#F7CD62]',
    red: 'border-[#F87171] bg-[#3B1B24] text-[#FCA5A5]',
    green: 'border-[#4ADE9A] bg-[#10382B] text-[#4ADE9A]',
    gold: 'border-[#F7CD62] bg-[#3A2F12] text-[#F7CD62]',
  };
  return (
    <span
      className={`wgw-tag ${blink ? 'wgw-blink' : ''} ${tones[tone]}`}
      style={{ left: pct(x, W), top: pct(y, H), '--d': `${delay}ms`, '--ty': below ? '45%' : '-145%' }}
    >
      {children}
    </span>
  );
}

// ----- scene 0: the tip ----------------------------------------------------------------------

function TipScene() {
  const checks = ['Company financials', 'Valuation', 'Risks', 'Fit with your portfolio'];
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div className="space-y-3">
        <div className="rounded-2xl bg-white/[0.06] p-3">
          <div className="flex items-center gap-2 text-[12px] font-semibold text-[#9FB0D3]">
            <span aria-hidden="true" className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#2A3F73] text-[11px] text-white">F</span>
            A friend
          </div>
          <div className="relative mt-2 min-h-[44px]">
            <div aria-hidden="true" className="wgw-typing absolute left-0 top-1 inline-flex gap-1 rounded-2xl bg-white/10 px-3 py-2.5">
              <i /><i /><i />
            </div>
            <p className="wgw-fade rounded-2xl rounded-tl-sm bg-[#1E3A8A] px-3 py-2 text-[14px] font-medium leading-5 text-white" style={{ '--d': '900ms' }}>
              XYZ is about to double. Buy now!
            </p>
          </div>
          <span className="wgw-pop mt-2 inline-flex rounded-full bg-[#F7CD62]/15 px-2.5 py-1 text-[11px] font-semibold text-[#F7CD62]" style={{ '--d': '1700ms' }}>
            Source: 1 message
          </span>
        </div>
        <div className="relative rounded-2xl bg-white/[0.06] p-3">
          <svg viewBox="0 0 200 70" preserveAspectRatio="none" className="h-[64px] w-full" aria-hidden="true" focusable="false">
            <DrawnLine pts={SURGE_PTS} color="#4ADE9A" delay={1000} duration={1400} width={2.4} />
          </svg>
          <span className="wgw-pop absolute left-3 top-2 rounded-full border border-[#4ADE9A] bg-[#10382B] px-2 py-0.5 text-[11px] font-semibold text-[#4ADE9A]" style={{ '--d': '2400ms' }}>
            Looks great...
          </span>
        </div>
      </div>
      <div className="rounded-2xl bg-white/[0.06] p-3">
        <div className="flex items-center justify-between text-[12px] font-semibold text-[#9FB0D3]">
          <span>Research done</span>
          <span className="rounded-full bg-[#F87171]/15 px-2 py-0.5 text-[#FCA5A5]">0 of 4</span>
        </div>
        <ul className="mt-3 space-y-2.5">
          {checks.map((label, i) => (
            <li key={label} className="wgw-fade flex items-center gap-2.5 text-[13.5px] text-[#C9D6F5]" style={{ '--d': `${1700 + i * 380}ms` }}>
              <span aria-hidden="true" className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#E5484D]/20 text-[#F87171]">
                <X size={14} strokeWidth={2.6} />
              </span>
              {label}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

// ----- scene 1: no signal to buy or sell -----------------------------------------------------

function SellScene() {
  const { frac } = polyline(SELL_PTS);
  const peakMs = frac(PEAK_I) * DRAW_MS;
  const rise = SELL_PTS.slice(0, PEAK_I + 1);
  const fall = SELL_PTS.slice(PEAK_I);
  const at = (i) => SELL_PTS[i];
  return (
    <div className="relative">
      <Chart>
        <DrawnLine pts={rise} color="#4ADE9A" delay={0} duration={peakMs} />
        <DrawnLine pts={fall} color="#F87171" delay={peakMs} duration={DRAW_MS - peakMs} />
      </Chart>
      <Tag x={at(PEAK_I)[0]} y={at(PEAK_I)[1]} delay={peakMs} tone="blue">You buy here</Tag>
      <Tag x={at(SELL_I)[0]} y={at(SELL_I)[1]} delay={frac(SELL_I) * DRAW_MS} tone="amber" blink>Sell now?</Tag>
      <Tag x={at(WAIT_I)[0]} y={at(WAIT_I)[1]} delay={frac(WAIT_I) * DRAW_MS} tone="red" below blink>Or wait?</Tag>

      <div className="wgw-fade absolute left-0 top-0 rounded-xl bg-[#0A1B3D]/80 px-3 py-2" style={{ '--d': `${peakMs}ms` }}>
        <div className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#9FB0D3]">Since you bought</div>
        <div className="mt-0.5 text-[22px] font-bold leading-none tabular-nums text-[#F87171]">
          &minus;<span className="wgw-count wgw-count-pl" style={{ animationDelay: `${peakMs}ms`, animationDuration: `${DRAW_MS - peakMs}ms` }} />%
        </div>
      </div>
      <div className="wgw-pop absolute right-0 top-0 inline-flex items-center gap-1.5 rounded-xl bg-[#0A1B3D]/80 px-3 py-2 text-[12px] font-semibold text-[#F7CD62]" style={{ '--d': `${peakMs + 500}ms` }}>
        <BellOff aria-hidden="true" size={14} />
        No signal to sell
      </div>
    </div>
  );
}

// ----- scene 2: stocks pile up ---------------------------------------------------------------

function PileScene() {
  const covered = ['Assets', 'Industries', 'Countries', 'Currencies'];
  return (
    <div>
      <div className="flex min-h-[112px] flex-wrap content-end items-end justify-center gap-x-2 gap-y-1 rounded-2xl bg-white/[0.04] px-3 pb-3 pt-2">
        {CHIPS.map((chip, i) => (
          <span
            key={chip.label}
            className="wgw-chip"
            style={{ '--r': chip.r, '--c': chip.color, '--d': `${300 + i * 420}ms`, marginBottom: chip.lift }}
          >
            {chip.label}
          </span>
        ))}
      </div>
      <div className="mt-3 grid grid-cols-3 gap-2 text-center">
        <div className="rounded-xl bg-white/[0.06] px-2 py-2.5">
          <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#9FB0D3]">Stocks held</div>
          <div className="mt-1 text-[22px] font-bold leading-none tabular-nums text-white"><span className="wgw-count wgw-count-stocks" /></div>
        </div>
        <div className="rounded-xl bg-white/[0.06] px-2 py-2.5">
          <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#9FB0D3]">Plan</div>
          <div className="mt-1 text-[16px] font-bold leading-[22px] text-[#F87171]">None</div>
        </div>
        <div className="rounded-xl bg-white/[0.06] px-2 py-2.5">
          <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#9FB0D3]">Balance</div>
          <div className="mt-1 text-[16px] font-bold leading-[22px] text-[#F87171]">Unknown</div>
        </div>
      </div>
      <div className="wgw-fade mt-3 rounded-xl border border-dashed border-[#4ADE9A]/50 px-3 py-2.5" style={{ '--d': '4000ms' }}>
        <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#4ADE9A]">A methodical portfolio spreads across</div>
        <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-[#C9D6F5]">
          {covered.map((item) => (
            <li key={item} className="inline-flex items-center gap-1.5">
              <Check aria-hidden="true" size={14} strokeWidth={2.6} className="text-[#4ADE9A]" />
              {item}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

// ----- scene 3: returns fall short -----------------------------------------------------------

function ReturnsScene() {
  const end = DRAW_MS - 200;
  return (
    <div className="relative">
      <Chart>
        <defs>
          <clipPath id="wgw-reveal-clip">
            <rect x="0" y="0" width={W} height={H} className="wgw-reveal" style={{ animationDuration: `${end}ms` }} />
          </clipPath>
        </defs>
        <line x1="0" x2={W} y1="150" y2="150" stroke="rgba(255,255,255,0.25)" strokeDasharray="4 5" />
        <g clipPath="url(#wgw-reveal-clip)">
          <polygon points={GAP_POLYGON} fill="rgba(248,113,113,0.22)" className="wgw-gap" />
          <path d={toPath(EXPECTED_PTS)} fill="none" stroke="#F7CD62" strokeWidth="2.4" strokeDasharray="6 6" strokeLinecap="round" />
        </g>
        <DrawnLine pts={ACTUAL_PTS} color="#F87171" delay={0} duration={end} />
      </Chart>
      <Tag x={470} y={38} delay={end} tone="gold">
        Expected +<span className="wgw-count wgw-count-exp" />%
      </Tag>
      <Tag x={470} y={122} delay={end + 150} tone="red" below>
        You got +<span className="wgw-count wgw-count-act" />%
      </Tag>
      <span className="wgw-tag wgw-tag-plain border-[#F87171] bg-[#3B1B24] text-[#FCA5A5]" style={{ left: '88%', top: pct(80, H), '--d': `${end + 450}ms`, '--ty': '-50%' }}>
        Shortfall
      </span>
    </div>
  );
}

// ----- the scene wrapper ---------------------------------------------------------------------

const STAGES = [
  { title: 'Tip-driven picks', caption: 'One message, no research. The whole decision rests on a single tip.', Scene: TipScene },
  { title: 'No buy or sell signal', caption: 'You buy near the top, and nothing tells you when to sell. The loss grows while you wait.', Scene: SellScene },
  { title: 'A pile, not a portfolio', caption: 'Pick after pick, the stocks stack up with no balance across assets, industries or countries.', Scene: PileScene },
  { title: 'Returns fall short', caption: 'Without a plan, results drift well below what you expected.', Scene: ReturnsScene },
];

export default function WrongStoryScene({ stage, running }) {
  const { title, caption, Scene } = STAGES[stage];
  return (
    <div className={`wgw-scene rounded-[22px] border border-white/10 bg-white/[0.05] p-4 sm:p-5${running ? '' : ' is-paused'}`}>
      <div className="flex items-center justify-between gap-3">
        <span className="inline-flex items-center gap-2 rounded-full bg-[#F7CD62]/15 px-3 py-1 text-[12px] font-semibold text-[#F7CD62]">
          <span aria-hidden="true" className="wgw-live-dot" />
          Problem {stage + 1} of 4 &middot; {title}
        </span>
        <span className="hidden text-[11px] text-[#8FA0C4] sm:inline">Illustrative scenario</span>
      </div>
      <div key={stage} className="mt-4 min-h-[250px]">
        <Scene />
      </div>
      <p key={`caption-${stage}`} className="wgw-fade mt-3 min-h-[40px] text-[14px] leading-5 text-[#C9D6F5]" style={{ '--d': '300ms' }}>
        {caption}
      </p>
      <p className="mt-1 text-[11px] text-[#8FA0C4] sm:hidden">Illustrative scenario, not real market data.</p>
    </div>
  );
}
