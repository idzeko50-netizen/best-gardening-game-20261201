// Sage's Terrace — shots.js
// The screenshot scenes behind ?shot=garden|planting|harvest|autumn.
// Each one plays the real rules forward from a fresh garden for a fixed
// number of days, following a written planting plan, so the frame is what
// real play really looks like — and the same seed always gives the same
// frame. Shot states are states real play can reach, never composites.

import { endDay, harvestBed, plantBed, waterBed } from './beds.js';
import { buySeed, sellHarvest } from './market.js';
import { pullWeed, spawnNightPests, updateLadybug } from './pests.js';
import { startDay } from './seasons.js';
import { bedRect } from './config.js';

function waterAll(state) {
  for (let i = 0; i < state.beds.length; i += 1) waterBed(state, i);
}

function plantMany(state, pairs) {
  for (const [bed, crop] of pairs) {
    // A gardener pulls the weeds before planting, as real play would.
    if (state.beds[bed].weed) pullWeed(state, bed);
    plantBed(state, bed, crop);
  }
}

function harvestMany(state, beds) {
  for (const bed of beds) harvestBed(state, bed);
}

// Play one day: harvest what's ready, sell the basket so the coins fund
// the plan's seed buys, plant, water everything, then end the day
// (growth, pests, fresh weather).
function playDay(state, plan) {
  if (plan.harvest) harvestMany(state, plan.harvest);
  if (plan.sell) sellHarvest(state);
  if (plan.buy) for (const crop of plan.buy) buySeed(state, crop);
  if (plan.plant) plantMany(state, plan.plant);
  waterAll(state);
  endDay(state, startDay);
  spawnNightPests(state);
  updateLadybug(state);
}

// The cover: Summer, day 3, beds at every stage — sprouts, growing,
// mature and ready — the can in hand over a bed, full seed and harvest
// rails, the calendar on Summer.
function stageGarden(state) {
  const days = [
    { plant: [[0, 'radish'], [1, 'radish'], [2, 'tomato'], [3, 'tomato'], [6, 'sunflower'], [7, 'sunflower'], [8, 'pumpkin']] },
    { buy: ['radish', 'radish', 'tomato', 'sunflower'], plant: [[4, 'radish'], [5, 'radish'], [9, 'tomato'], [10, 'tomato']], harvest: [0, 1] },
    { plant: [[11, 'sunflower'], [12, 'sunflower'], [13, 'pumpkin']], harvest: [2, 3, 4, 5], sell: true, buy: ['pumpkin', 'sunflower', 'sunflower'] },
    { buy: ['tomato', 'tomato', 'radish'], plant: [[14, 'tomato'], [15, 'tomato']], harvest: [6, 7, 9, 10] },
    { buy: ['radish', 'radish', 'radish'], plant: [[16, 'radish'], [17, 'radish'], [18, 'radish']], sell: true },
    { buy: ['pumpkin', 'pumpkin', 'sunflower'], plant: [[19, 'pumpkin'], [20, 'pumpkin'], [21, 'sunflower']], harvest: [14, 15, 16, 17, 18] },
    { buy: ['radish', 'tomato', 'sunflower', 'radish', 'sunflower', 'radish', 'radish', 'tomato', 'tomato', 'radish', 'radish', 'radish', 'radish'], plant: [[0, 'radish'], [1, 'tomato'], [2, 'sunflower'], [22, 'radish'], [23, 'sunflower'], [6, 'radish'], [7, 'radish'], [9, 'tomato'], [10, 'tomato'], [14, 'radish'], [15, 'radish'], [16, 'radish'], [17, 'radish']], harvest: [8] },
  ];
  for (const plan of days) playDay(state, plan);
  // Day 8 now: Summer, day 3. Sell the basket so the coins show the payoff.
  sellHarvest(state);
  // Fresh seeds in the soil, unwatered — the seed stage, on the shot day.
  for (const [bed, crop] of [[3, 'radish'], [4, 'tomato'], [5, 'sunflower']]) {
    if (state.beds[bed].weed) pullWeed(state, bed);
    buySeed(state, crop);
    plantBed(state, bed, crop);
  }
  state.tool = 'can';
  state.selectedSeed = 'tomato';
  // The can in hand, hovering a bed that still needs water.
  const r = bedRect(3);
  state.mouse = { x: r.x + r.w / 2, y: r.y + r.h / 2, inside: true };
  state.message = 'Summer, day 3 — sunflowers earn double this season.';
  state.messageUntil = 9999;
  return { screen: 'play' };
}

// Day 1 in Spring: the first plantings, fresh soil, the can already in hand.
function stagePlanting(state) {
  plantMany(state, [[0, 'radish'], [1, 'radish'], [2, 'tomato'], [3, 'tomato'], [6, 'sunflower'], [7, 'sunflower'], [8, 'pumpkin'], [12, 'radish']]);
  waterBed(state, 0);
  waterBed(state, 1);
  state.tool = 'can';
  state.selectedSeed = 'radish';
  const r = bedRect(3);
  state.mouse = { x: r.x + r.w / 2, y: r.y + r.h / 2, inside: true };
  state.message = 'Spring, day 1 — plant your first seeds.';
  state.messageUntil = 9999;
  return { screen: 'play' };
}

