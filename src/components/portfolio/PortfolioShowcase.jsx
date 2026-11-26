import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { portfolioSeries } from '../../content';
import useInView from '../../hooks/useInView';
import useOnScreen from '../../hooks/useOnScreen';
import PortfolioTour, { TOUR_FOCUS } from './PortfolioTour';

const CHART_WIDTH = 240;
const VISIBLE_POINTS = 12;
const STEP = CHART_WIDTH / (VISIBLE_POINTS - 1); // width of one data step (same as the original chart)
const TICK_MS = 2200; // a new data point every 2.2s
const SLIDE_MS = 1900; // the chart glides left over this long
const BALANCE = 24860.5;
const COST_BASIS = BALANCE - 1240.3; // so the "All time" line stays 1,240.30 / 5.25% at rest
const Y_MIN = 6;
const Y_MAX = 84;

const money = (n) => n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

// SVG y grows downward, so a LOWER y means a HIGHER portfolio value.
function nextPoint(series) {
  const last = series[series.length - 1];
  const mean = series.reduce((sum, y) => sum + y, 0) / series.length;
  const next = last + (Math.random() - 0.5) * 16 + (mean - last) * 0.08 - 0.8;
  return Math.min(Y_MAX, Math.max(Y_MIN, next));
}

// 12 visible points + 1 hidden point waiting just off the right edge (it slides into view).
function seedSeries(range) {
  const base = portfolioSeries[range];
  return [...base, nextPoint(base)];
}

function stepChartPath(values) {
  const points = values.map((y, index) => [index * STEP, y]);
  const line = points.reduce((path, [x, y], index) => (
    index === 0 ? `M${x} ${y}` : `${path} H${x} V${y}`
  ), '');
  const lastX = points[points.length - 1][0];
  return { line, fill: `${line} V90 H${lastX} H0 Z` };
}

