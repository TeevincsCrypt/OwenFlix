// Single source of truth for brand look, copy and claims.
// PLACEHOLDERS: `colors` and the wordmark stand in until official Monica assets are supplied.
//  - logo: put an SVG in public/brand and set `logoSvg` to e.g. 'brand/logo.svg' -> it is extruded everywhere.
//  - screen: put a real app screenshot in public/brand and set `screen` to e.g. 'brand/screen.png'.
export const BRAND = {
  name: 'MONICA',
  logoSvg: null as string | null,
  screen: null as string | null,
  colors: { violet: '#7a35ff', lilac: '#b79bff', white: '#f6f2ff', black: '#020104' },
};
export const DURATION = 90;
export const CHAPTERS = [
  { t: 0, name: 'Awakening' },
  { t: 12, name: 'Another dimension' },
  { t: 26, name: 'USDT to naira' },
  { t: 43, name: 'Everyday payments' },
  { t: 60, name: 'Monica' },
  { t: 75, name: 'Money moves differently' },
];
