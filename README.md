# BrainTree Capital website

React 19 + Vite + Tailwind CSS + three.js (hero globe).

## Run it locally

1. Install Node.js 20 or newer (https://nodejs.org). Check with `node -v`.
2. Open a terminal in this folder (the one containing `package.json`).
3. Install packages (first time only, needs internet):

       npm install

4. Start the dev server:

       npm run dev

5. Open the address it prints, usually http://localhost:5173. Edits reload automatically.

### Other commands

| Command | What it does |
| --- | --- |
| `npm run build` | Creates the production site in the `out/` folder |
| `npm run preview` | Serves the built `out/` folder at http://localhost:4173 to check the real build |
| `npm run lint` | Runs the linter |

To deploy, upload the contents of `out/` (or point Netlify / Vercel at this repo with build command `npm run build` and publish directory `out`).

Troubleshooting: if the page is blank after `npm install`, delete the `node_modules` folder and `package-lock.json`, then run `npm install` again. If port 5173 is busy, Vite picks the next free port and prints it.

## Premium update (what changed)

All new styling and motion lives in `src/premium.css` (imported in `src/main.jsx`). Remove that one import to return to the previous look.

Motion
- Header: scroll-spy underline that follows the section you are reading, thin gold-to-blue reading-progress bar, animated mobile menu.
- Hero: headline lines rise out of a mask, gold line draws under each "Multi ..." phrase, supporting copy and buttons stagger in, soft drifting background glows.
- "What goes wrong": the X marks draw themselves.
- Portfolio phone: gentle float and a gold dot orbiting the outer ring (value count-up and chart were already there).
- Barbell: the two sides slide in, the bar draws, the hub pops.
- Safety cards: staggered entrance, icon ping, gold edge on hover.
- Final call to action: slowly moving gradient, floating light orbs, dotted texture.
- Buttons: lift and light sweep on hover. Cards: icon badge tilts on hover.
- Route changes fade in.
- Everything switches off when the visitor's device asks for reduced motion.

Fixes and cleanup
- Footer: "Why Uss" corrected to "Why Us"; footer content now sits inside padded margins at all widths.
- Page can no longer scroll sideways because of decorative glows.
- "Our portfolios" no longer appears twice (small label above the heading removed).
- Repeated pill markup replaced by the shared `brand-pill` class; dead commented-out code and unused imports removed from `src/App.jsx`.
- "Hypothetical figures" note made darker for readability; full stop added to the last "What goes wrong" line.
- `out/` rebuilt so it matches the source.
