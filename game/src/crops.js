// Sage's Terrace — crops.js
// Everything a crop is: how long it takes, what it earns, which season
// doubles it, and which visible stage a number of watered days means.

import { CROPS, SEASONS } from './config.js';

export function cropById(id) {
  return CROPS.find((c) => c.id === id) ?? null;
}

// Growth stages, drawn recognisably: 0 seed, 1 sprout, 2 growing,
// 3 mature, 4 ready to harvest.
export const STAGE_NAMES = ['seed', 'sprout', 'growing', 'mature', 'ready'];

export function stageName(stage) {
  return STAGE_NAMES[stage] ?? 'seed';
}

// Watered days so far -> visible stage. A crop is ready only after its
// full number of watered days; before that the stage tracks the fraction.
export function growthStage(crop, wateredDays) {
  if (wateredDays <= 0) return 0;
  if (wateredDays >= crop.days) return 4;
  return Math.min(3, 1 + Math.floor((wateredDays / crop.days) * 3));
}

export function isReady(crop, wateredDays) {
  return wateredDays >= crop.days;
}

// The season whose calendar rewards this crop (its name, for the HUD).
export function bonusSeasonName(crop) {
  return crop.bonus;
}

// What one harvested crop sells for on a given day: double when the day's
// season is the crop's bonus season.
export function sellPrice(crop, seasonIndex) {
  const season = SEASONS[seasonIndex];
  return season && season.bonus === crop.id ? crop.sell * 2 : crop.sell;
}

export function isBonusToday(crop, seasonIndex) {
  const season = SEASONS[seasonIndex];
  return !!season && season.bonus === crop.id;
}