// Autumn, day 2: pumpkins ready in a row, baskets full, coins in the purse.
function stageHarvest(state) {
  const days = [
    { plant: [[0, 'pumpkin'], [6, 'radish'], [7, 'radish'], [8, 'tomato'], [9, 'tomato']] },
    { buy: ['radish', 'radish'], plant: [[12, 'radish'], [13, 'radish']], harvest: [6, 7] },
    { buy: ['sunflower'], plant: [[10, 'sunflower'], [11, 'sunflower']], harvest: [8, 9] },
    { buy: ['pumpkin'], plant: [[1, 'pumpkin']], harvest: [12, 13] },
    { harvest: [0], plant: [[14, 'sunflower']], sell: true, buy: ['pumpkin', 'pumpkin', 'tomato'] },
    { plant: [[2, 'pumpkin'], [3, 'pumpkin']], harvest: [10, 11] },
    { buy: ['radish', 'radish', 'radish'], plant: [[16, 'radish'], [17, 'radish']] },
    { buy: ['pumpkin'], plant: [[18, 'pumpkin']], harvest: [16, 17] },
    { buy: ['pumpkin'], plant: [[19, 'pumpkin']], harvest: [14], sell: true, buy: ['tomato', 'tomato'] },
    { buy: ['radish', 'radish', 'tomato', 'tomato'], plant: [[20, 'tomato'], [21, 'tomato'], [6, 'radish'], [7, 'radish'], [8, 'tomato'], [9, 'tomato']], harvest: [2, 3] },
    { buy: ['radish', 'sunflower', 'sunflower', 'radish', 'radish'], plant: [[22, 'radish'], [23, 'radish'], [10, 'sunflower'], [11, 'sunflower'], [12, 'radish'], [13, 'radish']] },
  ];
  for (const plan of days) playDay(state, plan);
  // Day 12: Autumn, day 2. Harvest the ready pumpkins but keep the basket.
  harvestBed(state, 1);
  harvestBed(state, 18);
  state.tool = 'can';
  state.selectedSeed = 'pumpkin';
  const r = bedRect(19);
  state.mouse = { x: r.x + r.w / 2, y: r.y + r.h / 2, inside: true };
  state.message = 'Autumn, day 2 — pumpkins earn double this season.';
  state.messageUntil = 9999;
  return { screen: 'play' };
}

// Autumn, day 4: the season change on the calendar, pumpkins ready, a
// weed or two the player has not pulled yet.
function stageAutumn(state) {
  const days = [
    { plant: [[0, 'pumpkin'], [6, 'sunflower'], [7, 'sunflower'], [8, 'radish'], [9, 'radish']] },
    { buy: ['radish', 'radish'], plant: [[12, 'radish'], [13, 'radish']], harvest: [8, 9] },
    { buy: ['tomato'], plant: [[10, 'tomato'], [11, 'tomato']], harvest: [12, 13] },
    { buy: ['pumpkin'], plant: [[1, 'pumpkin']], harvest: [6, 7] },
    { harvest: [0, 10, 11], sell: true, buy: ['pumpkin', 'sunflower'], plant: [[2, 'pumpkin'], [14, 'sunflower']] },
    { buy: ['radish', 'radish', 'radish'], plant: [[16, 'radish'], [17, 'radish']] },
    { buy: ['pumpkin'], plant: [[18, 'pumpkin']], harvest: [16, 17] },
    { buy: ['pumpkin'], plant: [[19, 'pumpkin'], [20, 'tomato']], harvest: [1] },
    { buy: ['tomato'], plant: [[21, 'tomato']], harvest: [14], sell: true, buy: ['pumpkin'] },
    { plant: [[3, 'pumpkin']], harvest: [2, 20] },
    { buy: ['radish', 'radish', 'tomato'], plant: [[22, 'radish'], [6, 'radish'], [7, 'radish'], [8, 'tomato']], harvest: [21] },
    { buy: ['sunflower', 'sunflower', 'tomato', 'radish'], plant: [[4, 'sunflower'], [9, 'sunflower'], [10, 'tomato'], [11, 'radish']], harvest: [18] },
    { buy: ['sunflower'], plant: [[5, 'sunflower']], harvest: [19] },
  ];
  for (const plan of days) playDay(state, plan);
  // Day 14: Autumn, day 4.
  state.tool = 'can';
  state.selectedSeed = 'pumpkin';
  const r = bedRect(3);
  state.mouse = { x: r.x + r.w / 2, y: r.y + r.h / 2, inside: true };
  state.message = 'Autumn, day 4 — the last pumpkins of the season.';
  state.messageUntil = 9999;
  return { screen: 'play' };
}

export function stageShot(name, state) {
  if (name === 'planting') return stagePlanting(state);
  if (name === 'harvest') return stageHarvest(state);
  if (name === 'autumn') return stageAutumn(state);
  return stageGarden(state);
}
