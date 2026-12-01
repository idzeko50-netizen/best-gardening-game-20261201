// Sage's Terrace — hud.js
// The interface around the beds, drawn on the same canvas in the same
// art: the top bar with the season calendar, the seed rail on the left,
// the harvest rail and market stall along the bottom. Everything the HUD
// shows is a number the game really holds.

import {
  CROPS, DAY_SECONDS, LAYOUT, PALETTE, SEASONS, WEATHER,
  calendarRect, endDayButtonRect, harvestSlotRect, muteButtonRect,
  seedBuyRect, seedSlotRect, sellButtonRect,
} from './config.js';
import { cropById, isBonusToday, sellPrice } from './crops.js';
import { harvestValue } from './market.js';
import { dayInSeason, seasonIndexOf, seasonOf } from './state.js';
import { drawCropIcon } from './render.js';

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

function coin(ctx, x, y, r) {
  ctx.fillStyle = PALETTE.gold;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = '#b9821f';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#8a6414';
  ctx.font = `bold ${Math.round(r * 1.1)}px Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('c', x, y + 1);
  ctx.textBaseline = 'alphabetic';
}

function drawCalendar(ctx, state) {
  const r = calendarRect();
  const cellW = 20;
  const cellH = 20;
  const gap = 4;
  const seasonW = SEASONS[0].days * (cellW + gap) - gap;
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 11px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('SEASON CALENDAR', r.x + r.w / 2, r.y + 11);
  for (let s = 0; s < SEASONS.length; s += 1) {
    const sx = r.x + s * (seasonW + 16);
    const season = SEASONS[s];
    ctx.fillStyle = s === seasonIndexOf(state.day) ? PALETTE.terracotta : PALETTE.inkSoft;
    ctx.font = 'bold 10px Georgia, serif';
    ctx.fillText(season.name.toUpperCase(), sx + seasonW / 2, r.y + 24);
    for (let d = 0; d < season.days; d += 1) {
      const dayNum = s * season.days + d + 1;
      const cx = sx + d * (cellW + gap);
      const cy = r.y + 28;
      const isToday = dayNum === state.day;
      ctx.fillStyle = isToday ? PALETTE.terracotta : season.tint;
      rr(ctx, cx, cy, cellW, cellH, 4);
      ctx.fill();
      if (isToday) {
        ctx.strokeStyle = PALETTE.ink;
        ctx.lineWidth = 2;
        rr(ctx, cx, cy, cellW, cellH, 4);
        ctx.stroke();
      }
      ctx.fillStyle = isToday ? '#fffdf6' : PALETTE.ink;
      ctx.font = 'bold 11px Georgia, serif';
      ctx.fillText(String(dayNum), cx + cellW / 2, cy + 14);
    }
    // The crop this season rewards, drawn under its days.
    drawCropIcon(ctx, season.bonus, sx + seasonW / 2, r.y + 28 + cellH + 14, 16);
  }
  ctx.fillStyle = PALETTE.inkSoft;
  ctx.font = '11px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(`Day ${state.day} — ${seasonOf(state.day).name} ${dayInSeason(state.day)} of 5`, r.x - 8, r.y + 11);
}

function drawTopBar(ctx, state) {
  const bar = LAYOUT.topBar;
  ctx.fillStyle = PALETTE.cream;
  ctx.fillRect(bar.x, bar.y, bar.w, bar.h);
  ctx.fillStyle = PALETTE.terracotta;
  ctx.fillRect(bar.x, bar.y + bar.h - 3, bar.w, 3);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 26px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('Sage\u2019s Terrace', 16, 34);
  ctx.fillStyle = PALETTE.inkSoft;
  ctx.font = 'italic 12px Georgia, serif';
  ctx.fillText('a walled-garden game', 16, 52);
  drawCalendar(ctx, state);
  // Coins.
  coin(ctx, 948, 26, 13);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 20px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(String(state.coins), 968, 33);
  ctx.fillStyle = PALETTE.inkSoft;
  ctx.font = '11px Georgia, serif';
  ctx.fillText('coins', 968, 48);
  // Weather and the day timer.
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText(WEATHER[state.weather].label, 1010, 26);
  const frac = Math.max(0, state.dayTimeLeft / DAY_SECONDS);
  ctx.fillStyle = PALETTE.creamDark;
  rr(ctx, 1010, 32, 64, 8, 4);
  ctx.fill();
  ctx.fillStyle = PALETTE.gold;
  rr(ctx, 1010, 32, 64 * frac, 8, 4);
  ctx.fill();
  ctx.fillStyle = PALETTE.inkSoft;
  ctx.font = '11px Georgia, serif';
  ctx.fillText(`${Math.ceil(state.dayTimeLeft)}s to dusk`, 1010, 52);
  // Mute.
  const m = muteButtonRect();
  ctx.fillStyle = PALETTE.creamDark;
  rr(ctx, m.x, m.y, m.w, m.h, 8);
  ctx.fill();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 16px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(state.muted ? '✕' : '♪', m.x + m.w / 2, m.y + 27);
  // End Day.
  const e = endDayButtonRect();
  ctx.fillStyle = PALETTE.terracotta;
  rr(ctx, e.x, e.y, e.w, e.h, 8);
  ctx.fill();
  ctx.fillStyle = '#fffdf6';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText('End day  (N)', e.x + e.w / 2, e.y + 26);
}

function drawSeedRail(ctx, state) {
  const rail = LAYOUT.leftRail;
  ctx.fillStyle = PALETTE.plaster;
  ctx.fillRect(rail.x, rail.y, rail.w, rail.h);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('Seeds', 12, 92);
  ctx.fillStyle = PALETTE.inkSoft;
  ctx.font = '11px Georgia, serif';
  ctx.fillText('click to pick · 1–4', 12, 108);
  const season = seasonIndexOf(state.day);
  CROPS.forEach((crop, i) => {
    const s = seedSlotRect(i);
    const selected = state.selectedSeed === crop.id;
    ctx.fillStyle = selected ? '#fffdf6' : PALETTE.cream;
    rr(ctx, s.x, s.y, s.w, s.h, 10);
    ctx.fill();
    ctx.strokeStyle = selected ? PALETTE.sageDark : '#d8cbb0';
    ctx.lineWidth = selected ? 3 : 1.5;
    rr(ctx, s.x, s.y, s.w, s.h, 10);
    ctx.stroke();
    drawCropIcon(ctx, crop.id, s.x + 26, s.y + 30, 34);
    ctx.fillStyle = PALETTE.ink;
    ctx.font = 'bold 14px Georgia, serif';
    ctx.fillText(crop.name, s.x + 48, s.y + 22);
    ctx.fillStyle = PALETTE.inkSoft;
    ctx.font = '11px Georgia, serif';
    ctx.fillText(`${crop.days}d · sells ${sellPrice(crop, season)}c`, s.x + 48, s.y + 38);
    ctx.fillStyle = PALETTE.ink;
    ctx.font = 'bold 15px Georgia, serif';
    ctx.fillText(`×${state.seeds[crop.id] ?? 0}`, s.x + 48, s.y + 58);
    if (isBonusToday(crop, season)) {
      ctx.fillStyle = PALETTE.terracotta;
      ctx.font = 'bold 10px Georgia, serif';
      ctx.fillText('★ DOUBLE', s.x + 8, s.y + 76);
    }
    const b = seedBuyRect(i);
    ctx.fillStyle = state.coins >= crop.price ? PALETTE.sage : '#b9ac93';
    rr(ctx, b.x, b.y, b.w, b.h, 6);
    ctx.fill();
    ctx.fillStyle = '#fffdf6';
    ctx.font = 'bold 12px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(`+${crop.price}c`, b.x + b.w / 2, b.y + 17);
    ctx.textAlign = 'left';
  });
  // The watering can, in hand or at rest.
  const cy = 118 + CROPS.length * 96 + 8;
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText('Watering can', 12, cy);
  ctx.fillStyle = state.tool === 'can' ? PALETTE.sageDark : PALETTE.inkSoft;
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText(state.tool === 'can' ? 'in hand — W to put down' : 'put down — W to pick up', 12, cy + 18);
  ctx.fillStyle = PALETTE.inkSoft;
  ctx.font = '11px Georgia, serif';
  const hints = ['Click a bed to plant,', 'water, or harvest.', 'Click weeds to pull,', 'aphids to shoo.', 'H — help · R — restart'];
  hints.forEach((line, i) => ctx.fillText(line, 12, cy + 40 + i * 15));
}

function drawBottomRail(ctx, state) {
  const rail = LAYOUT.bottomRail;
  ctx.fillStyle = PALETTE.cream;
  ctx.fillRect(rail.x, rail.y, rail.w, rail.h);
  ctx.fillStyle = PALETTE.terracotta;
  ctx.fillRect(rail.x, rail.y, rail.w, 3);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('Harvest', 16, 668);
  const season = seasonIndexOf(state.day);
  CROPS.forEach((crop, i) => {
    const s = harvestSlotRect(i);
    ctx.fillStyle = '#fffdf6';
    rr(ctx, s.x, s.y, s.w, s.h, 10);
    ctx.fill();
    ctx.strokeStyle = '#d8cbb0';
    ctx.lineWidth = 1.5;
    rr(ctx, s.x, s.y, s.w, s.h, 10);
    ctx.stroke();
    drawCropIcon(ctx, crop.id, s.x + 26, s.y + 32, 32);
    ctx.fillStyle = PALETTE.ink;
    ctx.font = 'bold 13px Georgia, serif';
    ctx.fillText(crop.name, s.x + 48, s.y + 24);
    ctx.font = 'bold 20px Georgia, serif';
    ctx.fillText(`×${state.harvest[crop.id] ?? 0}`, s.x + 48, s.y + 52);
    ctx.fillStyle = PALETTE.inkSoft;
    ctx.font = '11px Georgia, serif';
    ctx.fillText(`${sellPrice(crop, season)}c each${isBonusToday(crop, season) ? ' ★' : ''}`, s.x + 48, s.y + 72);
  });
  // The market stall.
  const b = sellButtonRect();
  const value = harvestValue(state);
  ctx.fillStyle = value > 0 ? PALETTE.terracotta : '#b9ac93';
  rr(ctx, b.x, b.y, b.w, b.h, 10);
  ctx.fill();
  ctx.fillStyle = '#fffdf6';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('Sell harvest', b.x + b.w / 2, b.y + 30);
  ctx.font = 'bold 18px Georgia, serif';
  ctx.fillText(value > 0 ? `+${value} coins` : 'basket empty', b.x + b.w / 2, b.y + 56);
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText('Market stall', b.x + b.w + 16, b.y + 30);
  ctx.fillStyle = PALETTE.inkSoft;
  ctx.font = '12px Georgia, serif';
  ctx.fillText(`Harvested ${state.harvestedCount} · earned ${state.coinsEarned}c`, b.x + b.w + 16, b.y + 50);
  // The message line.
  if (state.message && state.time < state.messageUntil) {
    ctx.fillStyle = PALETTE.ink;
    ctx.font = 'italic 14px Georgia, serif';
    ctx.fillText(state.message, 16, 786);
  }
}

function drawHelp(ctx) {
  ctx.fillStyle = 'rgba(58,47,36,0.72)';
  ctx.fillRect(0, 0, 1280, 800);
  const w = 560;
  const h = 420;
  const x = (1280 - w) / 2;
  const y = (800 - h) / 2;
  ctx.fillStyle = PALETTE.cream;
  rr(ctx, x, y, w, h, 14);
  ctx.fill();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 24px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('How to play Sage\u2019s Terrace', x + 28, y + 44);
  ctx.font = '15px Georgia, serif';
  const lines = [
    'Pick a seed (click, or keys 1–4), then click an empty bed to plant it.',
    'The watering can is in hand: click a bed to water it. Watered beds',
    'grow when the day ends — moisture carries over to the next day.',
    'Radishes are ready in 1 day, tomatoes in 2, sunflowers in 3,',
    'pumpkins in 4. Each season doubles one crop — plant for the season.',
    'Winter stops outdoor growth. The greenhouse bed (top right) keeps',
    'one crop alive through the cold.',
    'Rain waters every bed for free. Wind dries the soil faster.',
    'Click weeds to pull them and aphids to shoo them. Keep beds watered',
    'and a ladybug moves in to help.',
    'Click a ready crop to harvest, then sell the basket at the market stall.',
    '',
    'W — watering can · N — end day · M — sound · R — restart · H — close',
  ];
  lines.forEach((line, i) => ctx.fillText(line, x + 28, y + 76 + i * 24));
}

export function drawHud(ctx, state) {
  drawTopBar(ctx, state);
  drawSeedRail(ctx, state);
  drawBottomRail(ctx, state);
  if (state.helpOpen) drawHelp(ctx);
}
