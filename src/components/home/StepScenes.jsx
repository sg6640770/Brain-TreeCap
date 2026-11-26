/*
  Mini looping scenes for "Get started in 4 simple steps". Shown inside the step cards.
  The card that is "live" replays its scene (CSS in explainers.css); base styles = finished frame.
*/

export const SignupScene = () => (
  <svg viewBox="0 0 220 96" className="hw-svg" aria-hidden="true">
    <rect x="8" y="6" width="130" height="84" rx="12" className="hw-box" />
    <circle cx="28" cy="26" r="8" className="hw-fill-blue" />
    <rect x="44" y="22" width="80" height="8" rx="4" className="hw-track" />
    <rect x="44" y="22" width="80" height="8" rx="4" className="hw-fill hw-fill-1" />
    <rect x="20" y="42" width="106" height="8" rx="4" className="hw-track" />
    <rect x="20" y="42" width="106" height="8" rx="4" className="hw-fill hw-fill-2" />
    <rect x="20" y="62" width="106" height="20" rx="8" className="hw-btn" />
    <text x="73" y="76" className="hw-btn-t" textAnchor="middle">Sign up</text>
    <g className="hw-pop">
      <circle cx="176" cy="40" r="22" className="hw-ok-bg" />
      <path d="M165 40l8 9 14-17" className="hw-ok" />
    </g>
    <text x="176" y="82" className="hw-label" textAnchor="middle">Account ready</text>
  </svg>
);

export const KycScene = () => (
  <svg viewBox="0 0 220 96" className="hw-svg" aria-hidden="true">
    <rect x="8" y="10" width="130" height="76" rx="12" className="hw-box" />
    <rect x="20" y="24" width="34" height="40" rx="6" className="hw-photo" />
    <circle cx="37" cy="38" r="7" className="hw-fill-blue" />
    <path d="M26 60c2-8 6-10 11-10s9 2 11 10" className="hw-stroke-blue" />
    <rect x="66" y="26" width="60" height="7" rx="3.5" className="hw-track hw-line-1" />
    <rect x="66" y="42" width="48" height="7" rx="3.5" className="hw-track hw-line-2" />
    <rect x="66" y="58" width="56" height="7" rx="3.5" className="hw-track hw-line-3" />
    <rect x="12" y="10" width="122" height="3" rx="1.5" className="hw-scan" />
    <g className="hw-pop hw-pop-late">
      <circle cx="176" cy="40" r="22" className="hw-ok-bg" />
      <path d="M165 40l8 9 14-17" className="hw-ok" />
    </g>
    <text x="176" y="82" className="hw-label" textAnchor="middle">Verified</text>
  </svg>
);

export const ResidentScene = () => (
  <svg viewBox="0 0 220 96" className="hw-svg" aria-hidden="true">
    <rect x="6" y="22" width="52" height="56" rx="10" className="hw-box hw-box-gold" />
    <path d="M14 38l18-10 18 10z" className="hw-bank" />
    <path d="M18 42v22M28 42v22M38 42v22M48 42v22M14 68h36" className="hw-bank-l" />
    <text x="32" y="90" className="hw-label" textAnchor="middle">Your bank</text>
    <path d="M60 50H150" className="hw-dash" />
    <g className="hw-lrs"><rect x="88" y="34" width="34" height="32" rx="9" className="hw-lrs-box" /><text x="105" y="54" className="hw-lrs-t" textAnchor="middle">LRS</text></g>
    <g className="hw-coin hw-coin-1"><circle r="6" className="hw-coin-c" /><text y="3" className="hw-coin-t" textAnchor="middle">$</text></g>
    <g className="hw-coin hw-coin-2"><circle r="6" className="hw-coin-c" /><text y="3" className="hw-coin-t" textAnchor="middle">$</text></g>
    <g className="hw-coin hw-coin-3"><circle r="6" className="hw-coin-c" /><text y="3" className="hw-coin-t" textAnchor="middle">$</text></g>
    <circle cx="184" cy="50" r="26" className="hw-box hw-box-gold" />
    <ellipse cx="184" cy="50" rx="11" ry="26" className="hw-globe" />
    <path d="M158 50h52M162 37h44M162 63h44" className="hw-globe" />
    <text x="184" y="90" className="hw-label" textAnchor="middle">Global</text>
  </svg>
);
