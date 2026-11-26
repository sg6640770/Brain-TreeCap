import { useEffect, useRef, useState } from 'react';
import { Building2, ChartNoAxesCombined, Laptop, UsersRound } from 'lucide-react';

/*
  "Who is BrainTree for?" as four small looping explainers, one per audience.
  The card that is "live" plays its scene (and gets a progress bar); the rest rest on the finished
  picture. It advances on its own while on screen, and hover / focus / the pills pick a card.
  Motion is CSS only (explainers.css); base styles are the finished frame, so reduced motion is fine.
*/

const CYCLE_MS = 4800;

const NriScene = () => (
  <svg viewBox="0 0 240 110" className="aud-svg" aria-hidden="true">
    <rect x="6" y="30" width="62" height="56" rx="12" className="aud-box" />
    <circle cx="37" cy="52" r="8" className="aud-fill-blue" />
    <path d="M22 76c2-9 8-13 15-13s13 4 15 13" className="aud-stroke-blue" />
    <text x="37" y="100" className="aud-label" textAnchor="middle">Where you live</text>
    <path d="M70 58Q120 6 168 52" className="aud-dash" />
    <g className="aud-coin aud-coin-nri-1"><circle r="6" className="aud-coin-c" /><text y="3" className="aud-coin-t" textAnchor="middle">$</text></g>
    <g className="aud-coin aud-coin-nri-2"><circle r="6" className="aud-coin-c" /><text y="3" className="aud-coin-t" textAnchor="middle">$</text></g>
    <g className="aud-coin aud-coin-nri-3"><circle r="6" className="aud-coin-c" /><text y="3" className="aud-coin-t" textAnchor="middle">$</text></g>
    <rect x="150" y="30" width="84" height="56" rx="12" className="aud-box aud-box-gold" />
    <rect x="162" y="62" width="10" height="16" rx="2" className="aud-bar aud-bar-1" />
    <rect x="178" y="54" width="10" height="24" rx="2" className="aud-bar aud-bar-2" />
    <rect x="194" y="46" width="10" height="32" rx="2" className="aud-bar aud-bar-3" />
    <rect x="210" y="38" width="10" height="40" rx="2" className="aud-bar aud-bar-4" />
    <text x="192" y="100" className="aud-label" textAnchor="middle">Global markets</text>
  </svg>
);

const TILES = [[150, 22], [190, 22], [150, 58], [190, 58]];
const RsuScene = () => (
  <svg viewBox="0 0 240 110" className="aud-svg" aria-hidden="true">
    <rect x="14" y="26" width="64" height="52" rx="12" className="aud-box aud-box-warn aud-rsu-one" />
    <text x="46" y="57" className="aud-label aud-label-strong aud-rsu-one" textAnchor="middle">1 stock</text>
    <path d="M84 52h46" className="aud-dash aud-rsu-arrow" />
    <path d="M124 46l8 6-8 6" className="aud-stroke-blue aud-rsu-arrow" />
    {TILES.map(([x, y], i) => (
      <rect key={`${x}-${y}`} x={x} y={y} width="34" height="30" rx="8" className={`aud-tile aud-tile-${i + 1}`} />
    ))}
    <text x="14" y="100" className="aud-label" textAnchor="start">Risk</text>
    <rect x="42" y="94" width="100" height="7" rx="3.5" className="aud-meter-track" />
    <rect x="42" y="94" width="100" height="7" rx="3.5" className="aud-meter" />
    <text x="212" y="100" className="aud-label" textAnchor="middle">Spread out</text>
  </svg>
);

const BusinessScene = () => (
  <svg viewBox="0 0 240 110" className="aud-svg" aria-hidden="true">
    <rect x="6" y="30" width="52" height="56" rx="12" className="aud-box" />
    <circle cx="32" cy="50" r="7" className="aud-coin-c" />
    <circle cx="32" cy="60" r="7" className="aud-coin-c" />
    <circle cx="32" cy="70" r="7" className="aud-coin-c" />
    <text x="32" y="100" className="aud-label" textAnchor="middle">Surplus</text>
    <path d="M62 58H176" className="aud-dash" />
    <g className="aud-gate">
      <rect x="96" y="28" width="48" height="60" rx="10" className="aud-box aud-box-blue" />
      <circle cx="120" cy="52" r="11" className="aud-gate-c" />
      <path d="M114 52l4 5 8-10" className="aud-check" />
      <text x="120" y="78" className="aud-label aud-label-strong" textAnchor="middle">RBI rules</text>
    </g>
    <g className="aud-coin aud-coin-biz-1"><circle r="6" className="aud-coin-c" /><text y="3" className="aud-coin-t" textAnchor="middle">$</text></g>
    <g className="aud-coin aud-coin-biz-2"><circle r="6" className="aud-coin-c" /><text y="3" className="aud-coin-t" textAnchor="middle">$</text></g>
    <g className="aud-coin aud-coin-biz-3"><circle r="6" className="aud-coin-c" /><text y="3" className="aud-coin-t" textAnchor="middle">$</text></g>
    <circle cx="204" cy="56" r="26" className="aud-box aud-box-gold" />
    <ellipse cx="204" cy="56" rx="11" ry="26" className="aud-globe-line" />
    <path d="M178 56h52M182 43h44M182 69h44" className="aud-globe-line" />
    <text x="204" y="100" className="aud-label" textAnchor="middle">Outside India</text>
  </svg>
);

