// Scene 1 — Paper Lantern Night Market.
// `changed` holds the ids of differences active in the twin panel;
// the original panel always paints with an empty set. `t` is the
// shared animation clock, identical for both panels.

import { W, H, makeRng, skyGradient, circle, ellipse, roundRect,
  line, glow, label, lantern, cat, jar, speckles } from "./draw-helpers.js";

function roofRow(ctx) {
  ctx.fillStyle = "#2b1d42";
  const roofs = [[-10, 196, 130], [96, 176, 150], [222, 200, 120], [330, 172, 160], [466, 194, 120]];
  for (const [x, y, w] of roofs) {
    ctx.beginPath();
    ctx.moveTo(x, y + 34);
    ctx.lineTo(x + w / 2, y);
    ctx.lineTo(x + w, y + 34);
    ctx.lineTo(x + w - 12, y + 34);
    ctx.lineTo(x + w - 12, y + 92);
    ctx.lineTo(x + 12, y + 92);
    ctx.lineTo(x + 12, y + 34);
    ctx.closePath();
    ctx.fill();
  }
  // Lit windows in the rooftops, same windows in both panels.
  const rng = makeRng(7101);
  for (let i = 0; i < 26; i++) {
    const x = 16 + rng() * (W - 32);
    const y = 196 + rng() * 62;
    roundRect(ctx, x, y, 9, 12, 2, rng() > 0.35 ? "#ffd98a" : "#4a3566");
  }
}

function lanternString(ctx, y, sag, colours, t, skipIndex = -1) {
  ctx.beginPath();
  ctx.moveTo(-6, y);
  ctx.quadraticCurveTo(W / 2, y + sag * 2, W + 6, y - 8);
  ctx.strokeStyle = "rgba(20,12,30,0.85)";
  ctx.lineWidth = 2.4;
  ctx.stroke();
  const n = colours.length;
  for (let i = 0; i < n; i++) {
    if (i === skipIndex) continue;
    const f = (i + 0.5) / n;
    const x = -6 + f * (W + 12);
    const yy = (1 - f) * (1 - f) * y + 2 * (1 - f) * f * (y + sag * 2) + f * f * (y - 8);
    line(ctx, x, yy, x, yy + 13, "rgba(20,12,30,0.85)", 2);
    lantern(ctx, x, yy + 30, 17, colours[i], Math.sin(t * 1.4 + i * 1.7) * 2.2);
  }
}

function stall(ctx, x, awningA, awningB, signText, signColour) {
  // Posts and counter.
  roundRect(ctx, x, 232, 10, 138, 4, "#5a3a26");
  roundRect(ctx, x + 176, 232, 10, 138, 4, "#5a3a26");
  roundRect(ctx, x - 8, 318, 202, 16, 5, "#8a5a34");
  roundRect(ctx, x - 2, 334, 190, 52, 5, "#6e4526");
  for (let i = 0; i < 5; i++) line(ctx, x + 18 + i * 40, 338, x + 18 + i * 40, 382, "#59371f", 3);
  // Striped awning with a scalloped edge.
  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = i % 2 ? awningA : awningB;
    ctx.beginPath();
    ctx.moveTo(x - 14 + i * 27, 238);
    ctx.lineTo(x + 2 + i * 27, 206);
    ctx.lineTo(x + 29 + i * 27, 206);
    ctx.lineTo(x + 13 + i * 27, 238);
    ctx.closePath();
    ctx.fill();
    circle(ctx, x - 1 + i * 27, 239, 13, i % 2 ? awningA : awningB);
  }
  // Sign board on the counter front, clear of the food.
  roundRect(ctx, x + 34, 342, 120, 32, 6, "#2e1c12");
  ctx.strokeStyle = signColour;
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 38, 346, 112, 24);
  label(ctx, signText, x + 94, 359, 15, signColour);
  glow(ctx, x + 94, 292, 86, "rgba(255,190,100,0.13)");
}

