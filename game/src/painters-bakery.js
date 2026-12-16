// Scene 4 — Bakery at Dawn.
// Warm shelves of loaves and croissants, a brick oven with a real
// fire glow, sunrise in the arched window and steam curling off
// the first tray (steam phase from the shared clock).

import { W, H, makeRng, skyGradient, circle, ellipse, roundRect,
  line, glow, label, cat, jar } from "./draw-helpers.js";

function loaf(ctx, x, y, s, crust) {
  ellipse(ctx, x, y, s, s * 0.58, crust);
  ctx.strokeStyle = "rgba(255,240,210,0.8)";
  ctx.lineWidth = 2.6;
  for (const d of [-0.45, 0, 0.45]) {
    ctx.beginPath();
    ctx.moveTo(x + d * s - 5, y - s * 0.34);
    ctx.quadraticCurveTo(x + d * s, y - s * 0.55, x + d * s + 6, y - s * 0.3);
    ctx.stroke();
  }
}

function croissant(ctx, x, y, s, flip = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip, 1);
  ctx.beginPath();
  ctx.arc(0, 0, s, Math.PI * 0.15, Math.PI * 1.25);
  ctx.arc(s * 0.34, -s * 0.2, s * 0.72, Math.PI * 1.2, Math.PI * 0.1, true);
  ctx.closePath();
  ctx.fillStyle = "#d98a3d";
  ctx.fill();
  ctx.strokeStyle = "rgba(140,80,25,0.55)";
  ctx.lineWidth = 2;
  for (const d of [-0.5, -0.1, 0.32]) {
    ctx.beginPath();
    ctx.moveTo(d * s, -s * 0.72);
    ctx.quadraticCurveTo(d * s + 4, 0, d * s, s * 0.6);
    ctx.stroke();
  }
  ctx.restore();
}

function breadShelf(ctx, y, seed) {
  roundRect(ctx, 24, y, 300, 11, 4, "#7a4a26");
  const rng = makeRng(seed);
  for (let i = 0; i < 5; i++) {
    const x = 58 + i * 60 + rng() * 6;
    if (i % 2) croissant(ctx, x, y - 16, 19, i % 4 === 1 ? 1 : -1);
    else loaf(ctx, x, y - 15, 24 + rng() * 5, ["#c97b3a", "#b4622e", "#e0a458"][i % 3]);
  }
}