const InvestorScene = () => (
  <svg viewBox="0 0 240 110" className="aud-svg" aria-hidden="true">
    <rect x="6" y="28" width="60" height="52" rx="12" className="aud-box" />
    <rect x="22" y="44" width="28" height="22" rx="4" className="aud-stroke-blue aud-fill-none" />
    <path d="M30 44v-5h12v5" className="aud-stroke-blue aud-fill-none" />
    <text x="36" y="98" className="aud-label" textAnchor="middle">AIF / PMS</text>
    <path d="M72 54h24" className="aud-dash" />
    <path d="M91 48l7 6-7 6" className="aud-stroke-blue" />
    <rect x="104" y="14" width="130" height="72" rx="12" className="aud-box aud-box-gold" />
    <path d="M114 74H224" className="aud-grid" />
    <path d="M114 58H224" className="aud-grid" />
    <path d="M114 42H224" className="aud-grid" />
    <path d="M116 72L138 62L156 66L180 46L200 40L222 24" className="aud-line" pathLength="1" />
    <circle cx="222" cy="24" r="4.5" className="aud-line-dot" />
    <text x="169" y="100" className="aud-label" textAnchor="middle">Global returns</text>
  </svg>
);

const cards = [
  {
    title: 'NRIs', text: 'Keep your wealth working in global markets, wherever you live.', icon: UsersRound,
    scene: NriScene, caption: 'Money moves from where you live into global markets.',
  },
  {
    title: 'CXOs holding RSUs',
    text: 'Executives in Indian tech companies who want to spread risk beyond one company\'s shares.',
    icon: Laptop, scene: RsuScene, caption: 'One company\'s shares become a spread of holdings.',
  },
  {
    title: 'Business owners', text: 'Put surplus capital to work outside India, under the RBI\'s rules.', icon: Building2,
    scene: BusinessScene, caption: 'Surplus capital passes the RBI\'s rules, then goes global.',
  },
  {
    title: 'Investors in India', text: 'AIF/PMS seeking global returns.', icon: ChartNoAxesCombined,
    scene: InvestorScene, caption: 'AIF / PMS capital reaches for global returns.',
  },
];

export default function AudienceExplainer() {
  const rootRef = useRef(null);
  const [active, setActive] = useState(0);
  const [run, setRun] = useState(0); // bumps to restart a scene
  const [onScreen, setOnScreen] = useState(false);
  const [paused, setPaused] = useState(false);
  const [reduced] = useState(() => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') { setOnScreen(true); return undefined; }
    const io = new IntersectionObserver(([e]) => setOnScreen(e.isIntersecting), { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!onScreen || paused || reduced) return undefined;
    const id = setTimeout(() => { setActive((v) => (v + 1) % cards.length); setRun((v) => v + 1); }, CYCLE_MS);
    return () => clearTimeout(id);
  }, [onScreen, paused, reduced, active, run]);

  const pick = (i) => { setActive(i); setRun((v) => v + 1); };
  const playing = onScreen && !reduced;

  return (
    <div ref={rootRef} className="aud-wrap" onMouseLeave={() => setPaused(false)}>
      <div className="aud-pills" role="tablist" aria-label="Audience">
        {cards.map((c, i) => (
          <button
            key={c.title}
            type="button"
            role="tab"
            aria-selected={active === i}
            className={`aud-pill${active === i ? ' is-on' : ''}`}
            onClick={() => pick(i)}
          >
            <span className="aud-pill-fill" style={{ animationDuration: `${CYCLE_MS}ms`, animationPlayState: paused || !playing ? 'paused' : 'running' }} />
            <span className="aud-pill-text">{c.title}</span>
          </button>
        ))}
      </div>

      <div className="mx-auto mt-6 grid auto-rows-fr max-w-[1840px] items-stretch gap-6 md:grid-cols-2 xl:grid-cols-4">
        {cards.map((card, i) => {
          const Scene = card.scene;
          const live = playing && active === i;
          return (
            <article
              key={card.title}
              data-reveal-card
              style={{ '--reveal-delay': `${i * 80}ms` }}
              className={`aud-card flex flex-col rounded-[28px] border border-[#D6E4F6] bg-white p-7 shadow-[0_8px_24px_rgba(16,32,68,0.04)] sm:p-8`}
              data-active={active === i}
              onMouseEnter={() => { setPaused(true); if (active !== i) pick(i); }}
              onFocus={() => { setPaused(true); if (active !== i) pick(i); }}
              onBlur={() => setPaused(false)}
              tabIndex={0}
            >
              <div className="flex items-center gap-4">
                <div role="img" aria-label={card.title} className="icon-badge inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gold-tint text-gold-text">
                  <card.icon aria-hidden="true" size={24} strokeWidth={1.75} />
                </div>
                <h3 className="brand-serif text-[24px] leading-[1.25] !tracking-normal text-navy xl:text-[25px]">{card.title}</h3>
              </div>
              <div className={`aud-stage mt-5${live ? ' is-live' : ''}`} key={live ? `live-${run}` : 'idle'}>
                <Scene />
              </div>
              <p className="aud-caption mt-3">{card.caption}</p>
              <p className="mt-3 text-[16px] leading-[26px] text-[#475775]">{card.text}</p>
            </article>
          );
        })}
      </div>
    </div>
  );
}