export function paintMarket(ctx, changed, t) {
  skyGradient(ctx, [[0, "#1b1440"], [0.55, "#33205c"], [1, "#4a2750"]]);
  speckles(ctx, makeRng(4242), 90, 190, "rgba(255,244,214,0.8)");
  circle(ctx, 500, 48, 25, "#f7e8bc");
  circle(ctx, 490, 42, 22, "#241a4e");
  roofRow(ctx);

  // Difference 2 (added): a cat appears on the right rooftop.
  if (changed.has("market-cat")) cat(ctx, 452, 176, 17, "#d98a3d", 1);
  cat(ctx, 84, 190, 14, "#17102a", -1);

  // Difference 1 (vanished): one lantern leaves the top string.
  lanternString(ctx, 26, 30,
    ["#e84a4a", "#f2a03d", "#e84a4a", "#f7d154", "#e84a4a", "#f2a03d", "#e84a4a"],
    t, changed.has("market-lantern-gone") ? 1 : -1);
  lanternString(ctx, 96, 24,
    ["#f7d154", "#e84a4a", "#7cc7ff", "#f2a03d", "#e84a4a", "#f7d154"], t + 2);

  // Difference 5 (scaled): the great centre lantern shrinks.
  line(ctx, 282, 58, 282, 92, "rgba(20,12,30,0.9)", 3);
  const bigR = changed.has("market-big-lantern") ? 23 : 36;
  lantern(ctx, 282, 132, bigR, "#d9382e", Math.sin(t * 1.1) * 3);
  if (bigR > 30) label(ctx, "福", 282, 132, 30, "#ffe9a8");

  // Difference 3 (recoloured): the left awning turns violet.
  const awn = changed.has("market-awning") ? ["#8a4fd8", "#f3e6ff"] : ["#1f8a80", "#f3e6ff"];
  stall(ctx, 34, awn[0], awn[1], "STEAM BUNS", "#ffd98a");
  // Difference 6 (text): the right sign loses its final S.
  stall(ctx, 340, "#c23b4e", "#ffe9d6",
    changed.has("market-sign") ? "NOODLE" : "NOODLES", "#ffb3a0");

  // Left counter: stacked steamers and jars.
  for (let i = 0; i < 3; i++) {
    ellipse(ctx, 92, 312 - i * 17, 40, 11, "#c9a06a");
    roundRect(ctx, 52, 300 - i * 17, 80, 13, 6, "#b98d55");
  }
  // Difference 7 (count): six buns on the tray become four.
  const buns = changed.has("market-buns") ? 4 : 6;
  ellipse(ctx, 176, 314, 34, 9, "#8a5a34");
  for (let i = 0; i < buns; i++) {
    const bx = 152 + (i % 3) * 24;
    const by = 302 - Math.floor(i / 3) * 17;
    circle(ctx, bx, by, 11, "#fff3dd");
    circle(ctx, bx, by - 3, 3.4, "#e8b34b");
  }
  jar(ctx, 62, 318, 24, 34, "#3f7fbf", "#d9382e");
  jar(ctx, 214, 318, 22, 30, "#57a773", "#f2a03d");

  // Right counter: skewer grill, bowls and the wandering jar.
  roundRect(ctx, 372, 296, 92, 22, 6, "#3a3a44");
  for (let i = 0; i < 6; i++) {
    const sx = 384 + i * 14;
    line(ctx, sx, 296, sx + 4, 262, "#d9c9a8", 2.4);
    circle(ctx, sx + 3, 270, 6, i % 2 ? "#c2543a" : "#e88a4b");
    circle(ctx, sx + 4, 282, 6, i % 2 ? "#57a773" : "#c2543a");
  }
  for (let i = 0; i < 3; i++) {
    ellipse(ctx, 492, 310 - i * 12, 24, 8, i % 2 ? "#7cc7ff" : "#f3e6ff");
  }
  // Difference 4 (moved): the blue jar slides along the counter.
  const jarX = changed.has("market-jar") ? 366 : 340;
  jar(ctx, jarX, 318, 24, 36, "#2e6fd8", "#ffd76a");
  jar(ctx, 522, 318, 22, 30, "#c23b4e", "#f3e6ff");

  // Difference 8 (flipped): the fish banner swims the other way.
  const flip = changed.has("market-banner") ? -1 : 1;
  line(ctx, 282, 196, 282, 330, "#4a2f1c", 5);
  ctx.save();
  ctx.translate(282, 238);
  ctx.scale(flip, 1);
  ctx.beginPath();
  ctx.moveTo(0, -34);
  ctx.quadraticCurveTo(52, -26, 58, 0);
  ctx.quadraticCurveTo(52, 26, 0, 34);
  ctx.quadraticCurveTo(16, 0, 0, -34);
  ctx.fillStyle = "#f2a03d";
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(58, 0);
  ctx.lineTo(80, -18);
  ctx.lineTo(80, 18);
  ctx.closePath();
  ctx.fillStyle = "#e84a4a";
  ctx.fill();
  circle(ctx, 20, -8, 5, "#241a33");
  ctx.restore();
  lantern(ctx, 282, 316, 15, "#f7d154", Math.sin(t * 1.6) * 2);

  // Cobblestone street and crates in the foreground.
  ctx.fillStyle = "#241635";
  ctx.fillRect(0, 386, W, H - 386);
  const rng = makeRng(9182);
  for (let i = 0; i < 46; i++) {
    ellipse(ctx, rng() * W, 390 + rng() * 26, 16 + rng() * 14, 5, "rgba(140,110,180,0.25)");
  }
  roundRect(ctx, 18, 384, 46, 34, 4, "#7a4f2a");
  roundRect(ctx, 496, 382, 48, 36, 4, "#7a4f2a");
  line(ctx, 18, 401, 64, 401, "#59371f", 3);
  line(ctx, 496, 400, 544, 400, "#59371f", 3);
  glow(ctx, 282, 210, 300, "rgba(255,170,80,0.07)");
}