export function paintBakery(ctx, changed, t) {
  skyGradient(ctx, [[0, "#f7dfba"], [0.65, "#f2c894"], [1, "#e0a878"]]);
  // Wall tiles behind the counter.
  ctx.strokeStyle = "rgba(170,110,60,0.25)";
  ctx.lineWidth = 2;
  for (let x = 0; x <= W; x += 46) line(ctx, x, 0, x, 330, "rgba(170,110,60,0.18)", 2);
  for (let y = 0; y <= 330; y += 46) line(ctx, 0, y, W, y, "rgba(170,110,60,0.18)", 2);

  // Arched sunrise window, right side.
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(404, 238);
  ctx.lineTo(404, 104);
  ctx.quadraticCurveTo(404, 30, 472, 30);
  ctx.quadraticCurveTo(540, 30, 540, 104);
  ctx.lineTo(540, 238);
  ctx.closePath();
  ctx.clip();
  skyGradient(ctx, [[0, "#8ec9e8"], [0.55, "#f7c873"], [1, "#ff9e6b"]]);
  glow(ctx, 472, 196, 120, "rgba(255,190,90,0.8)");
  circle(ctx, 472, 204, 34, "#ffdf7e");
  ellipse(ctx, 420, 238, 90, 30, "#7a9a5c");
  ellipse(ctx, 530, 244, 80, 34, "#5f8547");
  // Difference 1 (vanished): one bird leaves the dawn sky.
  ctx.strokeStyle = "#4a3a52";
  ctx.lineWidth = 2.6;
  const birds = changed.has("bakery-bird") ? [[428, 74], [508, 58]] :
    [[428, 74], [468, 92], [508, 58]];
  for (const [bx, by] of birds) {
    ctx.beginPath();
    ctx.arc(bx - 8, by, 8, Math.PI * 1.15, Math.PI * 1.95);
    ctx.arc(bx + 8, by, 8, Math.PI * 1.05, Math.PI * 1.85);
    ctx.stroke();
  }
  ctx.restore();
  ctx.beginPath();
  ctx.moveTo(404, 238);
  ctx.lineTo(404, 104);
  ctx.quadraticCurveTo(404, 30, 472, 30);
  ctx.quadraticCurveTo(540, 30, 540, 104);
  ctx.lineTo(540, 238);
  ctx.closePath();
  ctx.strokeStyle = "#7a4a26";
  ctx.lineWidth = 9;
  ctx.stroke();
  line(ctx, 472, 34, 472, 238, "#7a4a26", 6);
  line(ctx, 404, 140, 540, 140, "#7a4a26", 6);

  breadShelf(ctx, 108, 611);
  breadShelf(ctx, 196, 822);

  // Difference 2 (added): a jam tart appears on the top shelf.
  if (changed.has("bakery-tart")) {
    ellipse(ctx, 318, 92, 24, 10, "#e8b34b");
    circle(ctx, 318, 86, 13, "#c23b4e");
    circle(ctx, 313, 82, 3.4, "#ff8fab");
  }

  // Difference 3 (recoloured): the awning valance over the shelves.
  const valance = changed.has("bakery-valance") ? "#2e8b9a" : "#c23b4e";
  for (let i = 0; i < 9; i++) {
    circle(ctx, 42 + i * 36, 34, 19, i % 2 ? "#fff3dd" : valance);
  }
  roundRect(ctx, 22, 8, 326, 28, 8, valance);
  label(ctx, "· MORNING CRUST ·", 185, 23, 17, "#fff7e8");

  // Brick oven with fire, lower left.
  roundRect(ctx, 30, 238, 196, 150, 16, "#9a5540");
  const rngBrick = makeRng(2024);
  for (let i = 0; i < 34; i++) {
    roundRect(ctx, 40 + rngBrick() * 168, 248 + rngBrick() * 128, 30, 12, 3,
      "rgba(70,35,25,0.28)");
  }
  ctx.beginPath();
  ctx.moveTo(62, 356);
  ctx.lineTo(62, 300);
  ctx.quadraticCurveTo(62, 262, 128, 262);
  ctx.quadraticCurveTo(194, 262, 194, 300);
  ctx.lineTo(194, 356);
  ctx.closePath();
  ctx.fillStyle = "#2a160e";
  ctx.fill();
  glow(ctx, 128, 330, 74, "rgba(255,140,50,0.55)");
  for (let i = 0; i < 5; i++) {
    const fx = 88 + i * 20;
    const fh = 34 + Math.sin(t * 6 + i * 1.9) * 8;
    ctx.beginPath();
    ctx.moveTo(fx - 11, 356);
    ctx.quadraticCurveTo(fx, 356 - fh, fx + 11, 356);
    ctx.closePath();
    ctx.fillStyle = i % 2 ? "#f2762e" : "#ffb36b";
    ctx.fill();
  }
  roundRect(ctx, 52, 356, 152, 14, 5, "#6e3a28");
  label(ctx, "OVEN No.2", 128, 384, 14, "#ffe9d6");

  // Difference 4 (moved): the flour sack hops to the other side.
  const sackX = changed.has("bakery-sack") ? 322 : 262;
  ctx.beginPath();
  ctx.moveTo(sackX - 26, 392);
  ctx.quadraticCurveTo(sackX - 30, 338, sackX - 12, 330);
  ctx.lineTo(sackX + 14, 330);
  ctx.quadraticCurveTo(sackX + 30, 340, sackX + 26, 392);
  ctx.closePath();
  ctx.fillStyle = "#e8dcc2";
  ctx.fill();
  roundRect(ctx, sackX - 15, 322, 32, 14, 5, "#c9b48a");
  label(ctx, "FLOUR", sackX, 364, 14, "#8a6a42");

  // Counter with cake stand, jars and the till.
  roundRect(ctx, 330, 318, 214, 16, 5, "#8a5a34");
  roundRect(ctx, 338, 334, 198, 54, 6, "#6e4526");
  // Difference 5 (scaled): the celebration cake grows a tier.
  const tiers = changed.has("bakery-cake") ? 3 : 2;
  ellipse(ctx, 392, 316, 40, 8, "#d8d2c4");
  line(ctx, 392, 316, 392, 330, "#a89a80", 6);
  const cakeCols = ["#ff8fab", "#fff3dd", "#c39bff"];
  for (let i = 0; i < tiers; i++) {
    const wdt = 62 - i * 14;
    roundRect(ctx, 392 - wdt / 2, 288 - i * 24, wdt, 26, 7, cakeCols[i]);
    for (let j = 0; j < 4; j++) {
      circle(ctx, 392 - wdt / 2 + 10 + j * (wdt - 20) / 3, 290 - i * 24, 4.4, "#c23b4e");
    }
  }
  jar(ctx, 462, 318, 26, 40, "#f2a03d", "#c23b4e");
  jar(ctx, 496, 318, 24, 34, "#57a773", "#7a4a26");
  roundRect(ctx, 512, 282, 34, 36, 6, "#44546e");
  label(ctx, "$", 529, 300, 19, "#ffd76a");

  // Difference 6 (text): the counter-front menu changes its special.
  roundRect(ctx, 420, 338, 120, 50, 8, "#33513f");
  ctx.strokeStyle = "#7a4a26";
  ctx.lineWidth = 5;
  ctx.strokeRect(420, 338, 120, 50);
  label(ctx, changed.has("bakery-menu") ? "PLUM TART 4" : "PEAR TART 4", 480, 356, 16, "#eaffea");
  label(ctx, "sourdough · rye", 480, 377, 13, "#bfe6c8");

  // Difference 7 (count): five eggs in the bowl become three.
  ellipse(ctx, 300, 312, 34, 12, "#7cc7ff");
  const eggs = changed.has("bakery-eggs") ? 3 : 5;
  for (let i = 0; i < eggs; i++) {
    ellipse(ctx, 278 + i * 12, 300 - (i % 2) * 7, 8, 10.5, "#fff7e8");
  }

  // Difference 8 (flipped): the wall clock's hands mirror the hour.
  circle(ctx, 366, 152, 27, "#fff7e8");
  ctx.beginPath();
  ctx.arc(366, 152, 27, 0, Math.PI * 2);
  ctx.strokeStyle = "#7a4a26";
  ctx.lineWidth = 5;
  ctx.stroke();
  const hourA = changed.has("bakery-clock") ? -0.6 : -2.2;
  line(ctx, 366, 152, 366 + Math.cos(hourA) * 14, 152 + Math.sin(hourA) * 14, "#3a2a1c", 4.4);
  line(ctx, 366, 152, 366 + Math.cos(-1.1) * 20, 152 + Math.sin(-1.1) * 20, "#3a2a1c", 3);
  circle(ctx, 366, 152, 3.4, "#c23b4e");

  // Steam curls over a fresh tray, phase from the shared clock.
  ctx.strokeStyle = "rgba(255,255,255,0.75)";
  ctx.lineWidth = 3;
  for (let i = 0; i < 3; i++) {
    const sx = 252 + i * 26;
    ctx.beginPath();
    ctx.moveTo(sx, 268);
    ctx.quadraticCurveTo(sx + Math.sin(t * 2.2 + i * 2) * 7, 248, sx, 230);
    ctx.stroke();
  }
  roundRect(ctx, 236, 268, 92, 10, 4, "#a89a80");
  croissant(ctx, 262, 260, 17, 1);
  croissant(ctx, 300, 260, 17, -1);

  // The bakery cat asleep on the warm counter end, both panels.
  cat(ctx, 520, 404, 15, "#4a3428", -1);
  // Floorboards.
  ctx.fillStyle = "rgba(120,70,35,0.30)";
  ctx.fillRect(0, 392, W, 28);
  for (let i = 0; i < 9; i++) line(ctx, i * 66, 392, i * 66 - 18, 420, "rgba(90,50,25,0.4)", 3);
}
