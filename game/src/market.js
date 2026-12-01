// Sage's Terrace — market.js
// Coins in, seeds out, harvest in, coins out. Buying and selling are the
// only ways coins move, and neither ever touches the network.

import { cropById, sellPrice } from './crops.js';
import { seasonIndexOf } from './state.js';
import { setMessage } from './seasons.js';

// Buy one seed of a crop when the purse allows it.
export function buySeed(state, cropId) {
  const crop = cropById(cropId);
  if (!crop) return false;
  if (state.coins < crop.price) {
    setMessage(state, `Not enough coins for ${crop.name.toLowerCase()} seeds (${crop.price}c). Sell some harvest first.`);
    return false;
  }
  state.coins -= crop.price;
  state.seeds[cropId] = (state.seeds[cropId] ?? 0) + 1;
  return true;
}

// What the whole harvest basket is worth right now, at today's prices.
export function harvestValue(state) {
  const season = seasonIndexOf(state.day);
  let total = 0;
  for (const crop of ['radish', 'tomato', 'pumpkin', 'sunflower']) {
    total += (state.harvest[crop] ?? 0) * sellPrice(cropById(crop), season);
  }
  return total;
}

// Sell everything in the harvest basket at today's prices.
export function sellHarvest(state) {
  const value = harvestValue(state);
  if (value <= 0) {
    setMessage(state, 'Nothing to sell yet — harvest a ready crop first.');
    return 0;
  }
  for (const crop of Object.keys(state.harvest)) state.harvest[crop] = 0;
  state.coins += value;
  state.coinsEarned += value;
  setMessage(state, `Sold the harvest at the market stall for ${value} coins.`, 6);
  return value;
}

export function canAfford(state, cropId) {
  const crop = cropById(cropId);
  return !!crop && state.coins >= crop.price;
}
