// Sage's Terrace — audio.js
// Tiny synthesized sounds, no audio files and no network: a plant plip, a
// water splash, a harvest chime, a coin clink. The context is made on the
// first real interaction, so a silent screenshot run never needs one.

export function createAudio() {
  const audio = { ctx: null, enabled: true };
  return audio;
}

function ensureContext(audio) {
  if (audio.ctx) return audio.ctx;
  try {
    const Ctx = window.AudioContext ?? window.webkitAudioContext;
    if (!Ctx) return null;
    audio.ctx = new Ctx();
  } catch {
    return null;
  }
  return audio.ctx;
}

// One short tone: frequency slides from `from` to `to` over `seconds`.
function tone(audio, from, to, seconds, type, gainValue, when = 0) {
  if (!audio.enabled) return;
  const ctx = ensureContext(audio);
  if (!ctx || ctx.state === 'suspended') return;
  const now = ctx.currentTime + when;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(from, now);
  osc.frequency.exponentialRampToValueAtTime(Math.max(1, to), now + seconds);
  gain.gain.setValueAtTime(gainValue, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + seconds);
  osc.connect(gain).connect(ctx.destination);
  osc.start(now);
  osc.stop(now + seconds + 0.02);
}

// A soft filtered noise burst, for the watering splash.
function splashNoise(audio) {
  if (!audio.enabled) return;
  const ctx = ensureContext(audio);
  if (!ctx || ctx.state === 'suspended') return;
  const length = Math.floor(ctx.sampleRate * 0.25);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 1200;
  const gain = ctx.createGain();
  gain.gain.value = 0.12;
  src.connect(filter).connect(gain).connect(ctx.destination);
  src.start();
}

export function playPlant(audio) { tone(audio, 420, 640, 0.12, 'sine', 0.16); }
export function playWater(audio) { splashNoise(audio); tone(audio, 300, 180, 0.22, 'triangle', 0.08); }
export function playHarvest(audio) {
  tone(audio, 523, 523, 0.1, 'sine', 0.14);
  tone(audio, 659, 659, 0.1, 'sine', 0.14, 0.09);
  tone(audio, 784, 784, 0.16, 'sine', 0.14, 0.18);
}
export function playCoin(audio) {
  tone(audio, 988, 988, 0.07, 'square', 0.05);
  tone(audio, 1319, 1319, 0.12, 'square', 0.05, 0.07);
}
export function playPop(audio) { tone(audio, 240, 180, 0.08, 'triangle', 0.1); }
export function playDawn(audio) {
  tone(audio, 392, 392, 0.14, 'sine', 0.1);
  tone(audio, 523, 523, 0.2, 'sine', 0.1, 0.12);
}
