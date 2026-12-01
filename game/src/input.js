// Sage's Terrace — input.js
// Mouse and keyboard, translated into game actions. The canvas is the
// whole game: clicks hit beds, seed slots, the market stall and the
// buttons; keys are shortcuts for the same actions.

import {
  bedAtPoint, endDayButtonRect, harvestSlotRect, muteButtonRect,
  seedBuyRect, seedSlotRect, sellButtonRect,
} from './config.js';
import { CROPS } from './config.js';

function inside(rect, x, y) {
  return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}

// Attach listeners to the canvas and call the matching handler in `acts`.
// Acts: selectSeed(id), toggleCan(), plantAt(i), waterAt(i), harvestAt(i),
// shooAt(i), pullAt(i), buySeed(id), sellAll(), endDay(), toggleMute(),
// toggleHelp(), clickBed(i) is decided here by the bed's state.
export function createInput(canvas, state, acts) {
  function canvasPoint(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height,
    };
  }

  function bedAction(index) {
    const bed = state.beds[index];
    if (bed.weed) { acts.pullAt(index); return; }
    if (bed.aphids) { acts.shooAt(index); return; }
    if (bed.crop) {
      const ready = bed.wateredDays >= (CROPS.find((c) => c.id === bed.crop)?.days ?? 99);
      if (ready) { acts.harvestAt(index); return; }
      if (state.tool === 'can') { acts.waterAt(index); return; }
      return;
    }
    if (state.tool === 'can') { acts.waterAt(index); return; }
    acts.plantAt(index);
  }

  canvas.addEventListener('pointermove', (event) => {
    const p = canvasPoint(event);
    state.mouse.x = p.x;
    state.mouse.y = p.y;
    state.mouse.inside = true;
  });
  canvas.addEventListener('pointerleave', () => { state.mouse.inside = false; });

  canvas.addEventListener('pointerdown', (event) => {
    const p = canvasPoint(event);
    state.mouse.x = p.x;
    state.mouse.y = p.y;
    state.mouse.inside = true;
    acts.wakeAudio();

    if (inside(endDayButtonRect(), p.x, p.y)) { acts.endDay(); return; }
    if (inside(muteButtonRect(), p.x, p.y)) { acts.toggleMute(); return; }
    if (inside(sellButtonRect(), p.x, p.y)) { acts.sellAll(); return; }
    for (let i = 0; i < CROPS.length; i += 1) {
      if (inside(seedBuyRect(i), p.x, p.y)) { acts.buySeed(CROPS[i].id); return; }
      if (inside(seedSlotRect(i), p.x, p.y)) { acts.selectSeed(CROPS[i].id); return; }
    }
    for (let i = 0; i < CROPS.length; i += 1) {
      if (inside(harvestSlotRect(i), p.x, p.y)) { acts.sellAll(); return; }
    }
    const bed = bedAtPoint(p.x, p.y);
    if (bed >= 0) { bedAction(bed); return; }
  });

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    const key = event.key.toLowerCase();
    if (key >= '1' && key <= '4') acts.selectSeed(CROPS[Number(key) - 1].id);
    else if (key === 'w') acts.toggleCan();
    else if (key === 'n') acts.endDay();
    else if (key === 'm') acts.toggleMute();
    else if (key === 'h') acts.toggleHelp();
    else if (key === 'r') acts.restart();
  });

  return { inside };
}
