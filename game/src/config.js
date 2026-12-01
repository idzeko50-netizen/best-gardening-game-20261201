// Sage's Terrace — config.js
// One place for every number, name and colour the game uses, so the other
// files can stay about behaviour. Nothing here touches the network or the DOM.

export const VIEW = { width: 1280, height: 800 };

// A day lasts this long in real seconds before it ends on its own; the
// player can always end it sooner with the End Day button or the N key.
export const DAY_SECONDS = 75;

export const START_COINS = 20;
export const START_SEEDS = { radish: 4, tomato: 3, pumpkin: 1, sunflower: 2 };
export const BED_COLS = 6;
export const BED_ROWS = 4;
export const BED_COUNT = BED_COLS * BED_ROWS;
// The top-right bed is the greenhouse bed: glass-framed, it keeps one crop
// alive through Winter when nothing outdoors grows.
export const GREENHOUSE_BED = 5;

// The palette is the garden's own: terracotta walls, sage leaves, cream
// plaster, dark soil. One accent (terracotta) does all the calling-out.
export const PALETTE = {
  cream: '#f7f2e4',
  creamDark: '#efe7d2',
  plaster: '#f3ead6',
  terracotta: '#c46a45',
  terracottaDark: '#a5502f',
  sage: '#7d8f57',
  sageDark: '#5c6e3e',
  leaf: '#4a5d3a',
  leafLight: '#6b8448',
  soil: '#6b4a2f',
  soilWet: '#4e3421',
  soilDry: '#8a6a48',
  stone: '#d9c7a7',
  stoneDark: '#b8a684',
  ink: '#3a2f24',
  inkSoft: '#6d5c48',
  gold: '#e0a83c',
  water: '#7fb3c8',
  waterDark: '#5b8fa8',
  white: '#fffdf6',
};

// Crops pay off on different schedules — that is the game's real choice.
// days: watered days to reach ready. price: what one seed costs.
// sell: coins one harvested crop earns. bonus: the season that doubles it.
export const CROPS = [
  { id: 'radish', name: 'Radish', days: 1, price: 2, sell: 5, bonus: 'Spring',
    blurb: 'Fast and cheap — ready tomorrow.' },
  { id: 'tomato', name: 'Tomato', days: 2, price: 5, sell: 12, bonus: 'Winter',
    blurb: 'Steady mid-season earner.' },
  { id: 'sunflower', name: 'Sunflower', days: 3, price: 6, sell: 14, bonus: 'Summer',
    blurb: 'Worth double in Summer.' },
  { id: 'pumpkin', name: 'Pumpkin', days: 4, price: 10, sell: 30, bonus: 'Autumn',
    blurb: 'Slow, rich, worth the wait.' },
];

export const SEASONS = [
  { name: 'Spring', days: 5, bonus: 'radish', tint: '#f2e3c8', sky: '#fdf6e3' },
  { name: 'Summer', days: 5, bonus: 'sunflower', tint: '#f7e9b8', sky: '#fff3c4' },
  { name: 'Autumn', days: 5, bonus: 'pumpkin', tint: '#f0d9b5', sky: '#fbeed3' },
  { name: 'Winter', days: 5, bonus: 'tomato', tint: '#dfe8ee', sky: '#eef3f6' },
];

export const SEASON_LENGTH = 5;
export const TOTAL_DAYS = SEASONS.length * SEASON_LENGTH;

// Weather for a day: rain waters every bed for free, wind dries the soil
// faster at dusk, sun is plain good growing weather.
export const WEATHER = {
  sun: { label: 'Sunny', chance: 0.55 },
  rain: { label: 'Rain', chance: 0.25 },
  wind: { label: 'Windy', chance: 0.20 },
};

// ---- Layout: every rectangle the renderer draws and the input tests ----
export const LAYOUT = {
  topBar: { x: 0, y: 0, w: 1280, h: 64 },
  leftRail: { x: 0, y: 64, w: 150, h: 576 },
  garden: { x: 150, y: 64, w: 1130, h: 576 },
  bottomRail: { x: 0, y: 640, w: 1280, h: 160 },
  // Bed grid, centred in the garden area.
  bed: { w: 128, h: 100, gapX: 14, gapY: 14, x0: 261, y0: 122 },
  shed: { x: 196, y: 78, w: 150, h: 40 },
  pond: { x: 1100, y: 596, w: 140, h: 38 },
  compost: { x: 186, y: 598, w: 130, h: 36 },
};

export function bedRect(index) {
  const col = index % BED_COLS;
  const row = Math.floor(index / BED_COLS);
  const b = LAYOUT.bed;
  return {
    x: b.x0 + col * (b.w + b.gapX),
    y: b.y0 + row * (b.h + b.gapY),
    w: b.w,
    h: b.h,
  };
}

export function bedAtPoint(x, y) {
  for (let i = 0; i < BED_COUNT; i += 1) {
    const r = bedRect(i);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return i;
  }
  return -1;
}

// Seed slots live in the left rail, one per crop, in CROPS order.
export function seedSlotRect(i) {
  return { x: 10, y: 118 + i * 96, w: 130, h: 86 };
}
export function seedBuyRect(i) {
  const s = seedSlotRect(i);
  return { x: s.x + s.w - 34, y: s.y + s.h - 30, w: 28, h: 24 };
}

// Harvest slots and the market stall live in the bottom rail.
export function harvestSlotRect(i) {
  return { x: 180 + i * 150, y: 668, w: 138, h: 92 };
}
export function sellButtonRect() {
  return { x: 800, y: 676, w: 150, h: 76 };
}
export function endDayButtonRect() {
  return { x: 1130, y: 12, w: 104, h: 40 };
}
export function muteButtonRect() {
  return { x: 1088, y: 12, w: 34, h: 40 };
}
export function calendarRect() {
  return { x: 430, y: 8, w: 480, h: 48 };
}
