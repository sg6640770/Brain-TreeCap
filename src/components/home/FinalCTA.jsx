import { useRef } from 'react';
import { ArrowRight } from 'lucide-react';
import { PrimaryButton } from '../common/Buttons';
import { APP_INSTALL_URL, CALENDLY_URL } from '../../constants/siteLinks';
import useOnScreen from '../../hooks/useOnScreen';

/* ---------- Market-wave background (decorative, deterministic, loops seamlessly) ---------- */

const PERIOD = 920; // one wave period = the CTA panel's max width
const WAVE_HEIGHT = 220;
const POINTS = 36;

function mulberry32(seed) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function buildWave({ seed, base, amp }) {
  const rand = mulberry32(seed);
  const ys = [];
  let y = base;
  for (let i = 0; i < POINTS; i += 1) {
    y += (rand() - 0.5) * amp - (y - base) * 0.12;
    ys.push(Math.min(WAVE_HEIGHT - 12, Math.max(12, y)));
  }
  // close the loop so the second period starts exactly where the first ends
  ys[POINTS - 1] = ys[0];
  for (let k = 1; k <= 4; k += 1) {
    const idx = POINTS - 1 - k;
    ys[idx] = ys[idx] * (k / 5) + ys[0] * (1 - k / 5);
  }
  const step = PERIOD / (POINTS - 1);
  const pts = [];
  for (let p = 0; p < 2; p += 1) {
    for (let i = p === 0 ? 0 : 1; i < POINTS; i += 1) {
      pts.push([p * PERIOD + i * step, ys[i]]);
    }
  }
  const line = pts.map(([x, py], i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(1)} ${py.toFixed(1)}`).join(' ');
  let peak = 0;
  ys.forEach((v, i) => { if (v < ys[peak]) peak = i; });
  const peaks = [[peak * step, ys[peak]], [PERIOD + peak * step, ys[peak]]];
  return { line, area: `${line} L${2 * PERIOD} ${WAVE_HEIGHT} L0 ${WAVE_HEIGHT} Z`, peaks };
}

const WAVES = [
  { key: 'blue', ...buildWave({ seed: 42, base: 95, amp: 30 }), stroke: '#7FA2FF', width: 1.5, opacity: 0.3, speed: '40s' },
  { key: 'white', ...buildWave({ seed: 21, base: 150, amp: 26 }), stroke: '#FFFFFF', width: 1.5, opacity: 0.22, speed: '55s' },
  { key: 'gold', ...buildWave({ seed: 7, base: 120, amp: 34 }), stroke: '#F7CD62', width: 2, opacity: 0.45, speed: '28s', gold: true },
];

const CANDLES = (() => {
  const rand = mulberry32(99);
  return Array.from({ length: 46 }, () => Math.round(14 + rand() * 38));
})();

function CtaWaves() {
  return (
    <div aria-hidden="true" className="cta-waves">
      {WAVES.map((wave) => (
        <svg
          key={wave.key}
          className="cta-wave"
          style={{ '--wave-speed': wave.speed }}
          width={2 * PERIOD}
          height={WAVE_HEIGHT}
          viewBox={`0 0 ${2 * PERIOD} ${WAVE_HEIGHT}`}
          focusable="false"
        >
          {wave.gold && (
            <>
              <defs>
                <linearGradient id="cta-wave-fill" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" stopColor="#F7CD62" stopOpacity="0.08" />
                  <stop offset="100%" stopColor="#F7CD62" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path d={wave.area} fill="url(#cta-wave-fill)" />
            </>
          )}
          <path
            d={wave.line}
            fill="none"
            stroke={wave.stroke}
            strokeWidth={wave.width}
            strokeLinejoin="round"
            strokeLinecap="round"
            opacity={wave.opacity}
          />
          {wave.gold && wave.peaks.map(([x, y]) => (
            <g key={x} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}>
              <circle r="4" fill="#F7CD62" className="cta-wave-ping" />
              <circle r="4" fill="#F7CD62" />
            </g>
          ))}
        </svg>
      ))}
      <div className="cta-candles">
        {CANDLES.map((height, i) => (
          <span key={i} className="cta-candle" style={{ '--h': `${height}px`, '--i': i }} />
        ))}
      </div>
    </div>
  );
}

export default function FinalCTA() {
  const panelRef = useRef(null);
  const onScreen = useOnScreen(panelRef);

  return (
    <section data-reveal className="bg-white px-4 py-8 sm:px-6 xl:py-[90px]">
      <div
        ref={panelRef}
        className={`cta-panel relative isolate mx-auto flex min-h-[358px] max-w-[920px] flex-col items-center justify-center overflow-hidden rounded-[40px] px-6 py-[70px] text-center text-white sm:px-10${onScreen ? ' is-live' : ''}`}
      >
        <span aria-hidden="true" className="cta-dots" />
        <span aria-hidden="true" className="cta-orb cta-orb-a" />
        <span aria-hidden="true" className="cta-orb cta-orb-b" />
        <CtaWaves />
        <div className="relative z-10 flex flex-col items-center">
          <h2 className="brand-serif text-[36px] leading-[1.2] !tracking-normal text-white md:text-[48px]">Start with one account.</h2>
          <p className="mt-4 text-[16px] leading-6 text-[#C9D6F5]">Start from India. Invest in the world.</p>
          <div className="mt-8 flex w-full flex-col items-center gap-3 md:w-auto md:flex-row md:gap-4">
            <PrimaryButton
              size="cta"
              href={APP_INSTALL_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="cta-glow !h-[54px] w-full max-w-[320px] md:!h-[62px] md:w-auto md:max-w-none"
            >
              Start investing
            </PrimaryButton>
            <a
              href={CALENDLY_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-[54px] w-full max-w-[320px] items-center justify-center gap-2 rounded-[14px] border border-white/35 bg-white/5 px-6 text-[16px] font-semibold text-white transition-colors hover:border-white/60 hover:bg-white/10 md:h-[62px] md:w-auto md:max-w-none"
            >
              Speak with the team <ArrowRight aria-hidden="true" size={16} strokeWidth={2} />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
