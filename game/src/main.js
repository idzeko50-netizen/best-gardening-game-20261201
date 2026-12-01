// Sage's Terrace — main.js
// Boot and the one loop: input is read as it arrives, the world advances
// in real time, and the renderer paints what is there. The day timer
// counts down to dusk; ending the day grows the garden and dawns a new one.
//
// ?seed=N fixes the weather and pest rolls. ?shot=garden|planting|harvest|
// autumn (with &seed=N) stages that scene instead of running the loop,
// paints it twice and sets window.__shotReady for a screenshot.

import { DAY_SECONDS } from './config.js';
import { createState, resetState } from './state.js';
import { endDay, harvestBed, plantBed, waterBed } from './beds.js';
import { buySeed, sellHarvest } from './market.js';
import { pullWeed, shooAphids, spawnNightPests, stepLadybug, updateLadybug } from './pests.js';
import { startDay, setMessage } from './seasons.js';
import { createAudio, playCoin, playDawn, playHarvest, playPlant, playPop, playWater } from './audio.js';
import { createInput } from './input.js';
import { createRenderer } from './render.js';
import { drawHud } from './hud.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const state = createState(seed);
const renderer = createRenderer(canvas);
const audio = createAudio();

// ---- The actions the input calls, one per thing a player can do ----
const acts = {
  wakeAudio() {
    if (audio.ctx && audio.ctx.state === 'suspended') audio.ctx.resume().catch(() => {});
  },
  selectSeed(id) {
    state.selectedSeed = id;
    state.tool = 'seed';
    playPop(audio);
  },
  toggleCan() {
    state.tool = state.tool === 'can' ? 'seed' : 'can';
    playPop(audio);
  },
  plantAt(index) {
    if (plantBed(state, index, state.selectedSeed)) {
      playPlant(audio);
      state.tool = 'can';
    }
  },
  waterAt(index) {
    if (waterBed(state, index)) playWater(audio);
  },
  harvestAt(index) {
    const id = harvestBed(state, index);
    if (id) playHarvest(audio);
  },
  shooAt(index) {
    if (shooAphids(state, index)) playPop(audio);
  },
  pullAt(index) {
    if (pullWeed(state, index)) playPop(audio);
  },
  buySeed(id) {
    if (buySeed(state, id)) playCoin(audio);
  },
  sellAll() {
    if (sellHarvest(state) > 0) playCoin(audio);
  },
  endDay() {
    endDay(state, startDay);
    spawnNightPests(state);
    updateLadybug(state);
    playDawn(audio);
    announce();
  },
  toggleMute() {
    state.muted = !state.muted;
    audio.enabled = !state.muted;
  },
  toggleHelp() {
    state.helpOpen = !state.helpOpen;
  },
  restart() {
    resetState(state);
    startDay(state);
    announce();
  },
};

function announce() {
  const ready = state.beds.filter((b) => b.crop && b.wateredDays >= 1).length;
  status.textContent = `Day ${state.day}. ${state.coins} coins. ${ready} beds growing. ${state.message}`;
  refreshSnapshot();
}

// The live game, as a machine-readable snapshot in the DOM, so a
// play-test can read it without relying on a shared JS global.
function refreshSnapshot() {
  status.dataset.snapshot = JSON.stringify({
    day: state.day,
    coins: state.coins,
    weather: state.weather,
    seeds: state.seeds,
    harvest: state.harvest,
    tool: state.tool,
    selectedSeed: state.selectedSeed,
    bed0: {
      crop: state.beds[0].crop,
      wateredDays: state.beds[0].wateredDays,
      moisture: state.beds[0].moisture,
    },
    stages: state.beds.map((b) => (b.crop ? `${b.crop}:${b.wateredDays}` : b.weed ? 'weed' : 'empty')),
    ladybug: state.ladybug,
  });
}

// Exposed for play-testing in the browser: window.__game.state is the
// live game, window.__game.acts are the same actions the input calls.
window.__game = { state, acts };

function runShot(name) {
  stageShot(name, state);
  announce();
  let painted = 0;
  function paint() {
    renderer.draw(state, 0);
    drawHud(canvas.getContext('2d'), state);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else {
      window.__shotReady = true;
      // Signal in the DOM too, so a screenshot run can wait on it.
      document.documentElement.setAttribute('data-shot-ready', '1');
    }
  }
  requestAnimationFrame(paint);
}

function runGame() {
  createInput(canvas, state, acts);
  startDay(state);
  announce();
  const ctx = canvas.getContext('2d');
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    state.time += dt;
    if (!state.helpOpen) {
      state.dayTimeLeft -= dt;
      if (state.dayTimeLeft <= 0) acts.endDay();
    }
    stepLadybug(state, dt);
    renderer.draw(state, dt);
    drawHud(ctx, state);
    // Keep the DOM snapshot fresh while the day timer is running, so a
    // play-test reads the live game (the spoken line only changes on events).
    if (Math.floor(state.time * 4) !== Math.floor((state.time - dt) * 4)) refreshSnapshot();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
