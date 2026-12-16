// Scene 2 — The Glasshouse at Noon.
// Sun through glass panes, three crowded shelves of plants, a stone
// fountain and one very unbothered butterfly (same flight path in
// both panels, driven by the shared clock).

import { W, H, makeRng, skyGradient, circle, ellipse, roundRect,
  line, glow, label, pottedPlant, jar } from "./draw-helpers.js";

const LEAVES = ["#2e8b57", "#3fae6a", "#57c785", "#1f7048", "#7ed491"];

function glassRoof(ctx) {
  // Arched panes over a pale sky.
  for (let i = 0; i < 7; i++) {
    const x = i * 84 - 12;
    ctx.beginPath();
    ctx.moveTo(x, 168);
    ctx.quadraticCurveTo(x + 42, 6, x + 84, 168);
    ctx.lineTo(x + 84, 420);
    ctx.lineTo(x, 420);
    ctx.closePath();
    ctx.fillStyle = i % 2 ? "rgba(190,230,240,0.16)" : "rgba(255,255,255,0.10)";
    ctx.fill();
    ctx.strokeStyle = "rgba(70,110,110,0.55)";
    ctx.lineWidth = 3;
    ctx.stroke();
  }
  line(ctx, 0, 168, W, 168, "rgba(70,110,110,0.6)", 4);
  line(ctx, 0, 96, W, 96, "rgba(70,110,110,0.35)", 2.5);
}

function shelf(ctx, y, seed, skipAt = -1) {
  roundRect(ctx, 26, y, 508, 12, 4, "#7a5230");
  roundRect(ctx, 40, y + 12, 12, 26, 3, "#5f3f24");
  roundRect(ctx, 508, y + 12, 12, 26, 3, "#5f3f24");
  const rng = makeRng(seed);
  for (let i = 0; i < 8; i++) {
    if (i === skipAt) continue;
    const x = 62 + i * 62 + rng() * 8;
    const s = 17 + rng() * 8;
    pottedPlant(ctx, x, y - s * 0.92, s, LEAVES[Math.floor(rng() * LEAVES.length)]);
    if (rng() > 0.55) circle(ctx, x + 8, y - s * 2.1, 5, ["#ff8fab", "#ffd76a", "#c39bff"][i % 3]);
  }
}

