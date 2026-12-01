// Sage's Terrace — render.js
// Everything the eye sees, drawn on one canvas with plain shapes: the
// walled terrace, the shed, the pond, the compost heap, the beds and the
// crops at every stage, the weather, the drifting petals and the watering
// can that follows the mouse. No images, no fonts from the network.

import { BED_COUNT, GREENHOUSE_BED, LAYOUT, PALETTE, bedRect } from './config.js';
import { cropById, growthStage } from './crops.js';
import { bedStage } from './beds.js';
import { seasonOf } from './state.js';

const TAU = Math.PI * 2;

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function leaf(ctx, x, y, angle, len, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, -len / 2, len * 0.32, len / 2, 0, 0, TAU);
  ctx.fill();
  ctx.restore();
}

// One crop, drawn at (cx, baseY) — the soil line — at a given stage.
// Stage 0 is seeds in the soil; stage 4 is the ripe plant, ready to pick.
export function drawCrop(ctx, cropId, cx, baseY, stage, t) {
  const sway = Math.sin(t * 1.4 + cx * 0.05) * 2;
  if (stage === 0) {
    ctx.fillStyle = '#e8dcc0';
    for (const dx of [-12, 0, 12]) {
      ctx.beginPath();
      ctx.arc(cx + dx, baseY - 4, 3.5, 0, TAU);
      ctx.fill();
    }
    return;
  }
  if (cropId === 'radish') {
    const h = stage * 9 + 6;
    ctx.strokeStyle = PALETTE.leaf;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx, baseY);
    ctx.lineTo(cx + sway, baseY - h);
    ctx.stroke();
    leaf(ctx, cx + sway, baseY - h * 0.5, -0.7, h * 0.7, PALETTE.leafLight);
    leaf(ctx, cx + sway, baseY - h * 0.6, 0.7, h * 0.7, PALETTE.sage);
    leaf(ctx, cx + sway, baseY - h, 0, h * 0.6, PALETTE.leafLight);
    if (stage >= 3) {
      ctx.fillStyle = '#d94f4f';
      ctx.beginPath();
      ctx.arc(cx, baseY - 8, stage === 4 ? 13 : 9, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#e8e8e8';
      ctx.beginPath();
      ctx.arc(cx - 4, baseY - 12, 3, 0, TAU);
      ctx.fill();
    }
    return;
  }
  if (cropId === 'tomato') {
    const h = 14 + stage * 11;
    ctx.strokeStyle = PALETTE.leaf;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx, baseY);
    ctx.quadraticCurveTo(cx - 8 + sway, baseY - h * 0.6, cx + sway, baseY - h);
    ctx.stroke();
    leaf(ctx, cx - 6, baseY - h * 0.4, -0.9, 16, PALETTE.leafLight);
    leaf(ctx, cx + 6, baseY - h * 0.65, 0.9, 16, PALETTE.sage);
    if (stage >= 2) {
      const fruits = stage >= 4 ? 3 : stage === 3 ? 2 : 1;
      const spots = [[-10, -h * 0.55], [10, -h * 0.7], [0, -h * 0.35]];
      for (let i = 0; i < fruits; i += 1) {
        const [dx, dy] = spots[i];
        ctx.fillStyle = stage >= 3 ? '#e23c2e' : '#7fae4e';
        ctx.beginPath();
        ctx.arc(cx + dx, baseY + dy, stage >= 4 ? 9 : 6.5, 0, TAU);
        ctx.fill();
      }
    }
    return;
  }
  if (cropId === 'pumpkin') {
    const h = 10 + stage * 7;
    ctx.strokeStyle = PALETTE.leaf;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx, baseY);
    ctx.lineTo(cx + sway, baseY - h);
    ctx.stroke();
    leaf(ctx, cx - 14, baseY - 6, -1.1, 22, PALETTE.leafLight);
    leaf(ctx, cx + 14, baseY - 6, 1.1, 22, PALETTE.sage);
    leaf(ctx, cx + sway, baseY - h, 0.3, 16, PALETTE.leafLight);
    if (stage >= 3) {
      const r = stage === 4 ? 20 : 13;
      ctx.fillStyle = '#e8821e';
      ctx.beginPath();
      ctx.ellipse(cx, baseY - r * 0.55, r, r * 0.82, 0, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = '#c96a12';
      ctx.lineWidth = 2;
      for (const dx of [-r * 0.45, 0, r * 0.45]) {
        ctx.beginPath();
        ctx.ellipse(cx + dx * 0.4, baseY - r * 0.55, r * 0.45, r * 0.82, 0, -Math.PI / 2.6, Math.PI / 2.6);
        ctx.stroke();
      }
      ctx.strokeStyle = PALETTE.leaf;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx, baseY - r * 1.3);
      ctx.quadraticCurveTo(cx + 6, baseY - r * 1.6, cx + 10, baseY - r * 1.45);
      ctx.stroke();
    }
    return;
  }
  // Sunflower: a tall stem and, from stage 3, the yellow face.
  const h = 16 + stage * 14;
  ctx.strokeStyle = PALETTE.leaf;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx, baseY);
  ctx.lineTo(cx + sway, baseY - h);
  ctx.stroke();
  leaf(ctx, cx - 8, baseY - h * 0.35, -0.8, 18, PALETTE.leafLight);
  leaf(ctx, cx + 8, baseY - h * 0.55, 0.8, 18, PALETTE.sage);
  if (stage >= 3) {
    const fy = baseY - h - 8;
    const pr = stage === 4 ? 17 : 12;
    ctx.fillStyle = '#f2b705';
    for (let i = 0; i < 12; i += 1) {
      const a = (i / 12) * TAU;
      ctx.beginPath();
      ctx.ellipse(cx + sway + Math.cos(a) * (pr + 5), fy + Math.sin(a) * (pr + 5), 7, 4, a, 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = '#6b4a2f';
    ctx.beginPath();
    ctx.arc(cx + sway, fy, pr, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#8a6a48';
    for (let i = 0; i < 5; i += 1) {
      const a = i * 1.3;
      ctx.beginPath();
      ctx.arc(cx + sway + Math.cos(a) * pr * 0.45, fy + Math.sin(a) * pr * 0.45, 2, 0, TAU);
      ctx.fill();
    }
  }
}

// A small crop icon for the seed and harvest rails.
export function drawCropIcon(ctx, cropId, cx, cy, size) {
  ctx.save();
  ctx.translate(cx, cy);
  const s = size / 34;
  ctx.scale(s, s);
  if (cropId === 'radish') {
    ctx.fillStyle = '#d94f4f';
    ctx.beginPath();
    ctx.arc(0, 6, 9, 0, TAU);
    ctx.fill();
    leaf(ctx, 0, -2, -0.5, 14, PALETTE.leafLight);
    leaf(ctx, 0, -2, 0.5, 14, PALETTE.sage);
  } else if (cropId === 'tomato') {
    ctx.fillStyle = '#e23c2e';
    ctx.beginPath();
    ctx.arc(0, 4, 10, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#e8e8e8';
    ctx.beginPath();
    ctx.arc(-3, 1, 2.5, 0, TAU);
    ctx.fill();
    leaf(ctx, 0, -4, 0, 10, PALETTE.leaf);
  } else if (cropId === 'pumpkin') {
    ctx.fillStyle = '#e8821e';
    ctx.beginPath();
    ctx.ellipse(0, 5, 12, 10, 0, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = '#c96a12';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(0, 5, 6, 10, 0, -Math.PI / 2.4, Math.PI / 2.4);
    ctx.stroke();
    leaf(ctx, 2, -4, 0.4, 10, PALETTE.leaf);
  } else {
    ctx.fillStyle = '#f2b705';
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * TAU;
      ctx.beginPath();
      ctx.ellipse(Math.cos(a) * 9, Math.sin(a) * 9 - 2, 5, 3, a, 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = '#6b4a2f';
    ctx.beginPath();
    ctx.arc(0, -2, 7, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

function drawBed(ctx, state, index, t) {
  const bed = state.beds[index];
  const r = bedRect(index);
  const soil = bed.moisture === 0 ? PALETTE.soilDry : bed.moisture === 1 ? PALETTE.soil : PALETTE.soilWet;
  ctx.fillStyle = '#8a6a48';
  rr(ctx, r.x - 3, r.y - 3, r.w + 6, r.h + 6, 10);
  ctx.fill();
  ctx.fillStyle = soil;
  rr(ctx, r.x, r.y, r.w, r.h, 8);
  ctx.fill();
  // Furrows.
  ctx.strokeStyle = 'rgba(0,0,0,0.12)';
  ctx.lineWidth = 2;
  for (let i = 1; i <= 3; i += 1) {
    const y = r.y + (r.h / 4) * i;
    ctx.beginPath();
    ctx.moveTo(r.x + 8, y);
    ctx.lineTo(r.x + r.w - 8, y);
    ctx.stroke();
  }
  // Dry soil cracks.
  if (bed.moisture === 0) {
    ctx.strokeStyle = 'rgba(0,0,0,0.18)';
    ctx.beginPath();
    ctx.moveTo(r.x + 20, r.y + 20);
    ctx.lineTo(r.x + 34, r.y + 34);
    ctx.lineTo(r.x + 28, r.y + 48);
    ctx.moveTo(r.x + 90, r.y + 60);
    ctx.lineTo(r.x + 78, r.y + 76);
    ctx.stroke();
  }
  // Moisture drops.
  if (bed.moisture > 0) {
    ctx.fillStyle = 'rgba(127,179,200,0.85)';
    for (let i = 0; i < bed.moisture; i += 1) {
      ctx.beginPath();
      ctx.arc(r.x + r.w - 16 - i * 14, r.y + 14, 3.5, 0, TAU);
      ctx.fill();
    }
  }
  const cx = r.x + r.w / 2;
  const baseY = r.y + r.h - 14;
  if (bed.crop) drawCrop(ctx, bed.crop, cx, baseY, bedStage(state, index), t);
  if (bed.weed) {
    ctx.strokeStyle = '#5c7a3a';
    ctx.lineWidth = 2.5;
    for (const dx of [-16, -4, 8, 18]) {
      ctx.beginPath();
      ctx.moveTo(cx + dx, baseY);
      ctx.quadraticCurveTo(cx + dx - 6, baseY - 22, cx + dx - 12, baseY - 30);
      ctx.stroke();
    }
  }
  if (bed.aphids) {
    ctx.fillStyle = '#2e2a24';
    for (const [dx, dy] of [[-14, -30], [-6, -24], [4, -32], [12, -24], [0, -38]]) {
      ctx.beginPath();
      ctx.arc(cx + dx, baseY + dy, 3, 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = '#c0392b';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('!', cx + 22, baseY - 34);
  }
  // Ready crops glow softly so the eye finds them.
  if (bed.crop && bedStage(state, index) === 4) {
    ctx.strokeStyle = 'rgba(224,168,60,0.9)';
    ctx.lineWidth = 3;
    rr(ctx, r.x + 2, r.y + 2, r.w - 4, r.h - 4, 7);
    ctx.stroke();
    ctx.fillStyle = '#7a5a10';
    ctx.font = 'bold 11px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText('READY', r.x + 8, r.y + r.h - 8);
  }
  // The greenhouse bed wears its glass frame.
  if (index === GREENHOUSE_BED) {
    ctx.strokeStyle = 'rgba(127,179,200,0.95)';
    ctx.lineWidth = 4;
    rr(ctx, r.x - 3, r.y - 3, r.w + 6, r.h + 6, 10);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(r.x + 10, r.y + r.h - 6);
    ctx.lineTo(r.x + r.w - 30, r.y + 8);
    ctx.moveTo(r.x + 30, r.y + r.h - 6);
    ctx.lineTo(r.x + r.w - 10, r.y + 8);
    ctx.stroke();
    ctx.fillStyle = '#3f6d84';
    ctx.font = 'bold 10px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText('GREENHOUSE', r.x + 8, r.y + 14);
  }
}

function drawShed(ctx) {
  const s = LAYOUT.shed;
  ctx.fillStyle = '#a9845e';
  ctx.fillRect(s.x, s.y + 14, s.w, s.h - 14);
  ctx.fillStyle = PALETTE.terracotta;
  ctx.beginPath();
  ctx.moveTo(s.x - 8, s.y + 16);
  ctx.lineTo(s.x + s.w / 2, s.y - 4);
  ctx.lineTo(s.x + s.w + 8, s.y + 16);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#5c4632';
  ctx.fillRect(s.x + s.w / 2 - 12, s.y + 20, 24, s.h - 20);
  ctx.fillStyle = '#f7f2e4';
  ctx.fillRect(s.x + 12, s.y + 20, 16, 12);
  ctx.fillRect(s.x + s.w - 28, s.y + 20, 16, 12);
  ctx.fillStyle = PALETTE.inkSoft;
  ctx.font = 'bold 11px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('TOOL SHED', s.x + s.w + 12, s.y + 26);
}

function drawPond(ctx, t) {
  const p = LAYOUT.pond;
  ctx.fillStyle = PALETTE.water;
  ctx.beginPath();
  ctx.ellipse(p.x + p.w / 2, p.y + p.h / 2, p.w / 2, p.h / 2, 0, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.7)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i += 1) {
    const rx = (p.w / 2 - 12) * (0.4 + 0.25 * ((t * 0.4 + i) % 1));
    ctx.beginPath();
    ctx.ellipse(p.x + p.w / 2, p.y + p.h / 2, rx, rx * 0.32, 0, 0, TAU);
    ctx.stroke();
  }
  ctx.fillStyle = PALETTE.inkSoft;
  ctx.font = 'bold 11px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText('POND', p.x - 8, p.y + p.h / 2 + 4);
}

function drawCompost(ctx) {
  const c = LAYOUT.compost;
  ctx.fillStyle = '#7a5a34';
  ctx.beginPath();
  ctx.moveTo(c.x, c.y + c.h);
  ctx.quadraticCurveTo(c.x + c.w / 2, c.y - 6, c.x + c.w, c.y + c.h);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#8a6a48';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(c.x + 18, c.y + 6);
  ctx.lineTo(c.x + 34, c.y + 24);
  ctx.moveTo(c.x + 30, c.y + 2);
  ctx.lineTo(c.x + 46, c.y + 20);
  ctx.stroke();
  ctx.fillStyle = PALETTE.leaf;
  ctx.beginPath();
  ctx.arc(c.x + c.w / 2, c.y + 2, 5, 0, TAU);
  ctx.fill();
  ctx.fillStyle = PALETTE.inkSoft;
  ctx.font = 'bold 11px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('COMPOST', c.x + c.w + 10, c.y + c.h / 2 + 4);
}

function drawParticles(ctx, state, dt) {
  // Drifting petals and pollen, born at the top and falling slowly.
  if (state.particles.length < 26 && state.rng() < 0.25) {
    state.particles.push({
      x: 160 + state.rng() * 1100,
      y: 70,
      vy: 12 + state.rng() * 14,
      vx: (state.weather === 'wind' ? 26 : 8) * (state.rng() - 0.3),
      size: 2 + state.rng() * 3,
      pink: state.rng() < 0.5,
      phase: state.rng() * TAU,
    });
  }
  for (const p of state.particles) {
    p.y += p.vy * dt;
    p.x += p.vx * dt + Math.sin(state.time * 2 + p.phase) * 12 * dt;
    if (p.y > 640) { p.y = 70; p.x = 160 + state.rng() * 1100; }
    ctx.fillStyle = p.pink ? 'rgba(244,180,190,0.8)' : 'rgba(250,240,200,0.9)';
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, p.size, p.size * 0.6, p.phase, 0, TAU);
    ctx.fill();
  }
  // Rain streaks on rainy days.
  if (state.weather === 'rain') {
    ctx.strokeStyle = 'rgba(120,160,190,0.55)';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 40; i += 1) {
      const x = ((i * 137 + state.time * 260) % 1130) + 160;
      const y = ((i * 89 + state.time * 420) % 560) + 70;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - 4, y + 14);
      ctx.stroke();
    }
  }
}

function drawCan(ctx, state) {
  if (!state.mouse.inside || state.tool !== 'can') return;
  const { x, y } = state.mouse;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.25);
  // Spout.
  ctx.strokeStyle = '#8a8f96';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-14, -6);
  ctx.lineTo(-34, -20);
  ctx.stroke();
  ctx.fillStyle = '#8a8f96';
  ctx.beginPath();
  ctx.arc(-36, -21, 5, 0, TAU);
  ctx.fill();
  // Body.
  ctx.fillStyle = '#5b8fa8';
  rr(ctx, -16, -18, 34, 26, 6);
  ctx.fill();
  ctx.fillStyle = '#4a7a92';
  rr(ctx, -16, -18, 34, 8, 6);
  ctx.fill();
  // Handle.
  ctx.strokeStyle = '#4a7a92';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(20, -5, 10, -Math.PI / 2, Math.PI / 2);
  ctx.stroke();
  // Droplets from the rose when hovering a bed.
  ctx.fillStyle = 'rgba(127,179,200,0.9)';
  for (let i = 0; i < 3; i += 1) {
    const dy = 26 + ((state.time * 60 + i * 14) % 18);
    ctx.beginPath();
    ctx.arc(-40 + i * 7, dy - 8, 2.5, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
  // The label sits in a small cream pill so it stays readable over the
  // beds, and flips to the left of the can near the right edge.
  const label = 'watering can — click a bed to water';
  ctx.font = 'bold 12px Georgia, serif';
  const tw = ctx.measureText(label).width;
  const lx = x + 26 + tw > 1270 ? x - 26 - tw : x + 26;
  ctx.fillStyle = 'rgba(247,242,228,0.92)';
  rr(ctx, lx - 6, y + 14, tw + 12, 22, 6);
  ctx.fill();
  ctx.fillStyle = PALETTE.ink;
  ctx.textAlign = 'left';
  ctx.fillText(label, lx, y + 30);
}

function drawLadybug(ctx, state) {
  if (!state.ladybug) return;
  const p = state.ladybugPos;
  ctx.fillStyle = '#c0392b';
  ctx.beginPath();
  ctx.ellipse(p.x, p.y, 7, 5.5, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#2e2a24';
  ctx.beginPath();
  ctx.arc(p.x + 5, p.y, 2.5, 0, TAU);
  ctx.fill();
  for (const [dx, dy] of [[-2, -3], [2, -3], [-2, 3], [2, 3]]) {
    ctx.beginPath();
    ctx.arc(p.x + dx, p.y + dy, 1.4, 0, TAU);
    ctx.fill();
  }
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  return {
    draw(state, dt) {
      const season = seasonOf(state.day);
      ctx.fillStyle = season.sky;
      ctx.fillRect(0, 0, 1280, 800);
      // Terrace floor: pale paving with a stone wall around the garden.
      ctx.fillStyle = '#e9dfc6';
      ctx.fillRect(150, 64, 1130, 576);
      ctx.strokeStyle = PALETTE.stoneDark;
      ctx.lineWidth = 2;
      for (let gx = 150; gx < 1280; gx += 46) {
        ctx.beginPath();
        ctx.moveTo(gx, 64);
        ctx.lineTo(gx, 640);
        ctx.stroke();
      }
      for (let gy = 64; gy < 640; gy += 46) {
        ctx.beginPath();
        ctx.moveTo(150, gy);
        ctx.lineTo(1280, gy);
        ctx.stroke();
      }
      ctx.strokeStyle = PALETTE.stone;
      ctx.lineWidth = 10;
      ctx.strokeRect(155, 69, 1120, 566);
      drawShed(ctx);
      drawCompost(ctx);
      drawPond(ctx, state.time);
      for (let i = 0; i < BED_COUNT; i += 1) drawBed(ctx, state, i, state.time);
      drawLadybug(ctx, state);
      drawParticles(ctx, state, dt);
      drawCan(ctx, state);
      // Dusk tint in the last ten seconds of a day.
      if (state.dayTimeLeft < 10 && state.dayTimeLeft > 0) {
        const a = (10 - state.dayTimeLeft) / 10 * 0.12;
        ctx.fillStyle = `rgba(214,138,60,${a.toFixed(3)})`;
        ctx.fillRect(150, 64, 1130, 576);
      }
      // Winter frost on the wall.
      if (season.name === 'Winter') {
        ctx.fillStyle = 'rgba(255,255,255,0.18)';
        ctx.fillRect(150, 64, 1130, 576);
      }
    },
  };
}
