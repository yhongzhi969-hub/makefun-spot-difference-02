// Scene 3 — Orbital Station, Window Seat.
// A cosy module: Earth in the great round window, blinking consoles
// (blink phase from the shared clock), a plant pod, floating tools
// and a round little robot who waters nothing in zero gravity.

import { W, H, makeRng, skyGradient, circle, ellipse, roundRect,
  line, glow, label, pottedPlant, speckles } from "./draw-helpers.js";

function consoleBank(ctx, x, y, seed, t) {
  roundRect(ctx, x, y, 150, 108, 12, "#2c3a52");
  roundRect(ctx, x + 10, y + 10, 130, 52, 8, "#101c2e");
  const rng = makeRng(seed);
  // A wiggly telemetry trace, identical in both panels.
  ctx.beginPath();
  for (let i = 0; i <= 24; i++) {
    const px = x + 16 + i * 5;
    const py = y + 36 + Math.sin(i * 1.3 + seed) * 13 * rng();
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.strokeStyle = "#5ee0b8";
  ctx.lineWidth = 2.4;
  ctx.stroke();
  const cols = ["#ff6b81", "#ffc94d", "#5ee0b8", "#7cc7ff"];
  for (let r = 0; r < 2; r++) {
    for (let i = 0; i < 6; i++) {
      const lit = Math.sin(t * 2.4 + seed + r * 7 + i * 2.3) > -0.2;
      circle(ctx, x + 24 + i * 21, y + 78 + r * 20, 6,
        lit ? cols[(i + r) % 4] : "#44546e");
    }
  }
}

function gauge(ctx, x, y, r, angle, colour) {
  circle(ctx, x, y, r, "#e8eef6");
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.strokeStyle = "#7c8aa0";
  ctx.lineWidth = 4;
  ctx.stroke();
  for (let i = 0; i < 7; i++) {
    const a = Math.PI * 0.75 + i * (Math.PI * 1.5 / 6);
    line(ctx, x + Math.cos(a) * (r - 7), y + Math.sin(a) * (r - 7),
      x + Math.cos(a) * (r - 2), y + Math.sin(a) * (r - 2), "#44546e", 2);
  }
  line(ctx, x, y, x + Math.cos(angle) * (r - 9), y + Math.sin(angle) * (r - 9), colour, 3.4);
  circle(ctx, x, y, 4, "#2c3a52");
}

export function paintStation(ctx, changed, t) {
  skyGradient(ctx, [[0, "#232f47"], [1, "#141c2c"]]);
  // Wall panels with rivets.
  ctx.strokeStyle = "rgba(140,165,200,0.20)";
  ctx.lineWidth = 2;
  for (let i = 1; i < 5; i++) line(ctx, i * 112, 0, i * 112, H, "rgba(140,165,200,0.16)", 2);
  line(ctx, 0, 330, W, 330, "rgba(140,165,200,0.25)", 3);
  const rngRiv = makeRng(5150);
  for (let i = 0; i < 40; i++) circle(ctx, rngRiv() * W, rngRiv() * H, 2.2, "rgba(180,200,230,0.35)");

  // The great round window: stars, Earth, a drifting satellite.
  ctx.save();
  ctx.beginPath();
  ctx.arc(196, 158, 118, 0, Math.PI * 2);
  ctx.clip();
  skyGradient(ctx, [[0, "#050914"], [1, "#0d1d3a"]]);
  speckles(ctx, makeRng(777), 110, 300, "rgba(255,255,255,0.9)");
  glow(ctx, 196, 330, 190, "rgba(90,160,255,0.5)");
  circle(ctx, 196, 356, 150, "#2e6fd8");
  ellipse(ctx, 140, 300, 62, 26, "#3fae6a", -0.4);
  ellipse(ctx, 262, 322, 54, 22, "#57c785", 0.3);
  ellipse(ctx, 196, 268, 84, 15, "rgba(255,255,255,0.75)", -0.12);
  ellipse(ctx, 120, 338, 70, 14, "rgba(255,255,255,0.6)", 0.15);
  // Difference 1 (vanished): the little satellite is gone.
  if (!changed.has("station-satellite")) {
    const sx = 286 + Math.sin(t * 0.4) * 4;
    const sy = 84 + Math.cos(t * 0.4) * 3;
    roundRect(ctx, sx - 10, sy - 8, 20, 16, 3, "#c8d4e6");
    roundRect(ctx, sx - 40, sy - 6, 26, 12, 2, "#3f6fd8");
    roundRect(ctx, sx + 14, sy - 6, 26, 12, 2, "#3f6fd8");
    circle(ctx, sx, sy, 3.4, "#ffc94d");
  }
  ctx.restore();
  ctx.beginPath();
  ctx.arc(196, 158, 118, 0, Math.PI * 2);
  ctx.strokeStyle = "#8aa0bc";
  ctx.lineWidth = 13;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(196, 158, 126, 0, Math.PI * 2);
  ctx.strokeStyle = "#54677f";
  ctx.lineWidth = 3;
  ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    circle(ctx, 196 + Math.cos(a) * 118, 158 + Math.sin(a) * 118, 4, "#d8e4f2");
  }

  // Difference 2 (added): a second moonlet peeks over the Earth.
  if (changed.has("station-moonlet")) {
    circle(ctx, 124, 224, 17, "#d8d2c4");
    circle(ctx, 118, 220, 4, "#b8b0a0");
    circle(ctx, 130, 230, 3, "#b8b0a0");
  }

  consoleBank(ctx, 356, 44, 31, t);
  consoleBank(ctx, 356, 172, 97, t);

  // Difference 3 (recoloured): the big status lamp turns green.
  const lamp = changed.has("station-lamp") ? "#5ee0b8" : "#ff6b81";
  glow(ctx, 392, 316, 44, changed.has("station-lamp")
    ? "rgba(94,224,184,0.35)" : "rgba(255,107,129,0.35)");
  circle(ctx, 392, 316, 17, lamp);
  circle(ctx, 386, 310, 5, "rgba(255,255,255,0.75)");
  roundRect(ctx, 378, 332, 28, 10, 4, "#54677f");

  // Difference 4 (moved): the floating wrench drifts to a new spot.
  const wx = changed.has("station-wrench") ? 330 : 292;
  const wy = (changed.has("station-wrench") ? 356 : 322) + Math.sin(t * 1.3) * 4;
  ctx.save();
  ctx.translate(wx, wy);
  ctx.rotate(0.7 + Math.sin(t * 0.8) * 0.12);
  roundRect(ctx, -5, -26, 10, 52, 5, "#c8d4e6");
  circle(ctx, 0, -30, 12, "#c8d4e6");
  ctx.beginPath();
  ctx.moveTo(0, -30);
  ctx.lineTo(13, -42);
  ctx.lineTo(13, -18);
  ctx.closePath();
  ctx.fillStyle = "#1a2438";
  ctx.fill();
  ctx.restore();

  // Difference 5 (scaled): the plant pod's sprout doubles in size.
  roundRect(ctx, 44, 330, 96, 62, 14, "rgba(150,210,235,0.28)");
  ctx.strokeStyle = "#8aa0bc";
  ctx.lineWidth = 3;
  ctx.strokeRect(44, 330, 96, 62);
  pottedPlant(ctx, 92, 356, changed.has("station-sprout") ? 27 : 15, "#57c785");
  label(ctx, "POD-3", 92, 404, 13, "#a8c4e0");

  // Difference 6 (text): the mission plaque gains a word.
  roundRect(ctx, 168, 344, 150, 48, 10, "#101c2e");
  ctx.strokeStyle = "#ffc94d";
  ctx.lineWidth = 2.4;
  ctx.strokeRect(168, 344, 150, 48);
  label(ctx, changed.has("station-plaque") ? "ORBIT DAY 214" : "ORBIT DAY 21",
    243, 362, 17, "#ffd76a");
  label(ctx, "· window seat ·", 243, 382, 12, "#a8c4e0");

  // Difference 7 (count): four oxygen tanks become three.
  const tanks = changed.has("station-tanks") ? 3 : 4;
  for (let i = 0; i < tanks; i++) {
    const x = 448 + i * 30;
    roundRect(ctx, x, 322, 24, 66, 11, i % 2 ? "#7cc7ff" : "#a8dcf2");
    roundRect(ctx, x + 7, 312, 10, 12, 3, "#8aa0bc");
    roundRect(ctx, x + 4, 342, 16, 8, 3, "rgba(255,255,255,0.65)");
  }

  // Gauges row; the right needle is difference 8 (flipped side).
  gauge(ctx, 452, 306, 21, -2.2, "#d9382e");
  const needle = changed.has("station-gauge") ? -0.5 : -2.6;
  gauge(ctx, 502, 306, 21, needle, "#2e6fd8");

  // The round robot, hovering on the shared clock, holding a mug.
  const ry = 262 + Math.sin(t * 1.6) * 5;
  glow(ctx, 300, ry + 46, 40, "rgba(124,199,255,0.30)");
  ellipse(ctx, 300, ry, 30, 27, "#e8eef6");
  ellipse(ctx, 300, ry - 4, 21, 16, "#101c2e");
  circle(ctx, 292, ry - 6, 4.6, "#5ee0b8");
  circle(ctx, 308, ry - 6, 4.6, "#5ee0b8");
  ctx.beginPath();
  ctx.arc(300, ry + 2, 8, Math.PI * 0.15, Math.PI * 0.85);
  ctx.strokeStyle = "#5ee0b8";
  ctx.lineWidth = 2.6;
  ctx.stroke();
  line(ctx, 300, ry - 27, 300, ry - 40, "#8aa0bc", 3.4);
  circle(ctx, 300, ry - 44, 5, Math.sin(t * 3) > 0 ? "#ffc94d" : "#b8860b");
  ellipse(ctx, 268, ry + 12, 10, 6, "#c8d4e6", 0.7);
  ellipse(ctx, 334, ry + 8, 10, 6, "#c8d4e6", -0.7);
  roundRect(ctx, 338, ry - 4, 16, 18, 4, "#ff8fab");
  label(ctx, "☕", 346, ry + 5, 11, "#7a2e3f");

  // Pipes along the ceiling with valve wheels.
  line(ctx, 0, 22, W, 22, "#54677f", 10);
  line(ctx, 0, 22, W, 22, "#7c93b0", 4);
  for (const x of [70, 300, 520]) {
    ctx.beginPath();
    ctx.arc(x, 40, 13, 0, Math.PI * 2);
    ctx.strokeStyle = "#c2543a";
    ctx.lineWidth = 4.4;
    ctx.stroke();
    line(ctx, x - 13, 40, x + 13, 40, "#c2543a", 3.4);
    line(ctx, x, 27, x, 53, "#c2543a", 3.4);
  }
  // Floor grating.
  ctx.fillStyle = "rgba(0,0,0,0.28)";
  for (let i = 0; i < 14; i++) ctx.fillRect(8 + i * 40, 404, 26, 9);
}
