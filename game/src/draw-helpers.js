// Small canvas primitives shared by every scene painter.
// Both twin panels call the same painter with the same clock and the
// same seeded random stream, so animation and decoration can never
// drift apart and invent a difference that is not on the list.

export const W = 560;
export const H = 420;

// Deterministic random stream: reseeded at the top of every paint,
// so the left and right panels scatter stars, leaves and jars in
// exactly the same places.
export function makeRng(seed) {
  let s = seed >>> 0;
  return function next() {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function skyGradient(ctx, stops) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  for (const [at, colour] of stops) g.addColorStop(at, colour);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
}

export function circle(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

export function ellipse(ctx, x, y, rx, ry, fill, rot = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

export function roundRect(ctx, x, y, w, h, r, fill) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
}

export function line(ctx, x1, y1, x2, y2, stroke, width = 2) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  ctx.stroke();
}

// A soft pool of light: used for lantern glow, lamps and sunbeams.
export function glow(ctx, x, y, r, colour) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, colour);
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

export function label(ctx, text, x, y, size, colour, align = "center", font = "Georgia") {
  ctx.fillStyle = colour;
  ctx.font = `bold ${size}px ${font}, serif`;
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.fillText(text, x, y);
}

// One paper lantern with ribs, cap and tassel. `sway` comes from the
// shared clock, identical for both panels.
export function lantern(ctx, x, y, r, body, sway = 0) {
  const cx = x + sway;
  glow(ctx, cx, y, r * 2.6, "rgba(255,190,90,0.20)");
  ellipse(ctx, cx, y, r, r * 0.82, body);
  ctx.strokeStyle = "rgba(90,20,20,0.35)";
  ctx.lineWidth = 1.4;
  for (const f of [-0.62, -0.3, 0, 0.3, 0.62]) {
    ctx.beginPath();
    ctx.ellipse(cx, y, Math.max(2, r * Math.abs(f) + 2), r * 0.82, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  roundRect(ctx, cx - r * 0.34, y - r * 0.98, r * 0.68, r * 0.24, 3, "#7a2e2e");
  roundRect(ctx, cx - r * 0.34, y + r * 0.76, r * 0.68, r * 0.2, 3, "#7a2e2e");
  line(ctx, cx, y + r * 0.96, cx + sway * 0.6, y + r * 1.5, "#e8b34b", 2.4);
  circle(ctx, cx + sway * 0.6, y + r * 1.56, 3.2, "#e8b34b");
}

// A potted plant: terracotta pot plus a fan of leaves. `flip` mirrors
// the leaf fan, which is how one glasshouse difference hides.
export function pottedPlant(ctx, x, y, s, leaf, flip = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip, 1);
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI / 2 + (i - 3) * 0.34;
    const len = s * (1.5 - Math.abs(i - 3) * 0.16);
    ellipse(ctx, Math.cos(a) * len * 0.55, -s * 0.7 + Math.sin(a) * len * 0.55,
      len * 0.42, s * 0.2, leaf, a);
  }
  ctx.beginPath();
  ctx.moveTo(-s * 0.62, 0);
  ctx.lineTo(s * 0.62, 0);
  ctx.lineTo(s * 0.44, s * 0.95);
  ctx.lineTo(-s * 0.44, s * 0.95);
  ctx.closePath();
  ctx.fillStyle = "#b4623a";
  ctx.fill();
  roundRect(ctx, -s * 0.7, -s * 0.22, s * 1.4, s * 0.3, 4, "#c97347");
  ctx.restore();
}

// A little sitting cat silhouette with a curled tail.
export function cat(ctx, x, y, s, colour, flip = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip, 1);
  ellipse(ctx, 0, 0, s * 0.85, s * 0.62, colour);
  circle(ctx, s * 0.62, -s * 0.62, s * 0.46, colour);
  for (const d of [-0.3, 0.34]) {
    ctx.beginPath();
    ctx.moveTo(s * (0.62 + d - 0.18), -s * 0.95);
    ctx.lineTo(s * (0.62 + d), -s * 1.42);
    ctx.lineTo(s * (0.62 + d + 0.22), -s * 0.92);
    ctx.closePath();
    ctx.fillStyle = colour;
    ctx.fill();
  }
  ctx.beginPath();
  ctx.arc(-s * 0.95, -s * 0.1, s * 0.55, Math.PI * 0.4, Math.PI * 1.5);
  ctx.strokeStyle = colour;
  ctx.lineWidth = s * 0.24;
  ctx.lineCap = "round";
  ctx.stroke();
  circle(ctx, s * 0.78, -s * 0.68, s * 0.07, "#ffd76a");
  ctx.restore();
}

// A jar with a lid and a highlight stripe, for shelves and stalls.
export function jar(ctx, x, y, w, h, body, lid) {
  roundRect(ctx, x - w / 2, y - h, w, h, w * 0.28, body);
  roundRect(ctx, x - w * 0.36, y - h - 7, w * 0.72, 9, 3, lid);
  roundRect(ctx, x - w * 0.34, y - h * 0.82, w * 0.16, h * 0.55, 4, "rgba(255,255,255,0.35)");
}

// Scattered speckles (stars, dust, seeds) from the seeded stream.
export function speckles(ctx, rng, count, yMax, colour, rMax = 1.8) {
  for (let i = 0; i < count; i++) {
    const x = rng() * W;
    const y = rng() * yMax;
    const r = 0.6 + rng() * rMax;
    circle(ctx, x, y, r, colour);
  }
}