export function paintGlasshouse(ctx, changed, t) {
  skyGradient(ctx, [[0, "#bfe6ef"], [0.6, "#e6f4e4"], [1, "#cfe8c8"]]);
  glow(ctx, 472, 58, 150, "rgba(255,230,150,0.75)");
  circle(ctx, 472, 58, 30, "#ffdf7e");
  // Distant garden blobs behind the glass.
  const rngBg = makeRng(3311);
  for (let i = 0; i < 22; i++) {
    ellipse(ctx, rngBg() * W, 120 + rngBg() * 120, 34 + rngBg() * 40, 22 + rngBg() * 18,
      "rgba(90,160,110,0.35)");
  }
  glassRoof(ctx);

  // Hanging vines from the arch, swaying together in both panels.
  for (let i = 0; i < 6; i++) {
    const x = 56 + i * 92;
    const sway = Math.sin(t * 0.9 + i * 2.1) * 5;
    ctx.beginPath();
    ctx.moveTo(x, 30 + (i % 2) * 26);
    ctx.quadraticCurveTo(x + sway, 96, x + sway * 1.6, 148 + (i % 3) * 18);
    ctx.strokeStyle = "#2e7d4f";
    ctx.lineWidth = 3;
    ctx.stroke();
    for (let j = 0; j < 5; j++) {
      ellipse(ctx, x + sway * (j / 4) + (j % 2 ? 9 : -9), 58 + j * 24, 11, 5.5,
        LEAVES[(i + j) % LEAVES.length], j % 2 ? 0.6 : -0.6);
    }
  }

  // Difference 1 (vanished): a shelf plant is simply not there.
  shelf(ctx, 196, 1201, changed.has("glass-plant-gone") ? 2 : -1);
  shelf(ctx, 292, 2402);

  // Difference 3 (recoloured): the watering can turns coral.
  const can = changed.has("glass-can") ? "#ff7a59" : "#2e8b9a";
  roundRect(ctx, 448, 330, 62, 44, 10, can);
  ctx.beginPath();
  ctx.moveTo(448, 344);
  ctx.lineTo(410, 318);
  ctx.lineTo(420, 308);
  ctx.lineTo(452, 330);
  ctx.closePath();
  ctx.fillStyle = can;
  ctx.fill();
  circle(ctx, 414, 312, 9, can);
  ctx.beginPath();
  ctx.arc(482, 330, 24, Math.PI, Math.PI * 2);
  ctx.strokeStyle = can;
  ctx.lineWidth = 7;
  ctx.stroke();

  // Stone fountain, centre foreground, water arcs on the shared clock.
  ellipse(ctx, 262, 384, 96, 22, "#9db3ad");
  ellipse(ctx, 262, 378, 88, 18, "#7cc7e8");
  roundRect(ctx, 250, 318, 24, 58, 8, "#8aa39c");
  ellipse(ctx, 262, 320, 44, 12, "#9db3ad");
  ellipse(ctx, 262, 316, 38, 10, "#a8dcf2");
  circle(ctx, 262, 298, 11, "#8aa39c");
  ctx.strokeStyle = "rgba(120,200,240,0.85)";
  ctx.lineWidth = 3;
  for (const d of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(262, 292);
    ctx.quadraticCurveTo(262 + d * 42, 300 + Math.sin(t * 3) * 3, 262 + d * 62, 372);
    ctx.stroke();
  }

  // Difference 2 (added): a frog appears on the fountain rim.
  if (changed.has("glass-frog")) {
    ellipse(ctx, 338, 372, 17, 12, "#57c785");
    circle(ctx, 330, 360, 6, "#57c785");
    circle(ctx, 346, 360, 6, "#57c785");
    circle(ctx, 330, 360, 2.6, "#17351f");
    circle(ctx, 346, 360, 2.6, "#17351f");
    ellipse(ctx, 338, 378, 10, 6, "#d8f5c8");
  }

  // Difference 4 (moved): the seed packet rack slides left.
  const rackX = changed.has("glass-rack") ? 52 : 84;
  roundRect(ctx, rackX, 322, 74, 58, 6, "#6e4526");
  const packetCols = ["#ff8fab", "#ffd76a", "#7ed491", "#7cc7ff", "#c39bff", "#ffb36b"];
  for (let i = 0; i < 6; i++) {
    roundRect(ctx, rackX + 7 + (i % 3) * 22, 330 + Math.floor(i / 3) * 26, 17, 21, 3, packetCols[i]);
    circle(ctx, rackX + 15 + (i % 3) * 22, 340 + Math.floor(i / 3) * 26, 4, "#fff7e8");
  }

  // Difference 5 (scaled): the tall fern by the door shrinks.
  const fernS = changed.has("glass-fern") ? 20 : 34;
  pottedPlant(ctx, 522, 356, fernS, "#1f7048");
  pottedPlant(ctx, 34, 362, 26, "#3fae6a");

  // Difference 6 (text): the chalkboard swaps one word.
  roundRect(ctx, 386, 196, 140, 74, 8, "#33513f");
  ctx.strokeStyle = "#7a5230";
  ctx.lineWidth = 6;
  ctx.strokeRect(386, 196, 140, 74);
  label(ctx, changed.has("glass-board") ? "WATER DAILY" : "WATER WEEKLY", 456, 220, 14, "#eaffea");
  label(ctx, "· fern · fig ·", 456, 246, 14, "#bfe6c8");

  // Difference 7 (count): three terracotta pots become five.
  const pots = changed.has("glass-pots") ? 5 : 3;
  for (let i = 0; i < pots; i++) {
    const x = 378 + i * 34;
    ctx.beginPath();
    ctx.moveTo(x - 13, 398);
    ctx.lineTo(x + 13, 398);
    ctx.lineTo(x + 9, 420);
    ctx.lineTo(x - 9, 420);
    ctx.closePath();
    ctx.fillStyle = "#b4623a";
    ctx.fill();
    roundRect(ctx, x - 15, 390, 30, 9, 3, "#c97347");
  }

  // Difference 8 (flipped): the shelf gnome turns to face the other way.
  ctx.save();
  ctx.translate(96, 292);
  ctx.scale(changed.has("glass-gnome") ? -1 : 1, 1);
  ellipse(ctx, 0, -16, 17, 20, "#3f6fd8");
  ellipse(ctx, 4, -34, 13, 16, "#f3e6ff");
  circle(ctx, 10, -42, 7, "#f2c49b");
  ctx.beginPath();
  ctx.moveTo(-12, -48);
  ctx.lineTo(16, -48);
  ctx.lineTo(26, -82);
  ctx.closePath();
  ctx.fillStyle = "#d9382e";
  ctx.fill();
  circle(ctx, 27, -83, 5, "#ffd76a");
  roundRect(ctx, -14, -6, 28, 8, 3, "#5a3413");
  ctx.restore();

  // Jars of cuttings on the middle shelf ends.
  jar(ctx, 500, 292, 24, 36, "rgba(160,220,235,0.8)", "#2e8b9a");
  jar(ctx, 44, 196, 22, 32, "rgba(160,220,235,0.8)", "#ff8fab");

  // Butterfly: one shared flight path, wings beating with the clock.
  const bx = 300 + Math.sin(t * 0.55) * 130;
  const by = 120 + Math.sin(t * 1.7) * 26;
  const flap = 0.45 + Math.abs(Math.sin(t * 9)) * 0.55;
  ellipse(ctx, bx - 11 * flap, by - 6, 13 * flap, 8, "#c39bff", -0.6);
  ellipse(ctx, bx + 11 * flap, by - 6, 13 * flap, 8, "#ff8fab", 0.6);
  ellipse(ctx, bx, by, 3.4, 10, "#3a2a4a");

  // Floor tiles.
  ctx.fillStyle = "rgba(120,90,60,0.20)";
  for (let i = 0; i < 8; i++) ctx.fillRect(i * 72, 404, 68, 16);
}
