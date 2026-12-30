// Single source of truth for brand look. Colours are sampled from Monica's app icon and App Store art;
// UI images are cut from Monica's App Store screenshots by scripts/brand-assets.py.
export const BRAND = {
  name: 'MONICA',
  screen: 'brand/screen.png',
  tiles: ['airtime', 'electricity', 'data', 'tv'].map((n) => `brand/${n}.png`),
  colors: { primary: '#00992a', accent: '#a3dc10', white: '#f4fff6', black: '#010402' },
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
