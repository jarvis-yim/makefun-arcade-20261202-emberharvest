// Ember Harvest drawing: every pixel on screen comes from here.
// The HUD is drawn first and largest, so a small screenshot still
// reads: score across the top, lives in the top-left corner, wave
// in the top-right corner.

import { FIELD, CATCHER, COLORS, HUD } from './settings.js';
import { KIND_CINDER, KIND_GOLD, KIND_HEART } from './engine.js';

function nightSky(ctx, stars) {
  const grad = ctx.createLinearGradient(0, 0, 0, FIELD.height);
  grad.addColorStop(0, COLORS.skyTop);
  grad.addColorStop(1, COLORS.skyBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.fillStyle = '#ffffff';
  for (const star of stars) {
    ctx.globalAlpha = star.twinkle;
    ctx.fillRect(star.x, star.y, star.size, star.size);
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = COLORS.ground;
  ctx.fillRect(0, FIELD.height - 28, FIELD.width, 28);
  ctx.fillStyle = '#241a4d';
  ctx.fillRect(0, FIELD.height - 28, FIELD.width, 3);
}

function drawHud(ctx, world) {
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillStyle = COLORS.text;
  ctx.font = 'bold ' + HUD.scoreSize + 'px Verdana, sans-serif';
  ctx.fillText('SCORE ' + world.score, FIELD.width / 2, 14);
  ctx.font = 'bold 20px Verdana, sans-serif';
  ctx.fillStyle = COLORS.dimText;
  ctx.fillText('BEST ' + world.best, FIELD.width / 2, 66);

  ctx.textAlign = 'left';
  ctx.fillStyle = COLORS.heart;
  ctx.font = 'bold ' + HUD.smallSize + 'px Verdana, sans-serif';
  let hearts = '';
  for (let i = 0; i < world.lives; i++) hearts += '♥ ';
  ctx.fillText('LIVES  ' + hearts.trim(), 24, 20);
  ctx.fillStyle = COLORS.dimText;
  ctx.font = '20px Verdana, sans-serif';
  ctx.fillText('catch embers, dodge cinders', 24, 58);

  ctx.textAlign = 'right';
  ctx.fillStyle = COLORS.banner;
  ctx.font = 'bold ' + HUD.smallSize + 'px Verdana, sans-serif';
  ctx.fillText('WAVE ' + world.wave, FIELD.width - 24, 20);
  ctx.fillStyle = COLORS.dimText;
  ctx.font = '20px Verdana, sans-serif';
  ctx.fillText('streak x' + world.streak, FIELD.width - 24, 58);
}

function drawCatcher(ctx, world) {
  const x = world.catcherX;
  const y = CATCHER.y;
  ctx.save();
  ctx.shadowColor = COLORS.catcherGlow;
  ctx.shadowBlur = 22;
  ctx.fillStyle = COLORS.catcherGlow;
  ctx.beginPath();
  ctx.ellipse(x + CATCHER.width / 2, y + 8, CATCHER.width / 2 - 8, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = COLORS.catcherWood;
  ctx.beginPath();
  ctx.moveTo(x + 6, y + 10);
  ctx.lineTo(x + CATCHER.width - 6, y + 10);
  ctx.lineTo(x + CATCHER.width - 18, y + CATCHER.height);
  ctx.lineTo(x + 18, y + CATCHER.height);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = COLORS.catcherRim;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x, y + 10);
  ctx.lineTo(x + CATCHER.width, y + 10);
  ctx.stroke();
  ctx.strokeStyle = '#5a3413';
  ctx.lineWidth = 2;
  for (let i = 1; i <= 3; i++) {
    const yy = y + 10 + (i * (CATCHER.height - 10)) / 4;
    ctx.beginPath();
    ctx.moveTo(x + 10, yy);
    ctx.lineTo(x + CATCHER.width - 10, yy);
    ctx.stroke();
  }
}

function drawItem(ctx, item) {
  ctx.save();
  if (item.kind === KIND_CINDER) {
    ctx.fillStyle = COLORS.cinder;
    ctx.strokeStyle = COLORS.cinderEdge;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(item.x, item.y, item.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#3d1414';
    ctx.beginPath();
    ctx.arc(item.x - 5, item.y - 4, 4, 0, Math.PI * 2);
    ctx.arc(item.x + 6, item.y + 5, 3, 0, Math.PI * 2);
    ctx.fill();
  } else if (item.kind === KIND_GOLD) {
    ctx.shadowColor = COLORS.gold;
    ctx.shadowBlur = 18;
    ctx.fillStyle = COLORS.gold;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? item.radius : item.radius * 0.45;
      const a = (i * Math.PI) / 5 - Math.PI / 2;
      const px = item.x + Math.cos(a) * r;
      const py = item.y + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  } else if (item.kind === KIND_HEART) {
    ctx.fillStyle = COLORS.heart;
    ctx.shadowColor = COLORS.heart;
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.moveTo(item.x, item.y + item.radius * 0.8);
    ctx.bezierCurveTo(item.x - item.radius, item.y, item.x - item.radius * 0.7, item.y - item.radius, item.x, item.y - item.radius * 0.35);
    ctx.bezierCurveTo(item.x + item.radius * 0.7, item.y - item.radius, item.x + item.radius, item.y, item.x, item.y + item.radius * 0.8);
    ctx.fill();
  } else {
    ctx.shadowColor = COLORS.ember;
    ctx.shadowBlur = 16;
    ctx.fillStyle = COLORS.ember;
    ctx.beginPath();
    ctx.arc(item.x, item.y, item.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = COLORS.emberCore;
    ctx.beginPath();
    ctx.arc(item.x, item.y, item.radius * 0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawSparks(ctx, world) {
  for (const spark of world.sparks) {
    ctx.globalAlpha = Math.max(0, spark.life / spark.maxLife);
    ctx.fillStyle = spark.color;
    ctx.fillRect(spark.x, spark.y, spark.size, spark.size);
  }
  ctx.globalAlpha = 1;
}

function drawBanner(ctx, world) {
  if (world.bannerTimer <= 0 || world.banner === '') return;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 54px Verdana, sans-serif';
  ctx.fillStyle = COLORS.banner;
  ctx.shadowColor = '#000000';
  ctx.shadowBlur = 12;
  ctx.fillText(world.banner, FIELD.width / 2, 180);
  ctx.shadowBlur = 0;
}

function centerText(ctx, lines) {
  let y = 210;
  for (const line of lines) {
    ctx.font = line.font;
    ctx.fillStyle = line.color;
    ctx.fillText(line.text, FIELD.width / 2, y);
    y += line.gap;
  }
}

export function drawTitle(ctx, world, stars) {
  nightSky(ctx, stars);
  drawHud(ctx, world);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  centerText(ctx, [
    { text: 'EMBER HARVEST', font: 'bold ' + HUD.titleSize + 'px Verdana, sans-serif', color: COLORS.banner, gap: 110 },
    { text: 'Catch the falling embers. Dodge the cinders.', font: 'bold 30px Verdana, sans-serif', color: COLORS.text, gap: 52 },
    { text: 'Gold stars are worth 50. Hearts give a life back.', font: '26px Verdana, sans-serif', color: COLORS.dimText, gap: 52 },
    { text: 'Move:  ←  →  or mouse  •  Start: SPACE or click', font: 'bold 28px Verdana, sans-serif', color: COLORS.text, gap: 60 },
    { text: 'Every 15 embers a new, faster wave begins.', font: '24px Verdana, sans-serif', color: COLORS.dimText, gap: 0 },
  ]);
}

export function drawPlay(ctx, world, stars) {
  nightSky(ctx, stars);
  for (const item of world.items) drawItem(ctx, item);
  drawCatcher(ctx, world);
  drawSparks(ctx, world);
  drawHud(ctx, world);
  drawBanner(ctx, world);
  if (world.flashes > 0) {
    ctx.fillStyle = 'rgba(255, 60, 60, 0.18)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  }
}

export function drawOver(ctx, world, stars) {
  nightSky(ctx, stars);
  drawHud(ctx, world);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  centerText(ctx, [
    { text: 'GAME OVER', font: 'bold ' + HUD.overSize + 'px Verdana, sans-serif', color: COLORS.danger, gap: 100 },
    { text: 'FINAL SCORE  ' + world.score, font: 'bold ' + HUD.finalSize + 'px Verdana, sans-serif', color: COLORS.text, gap: 80 },
    { text: 'BEST  ' + world.best + '   •   WAVE REACHED  ' + world.wave, font: 'bold 28px Verdana, sans-serif', color: COLORS.dimText, gap: 56 },
    { text: world.overReason || 'The basket is empty.', font: '26px Verdana, sans-serif', color: COLORS.dimText, gap: 60 },
    { text: 'Press R or click to play again', font: 'bold 30px Verdana, sans-serif', color: COLORS.banner, gap: 0 },
  ]);
}
