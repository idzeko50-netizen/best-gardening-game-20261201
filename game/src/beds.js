// Sage's Terrace — beds.js
// What a bed does: planting, watering, growing overnight, harvesting.
// Moisture carries between days, so watering today still counts tomorrow,
// and a bed only grows on a day it was watered.

import { DAY_SECONDS, SEASONS } from './config.js';
import { cropById, growthStage, isReady } from './crops.js';
import { bedCanGrow, setMessage } from './seasons.js';
import { dayInSeason, nextDayNumber, seasonIndexOf } from './state.js';

// Plant the selected seed in an empty bed. Returns true when it planted.
export function plantBed(state, index, cropId) {
  const bed = state.beds[index];
  const crop = cropById(cropId);
  if (!bed || bed.crop || !crop) return false;
  if (bed.weed) return false;
  if ((state.seeds[cropId] ?? 0) <= 0) {
    setMessage(state, `No ${crop.name.toLowerCase()} seeds left — buy more from the seed rail.`);
    return false;
  }
  state.seeds[cropId] -= 1;
  bed.crop = cropId;
  bed.wateredDays = 0;
  bed.aphids = false;
  state.plantedCount += 1;
  return true;
}

// Water a bed: moisture rises to soaked. Watering a dry bed is what lets
// it grow when the day ends.
export function waterBed(state, index) {
  const bed = state.beds[index];
  if (!bed) return false;
  if (bed.moisture >= 2) return false;
  bed.moisture = 2;
  return true;
}

// Harvest a ready crop into the harvest inventory. Returns the crop id.
export function harvestBed(state, index) {
  const bed = state.beds[index];
  if (!bed || !bed.crop) return null;
  const crop = cropById(bed.crop);
  if (!isReady(crop, bed.wateredDays)) return null;
  state.harvest[bed.crop] += 1;
  state.harvestedCount += 1;
  const id = bed.crop;
  bed.crop = null;
  bed.wateredDays = 0;
  bed.aphids = false;
  return id;
}

// One bed's visible stage right now.
export function bedStage(state, index) {
  const bed = state.beds[index];
  if (!bed || !bed.crop) return -1;
  return growthStage(cropById(bed.crop), bed.wateredDays);
}

// End the day: growth advances on watered beds, moisture drops, the
// calendar moves on, and a new day dawns with fresh weather.
export function endDay(state, weatherFn) {
  for (const bed of state.beds) {
    if (bed.crop && bed.moisture > 0 && !bed.aphids && bedCanGrow(state, bed)) {
      bed.wateredDays += 1;
    }
    // Wind dries the soil an extra notch at dusk.
    bed.moisture = Math.max(0, bed.moisture - (state.weather === 'wind' ? 2 : 1));
  }
  state.day = nextDayNumber(state.day);
  state.daysPlayed += 1;
  state.dayTimeLeft = DAY_SECONDS;
  const weather = weatherFn(state);
  const season = seasonIndexOf(state.day);
  if (dayInSeason(state.day) === 1) {
    const bonus = cropById(SEASONS[season].bonus);
    setMessage(state, `${SEASONS[season].name} arrives — ${bonus.name.toLowerCase()}s earn double now.`, 8);
  }
  return weather;
}