function PortfolioPhone({ animateImmediately = false, focus = null }) {
  const [activeRange, setActiveRange] = useState('ALL');
  const [viewRef, inView] = useInView(animateImmediately);
  const onScreen = useOnScreen(viewRef);
  const reduceMotion = typeof window !== 'undefined'
    && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const [value, setValue] = useState(() => (reduceMotion ? BALANCE : 0));
  const [countDone, setCountDone] = useState(false);
  const [series, setSeries] = useState(() => seedSeries('ALL'));
  const [sliding, setSliding] = useState(false);
  const [trend, setTrend] = useState(null); // 'up' | 'down' | null, drives the green/red flash
  const [morph, setMorph] = useState(false); // only morph the line when switching range tabs
  const seriesRef = useRef(series);
  const chart = stepChartPath(series);
  const live = !reduceMotion && countDone;
  const dotY = series[VISIBLE_POINTS - 1];

  useEffect(() => {
    seriesRef.current = series;
  }, [series]);

  // Original count-up of the balance
  useEffect(() => {
    if (!inView || reduceMotion) return undefined;
    let frame = 0;
    const started = performance.now();
    const animate = (now) => {
      const progress = Math.min((now - started) / 800, 1);
      setValue(BALANCE * (1 - (1 - progress) ** 3));
      if (progress < 1) frame = requestAnimationFrame(animate);
      else setCountDone(true);
    };
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [inView, reduceMotion]);

  // Live loop: runs only while the phone is on screen and the browser tab is visible
  useEffect(() => {
    if (!live || !onScreen) return undefined;
    let commitTimer = 0;
    const tick = () => {
      if (document.visibilityState !== 'visible') return;
      setSliding(true);
      commitTimer = window.setTimeout(() => {
        const current = seriesRef.current;
        // the point arriving at the right edge decides how the balance moves
        const delta = (current[VISIBLE_POINTS - 1] - current[VISIBLE_POINTS]) * 1.1;
        setSeries([...current.slice(1), nextPoint(current)]);
        setSliding(false);
        setValue((v) => v + delta);
        setTrend(delta >= 0 ? 'up' : 'down');
        window.setTimeout(() => setTrend(null), 600);
      }, SLIDE_MS);
    };
    const interval = window.setInterval(tick, TICK_MS);
    return () => {
      window.clearInterval(interval);
      window.clearTimeout(commitTimer);
      setSliding(false);
    };
  }, [live, onScreen, activeRange]);

  const selectRange = (range) => {
    setActiveRange(range);
    setSeries(seedSeries(range));
    setSliding(false);
    setMorph(true);
    window.setTimeout(() => setMorph(false), 450);
  };

  const gain = countDone ? value - COST_BASIS : 1240.3;
  const gainPct = (gain / COST_BASIS) * 100;
  const valueColor = trend === 'up' ? 'text-green' : trend === 'down' ? 'text-[#DC2626]' : 'text-navy';

  return (
    <div ref={viewRef} className={`showcase-phone relative z-10 border border-[#1A2340] bg-white shadow-[0_22px_42px_rgba(10,27,61,0.2)] ${inView ? 'is-visible' : ''}`}>
      <div data-focus={focus || undefined} className="phone-screen relative h-full rounded-[12%] bg-white px-[7.333cqw] pb-[6cqw] pt-[5.333cqw]">
        <div aria-hidden="true" className="absolute left-1/2 top-[4cqw] h-[8cqw] w-[28.667cqw] -translate-x-1/2 rounded-full bg-[#0A1B3D]" />
        <div className="flex h-[6cqw] items-center justify-between text-[4cqw] font-semibold leading-none text-navy">
          <span>11:37</span><span>5G</span>
        </div>
        <div className="mt-[4.667cqw] flex items-center gap-[2.667cqw] text-left text-[5.333cqw] font-semibold leading-5 text-navy">
          <span className="h-[6.667cqw] w-[6.667cqw] shrink-0 rounded-full bg-blue" />
          <span>Your portfolio</span>
          {live && (
            <span aria-hidden="true" className="ml-auto inline-flex items-center gap-[1.2cqw] rounded-full bg-[#E6F6F0] px-[2cqw] py-[0.8cqw] text-[2.8cqw] font-bold leading-none tracking-[0.08em] text-[#157F5B]">
              <span className="live-blink h-[1.8cqw] w-[1.8cqw] rounded-full bg-green" />
              LIVE DEMO
            </span>
          )}
        </div>
        <div className={`pf-r pf-balance mt-[4cqw] text-[12cqw] font-bold leading-[1.1] tracking-normal tabular-nums transition-colors duration-500 ${valueColor}`}>
          ${money(value)}
        </div>
        <div className="pf-r pf-balance mt-[1.333cqw] text-[4.667cqw] leading-5 tabular-nums text-green">
          +${money(gain)} ({gainPct.toFixed(2)}%) All time
        </div>
        <div className="pf-r pf-rebalance mt-[4cqw] flex h-[11.333cqw] items-center rounded-[4cqw] bg-gold-tint px-[4cqw] text-[4.333cqw] font-semibold text-gold-text">Quarterly rebalance ready</div>
        <svg className="pf-r pf-chart mt-[4cqw] h-[30cqw] w-full overflow-visible" viewBox="0 0 240 90" role="img" aria-label="Hypothetical portfolio value chart">
          <defs>
            <linearGradient id="portfolio-chart-fill" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="#2150E8" stopOpacity="0.15" />
              <stop offset="100%" stopColor="#2150E8" stopOpacity="0" />
            </linearGradient>
            <clipPath id="portfolio-chart-clip">
              <rect x="0" y="-6" width={CHART_WIDTH} height="102" />
            </clipPath>
          </defs>
          <g clipPath="url(#portfolio-chart-clip)">
            <g
              style={{
                transform: sliding ? `translateX(${-STEP}px)` : 'translateX(0px)',
                transition: sliding ? `transform ${SLIDE_MS}ms linear` : 'none',
              }}
            >
              <path d={chart.fill} fill="url(#portfolio-chart-fill)" />
              <path
                d={chart.line}
                fill="none"
                stroke="#2150E8"
                strokeWidth="2"
                strokeLinejoin="round"
                className={morph ? 'portfolio-chart-line' : undefined}
              />
            </g>
          </g>
          {live && (
            <g
              aria-hidden="true"
              style={{ transform: `translate(${CHART_WIDTH}px, ${dotY}px)`, transition: 'transform 350ms ease' }}
            >
              <circle r="3.4" fill="#2150E8" className="live-ping" />
              <circle r="3.4" fill="#2150E8" stroke="#fff" strokeWidth="1.2" />
            </g>
          )}
        </svg>
        <div className="pf-r pf-chart mt-[1.333cqw] flex items-center justify-between text-[4cqw] leading-4 text-[#475775]">
          {Object.keys(portfolioSeries).map((range) => (
            <button
              key={range}
              type="button"
              aria-pressed={activeRange === range}
              onClick={() => selectRange(range)}
              className={`rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue ${activeRange === range ? 'font-bold text-blue' : 'text-[#475775]'}`}
            >
              {range}
            </button>
          ))}
        </div>
        <div className="pf-r pf-layers mt-[2.667cqw] space-y-[1cqw] text-[4cqw] leading-[6cqw] text-[#475775]">
          {[
            ['Defensive & Income', 105, '#8DA4F0'],
            ['Core Equity', 83, '#4F74EA'],
            ['Smart Beta', 57, '#2150E8'],
            ['Conviction', 30, '#0A1B3D'],
          ].map(([label, width, color], index) => (
            <div key={label} className={`pf-row pf-row-${index + 1} flex h-[7cqw] items-center justify-between`}>
              <span>{label}</span>
              <span
                className="pf-bar h-[2.667cqw] rounded-full"
                style={{
                  width: `${width / 3}cqw`,
                  backgroundColor: color,
                  transform: inView ? 'scaleX(1)' : 'scaleX(0)',
                  transformOrigin: 'left',
                  transition: reduceMotion ? 'none' : `transform 600ms ease ${index * 80}ms`,
                }}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function PortfolioShowcase({ variant = 'home' }) {
  const isSubpage = variant === 'allweather';
  const [tour, setTour] = useState({ step: 0, live: false });
  return (
    <section
      id={isSubpage ? undefined : 'portfolios'}
      data-reveal={isSubpage ? undefined : ''}
      className={`${isSubpage ? 'flex min-h-[calc(100vh-80px)] items-center' : 'py-[60px] xl:py-[84px]'} bg-mist px-4 sm:px-6`}
    >
      <div className="mx-auto grid w-full max-w-[1200px] items-center gap-8 xl:grid-cols-[460px_minmax(0,1fr)] xl:gap-[clamp(24px,6.94vw,100px)]">
        <div className="xl:max-w-[460px]">
          {isSubpage ? (
            <div className="flex items-center gap-2 text-[14px] font-medium text-blue">
              <Link to="/#portfolios" className="hover:text-navy">Portfolios</Link>
              <span aria-hidden="true">/</span>
              <span>All Weather Portfolio</span>
            </div>
          ) : (
            <div className="text-[14px] font-medium text-blue">Your portfolio</div>
          )}
          {isSubpage ? (
            <h1 className="brand-serif mt-4 text-[36px] leading-[1.25] tracking-normal text-navy sm:text-[48px]">All Weather<br />Portfolio</h1>
          ) : (
            <h2 className="brand-serif mt-4 text-[36px] leading-[1.2] !tracking-normal text-navy md:text-[48px] xl:w-max">
              <span className="block whitespace-nowrap">Explore Our</span>
              <span className="block min-[380px]:whitespace-nowrap">Curated Portfolios.</span>
            </h2>
          )}
          <p className="mt-5 max-w-[460px] text-[18px] leading-[1.6] text-[#475775]">
            {isSubpage
              ? 'A global ETF portfolio built on the Layered Pyramid, balanced to hold up in every market season. ETFs only, rebalanced every quarter, from US $10,000.'
              : 'Watch your portfolio grow, see how each of the four layers is doing, and know when we rebalance.'}
          </p>
          {!isSubpage && <PortfolioTour onChange={setTour} />}
          {/* <PrimaryButton size="showcase" href="/portfolios/all-weather" className="mt-7">
            {isSubpage ? 'Start investing' : 'See portfolios'}
          </PrimaryButton> */}
        </div>
        <div className="flex justify-center xl:justify-end">
          <div
            className="showcase-panel relative flex w-full max-w-[640px] items-center justify-center overflow-hidden rounded-[40px] bg-gradient-to-br from-white to-[#DBE6F8]"
            style={{ width: 'min(100%, 640px, calc((100vh - 160px) * 0.941176))' }}
          >
            <div aria-hidden="true" className="showcase-ring showcase-ring-inner absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border-[1.5px] border-[#B9C9F2]" />
            <div aria-hidden="true" className="showcase-ring showcase-ring-outer absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#F2D58A]" />
            <div aria-hidden="true" className="showcase-ring-outer pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full">
              <span className="showcase-orbit"><span className="showcase-orbit-dot" /></span>
            </div>
            <PortfolioPhone animateImmediately={isSubpage} focus={!isSubpage && tour.live ? TOUR_FOCUS[tour.step] : null} />
            <p className="absolute bottom-[1.75%] z-10 text-center text-[13px] leading-5 text-[#5B6B88]">Hypothetical figures for illustrative purposes only</p>
          </div>
        </div>
      </div>
    </section>
  );
}
