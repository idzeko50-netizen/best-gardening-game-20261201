// Sage's Terrace — seasons.js
// The calendar: four seasons of five days, each rewarding one crop, and
// the day's weather. Winter stops outdoor growth; the greenhouse bed is
// the one place a crop keeps growing through it.

import { SEASONS, WEATHER } from './config.js';
import { pickWeighted } from './random.js';
import { seasonIndexOf, seasonOf } from './state.js';

export function weatherForDay(rng) {
  const table = Object.entries(WEATHER).map(([id, def]) => ({ id, chance: def.chance }));
  return pickWeighted(rng, table).id;
}

// Roll the weather for the current day and apply its dawn effect:
// rain soaks every bed for free.
export function startDay(state) {
  state.weather = weatherForDay(state.rng);
  if (state.weather === 'rain') {
    for (const bed of state.beds) bed.moisture = 2;
    setMessage(state, 'Rain! Every bed is watered for free today.');
  }
  return state.weather;
}

export function setMessage(state, text, seconds = 6) {
  state.message = text;
  state.messageUntil = state.time + seconds;
}

// Winter freezes outdoor growth; the greenhouse bed is exempt.
export function bedCanGrow(state, bed) {
  if (seasonOf(state.day).name === 'Winter') return bed.greenhouse;
  return true;
}

// The crop this season rewards (shown on the calendar).
export function seasonBonusCrop(seasonIndex) {
  return SEASONS[seasonIndex].bonus;
}

export function seasonNameOf(day) {
  return seasonOf(day).name;
}

export { seasonIndexOf };
