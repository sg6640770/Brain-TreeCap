// Illustrative only: percentage moves are hard-coded sample values, NOT live prices.
const TICKER_ITEMS = [
  { name: 'S&P 500 ETF', dir: 'up', move: '0.42' },
  { name: 'Nasdaq 100 ETF', dir: 'up', move: '0.67' },
  { name: 'Global Equity', dir: 'up', move: '0.31' },
  { name: 'Emerging Markets', dir: 'down', move: '0.18' },
  { name: 'Europe ETF', dir: 'up', move: '0.22' },
  { name: 'Gold', dir: 'up', move: '0.25' },
  { name: 'US Treasuries', dir: 'down', move: '0.05' },
  { name: 'USD/INR', dir: 'up', move: '0.08' },
];

function TickerList({ hidden = false }) {
  return (
    <ul className="market-ticker-list" aria-hidden={hidden ? 'true' : undefined}>
      {TICKER_ITEMS.map((item) => (
        <li key={item.name} className="ticker-item">
          <span className="ticker-name">{item.name}</span>
          <span className={`ticker-move ticker-${item.dir}`}>
            <span aria-hidden="true">{item.dir === 'up' ? '\u25B2' : '\u25BC'}</span>
            <span className="sr-only">{item.dir === 'up' ? 'up' : 'down'}</span>
            {item.move}%
          </span>
        </li>
      ))}
    </ul>
  );
}

export default function MarketTicker() {
  return (
    <div
      className="market-ticker"
      role="region"
      aria-label="Illustrative market movement, not live prices"
    >
      <div className="market-ticker-badge">
        <span aria-hidden="true" className="market-ticker-dot" />
        <span>
          <span className="hidden sm:inline">Markets &middot; </span>Illustrative
        </span>
      </div>
      <div className="market-ticker-viewport">
        <div className="market-ticker-track">
          <TickerList />
          <TickerList hidden />
        </div>
      </div>
    </div>
  );
}
