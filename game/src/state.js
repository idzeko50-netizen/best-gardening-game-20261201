// Sage's Terrace — state.js
// The whole game in one plain object, and the functions that make a fresh
// one. Beds carry their crop, watered days, moisture, weeds and aphids;
// the player carries coins, seeds, harvest and the tool in hand.

import {
  BED_COUNT, DAY_SECONDS, GREENHOUSE_BED, SEASON_LENGTH, SEASONS,
  START_COINS, START_SEEDS, TOTAL_DAYS,
} from './config.js';
import { createRandom } from './random.js';

export function seasonIndexOf(day) {
  return Math.min(SEASONS.length - 1, Math.floor((day - 1) / SEASON_LENGTH));
}

export function seasonOf(day) {
  return SEASONS[seasonIndexOf(day)];
}

export function dayInSeason(day) {
  return ((day - 1) % SEASON_LENGTH) + 1;
}

export function createState(seed) {
  const rng = createRandom(seed);
  const beds = [];
  for (let i = 0; i < BED_COUNT; i += 1) {
    beds.push({
      crop: null, // crop id or null when the bed is empty
      wateredDays: 0, // watered days banked toward readiness
      moisture: 0, // 0 dry, 1 damp, 2 soaked — carries between days
      weed: false,
      aphids: false,
      greenhouse: i === GREENHOUSE_BED,
    });
  }
  return {
    rng,
    seed,
    day: 1,
    coins: START_COINS,
    seeds: { ...START_SEEDS },
    harvest: { radish: 0, tomato: 0, pumpkin: 0, sunflower: 0 },
    beds,
    weather: 'sun',
    dayTimeLeft: DAY_SECONDS,
    selectedSeed: 'radish',
    tool: 'can', // the watering can starts in hand
    mouse: { x: 640, y: 400, inside: false },
    ladybug: false,
    ladybugPos: { x: 0, y: 0 },
    message: 'Welcome to Sage\u2019s Terrace. Pick a seed, plant a bed, keep it watered.',
    messageUntil: 0,
    muted: false,
    helpOpen: false,
    coinsEarned: 0,
    harvestedCount: 0,
    plantedCount: 0,
    daysPlayed: 0,
    particles: [],
    time: 0, // seconds since the game started, drives animation
  };
}

// A fresh state for a new game, keeping the same seed.
export function resetState(state) {
  const fresh = createState(state.seed);
  Object.keys(fresh).forEach((key) => { state[key] = fresh[key]; });
  return state;
}

export function nextDayNumber(day) {
  return day >= TOTAL_DAYS ? 1 : day + 1;
}
