// Sage's Terrace — pests.js
// The garden's small troubles and its small friend. Aphids settle on
// unwatered beds and stop growth until shooed; weeds sprout on empty beds
// and block planting until pulled. Keep the beds watered and a ladybug
// moves in — she eats aphids and wanders the terrace.

// Roll the night's pests after the day ends. Aphids pick cropped,
// unwatered beds; weeds pick empty beds.
export function spawnNightPests(state) {
  for (const bed of state.beds) {
    if (bed.crop && !bed.aphids && bed.moisture === 0 && state.rng() < 0.25) {
      bed.aphids = true;
    } else if (!bed.crop && !bed.weed && state.rng() < 0.10) {
      bed.weed = true;
    }
  }
  updateLadybug(state);
}

// A ladybug appears when most beds are watered, and leaves when they dry.
export function updateLadybug(state) {
  const watered = state.beds.filter((b) => b.moisture > 0).length;
  const had = state.ladybug;
  state.ladybug = watered >= 12;
  if (state.ladybug && !had) {
    state.ladybugPos = { x: 300 + state.rng() * 850, y: 200 + state.rng() * 300 };
  }
  return state.ladybug;
}

// Click an aphid to shoo it off its bed.
export function shooAphids(state, index) {
  const bed = state.beds[index];
  if (!bed || !bed.aphids) return false;
  bed.aphids = false;
  return true;
}

// Click a weed to pull it out of an empty bed.
export function pullWeed(state, index) {
  const bed = state.beds[index];
  if (!bed || !bed.weed) return false;
  bed.weed = false;
  return true;
}

// The ladybug wanders a little each frame and snacks on a nearby aphid.
export function stepLadybug(state, dt) {
  if (!state.ladybug) return;
  const p = state.ladybugPos;
  p.x += (state.rng() - 0.5) * 40 * dt;
  p.y += (state.rng() - 0.5) * 30 * dt;
  p.x = Math.max(240, Math.min(1200, p.x));
  p.y = Math.max(120, Math.min(600, p.y));
  // A passing ladybug clears aphids from the bed she wanders over.
  for (let i = 0; i < state.beds.length; i += 1) {
    const bed = state.beds[i];
    if (!bed.aphids) continue;
    const col = i % 6;
    const row = Math.floor(i / 6);
    const bx = 261 + col * 142 + 64;
    const by = 122 + row * 114 + 50;
    if (Math.abs(p.x - bx) < 70 && Math.abs(p.y - by) < 55) {
      bed.aphids = false;
      break;
    }
  }
}
