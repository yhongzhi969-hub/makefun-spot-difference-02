// Twin Lanterns — game state, input and the render loop.
// The two panels are painted by the same scene painter with the same
// clock; only the twin receives the active difference ids. Markers,
// hints and particles are overlays drawn after the painting, in the
// same place on both panels, so they can never look like a change.

import { W, H } from "./draw-helpers.js";
import { SCENES, DIFFICULTIES } from "./scenes.js";
import { playFound, playMiss, playHint, playWin, playTimeUp } from "./audio.js";

const $ = (id) => document.getElementById(id);
const leftCanvas = $("left");
const rightCanvas = $("right");
const lensCanvas = $("lens");
const stage = $("stage");
const params = new URLSearchParams(location.search);
const shotMode = params.get("shot");

const state = {
  scene: 0,
  difficulty: 1, // Classic
  found: new Set(),
  score: 0,
  misses: 0,
  streak: 0,
  bestStreak: 0,
  hints: 0,
  hintStage: 0, // 0 none, 1 quadrant shown, 2 precise ring shown
  hintTarget: null,
  startedAt: performance.now(),
  finishedAt: 0,
  over: false,
  won: false,
  lensOn: false,
  ring: { panel: 1, x: W / 2, y: H / 2, visible: false },
  particles: [],
  missMarks: [],
  fixedClock: shotMode ? 1.35 : null,
};

function scene() { return SCENES[state.scene]; }
function difficulty() { return DIFFICULTIES[state.difficulty]; }
function activeDiffs() { return scene().diffs.slice(0, difficulty().count); }
function remaining() { return activeDiffs().filter((d) => !state.found.has(d.id)); }

function loadStars() {
  try { return JSON.parse(localStorage.getItem("twin-lanterns-stars") || "{}"); }
  catch { return {}; }
}
function saveStars(stars) {
  try { localStorage.setItem("twin-lanterns-stars", JSON.stringify(stars)); }
  catch { /* private mode: stars simply do not persist */ }
}

function banner(text, cls = "") {
  const el = $("banner");
  el.textContent = text;
  el.className = cls;
  $("status").textContent = text;
}

function fmtTime(sec) {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

function elapsedSec() {
  const end = state.finishedAt || performance.now();
  return Math.max(0, (end - state.startedAt) / 1000);
}

function refreshHud() {
  const total = activeDiffs().length;
  $("remainNum").textContent = String(total - state.found.size);
  $("score").textContent = String(state.score);
  $("streak").textContent = `×${state.streak}`;
  $("misses").textContent = String(state.misses);
  $("found").textContent = `${state.found.size} / ${total}`;
  $("sceneName").textContent = scene().name;
  $("sceneName2").textContent = scene().name;
  const limit = difficulty().timeLimit;
  if (limit && !state.over) {
    const left = Math.max(0, limit - elapsedSec());
    $("clock").textContent = fmtTime(left);
    $("clock").style.color = left < 30 ? "#ff6b81" : "";
  } else {
    $("clock").textContent = fmtTime(elapsedSec());
    $("clock").style.color = "";
  }
  $("diffBtn").textContent =
    `${difficulty().name} · ${difficulty().count}${limit ? " · timed" : ""}`;
  $("lensBtn").classList.toggle("on", state.lensOn);
  document.querySelectorAll(".sceneBtn").forEach((btn, i) => {
    btn.classList.toggle("on", i === state.scene);
  });
}

function buildSceneButtons() {
  const nav = $("scenes");
  nav.innerHTML = "";
  const stars = loadStars();
  SCENES.forEach((s, i) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "sceneBtn";
    const earned = stars[s.id] || 0;
    btn.innerHTML = `${i + 1}. ${s.short} <span class="stars">${"★".repeat(earned)}${"☆".repeat(3 - earned)}</span>`;
    btn.addEventListener("click", () => startScene(i));
    nav.appendChild(btn);
  });
}

function startScene(index, keepScore = false) {
  state.scene = ((index % SCENES.length) + SCENES.length) % SCENES.length;
  state.found = new Set();
  state.misses = 0;
  state.streak = 0;
  state.hints = 0;
  state.hintStage = 0;
  state.hintTarget = null;
  state.over = false;
  state.won = false;
  state.finishedAt = 0;
  state.startedAt = performance.now();
  state.particles = [];
  state.missMarks = [];
  if (!keepScore) state.score = 0;
  banner(`${scene().name} — ${activeDiffs().length} differences hide in the twin.`);
  buildSceneButtons();
  refreshHud();
}

function burst(x, y) {
  const colours = ["#ffc94d", "#ff6b81", "#5ee0b8", "#7cc7ff", "#fff3dd"];
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2 + Math.random() * 0.3;
    const v = 0.7 + Math.random() * 1.9;
    state.particles.push({
      x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 0.7,
      life: 1, colour: colours[i % colours.length],
    });
  }
}

function starsForWin() {
  let stars = 3;
  if (state.misses >= 2 || state.hints >= 1) stars = 2;
  if (state.misses >= 5 || state.hints >= 3) stars = 1;
  return stars;
}

function finishWin() {
  state.over = true;
  state.won = true;
  state.finishedAt = performance.now();
  const timeBonus = Math.max(0, 300 - Math.floor(elapsedSec()) * 2);
  const flawless = state.misses === 0 && state.hints === 0;
  state.score += timeBonus + (flawless ? 250 : 0);
  const stars = starsForWin();
  const all = loadStars();
  if (stars > (all[scene().id] || 0)) {
    all[scene().id] = stars;
    saveStars(all);
  }
  playWin();
  banner(
    `Scene complete in ${fmtTime(elapsedSec())}! ${"★".repeat(stars)}${"☆".repeat(3 - stars)}` +
    ` · time bonus +${timeBonus}${flawless ? " · flawless +250" : ""} — press N for the next scene.`,
    "win");
  buildSceneButtons();
  refreshHud();
}

function finishTimeUp() {
  state.over = true;
  state.finishedAt = performance.now();
  playTimeUp();
  banner(`Time up — ${remaining().length} still hiding. The grey rings show where they were.`, "bad");
  refreshHud();
}

function guess(x, y) {
  if (state.over) return;
  const scale = difficulty().radiusScale;
  const hit = remaining().find((d) => Math.hypot(d.x - x, d.y - y) <= d.r * scale);
  if (hit) {
    state.found.add(hit.id);
    state.streak += 1;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    const gained = 100 + (state.streak - 1) * 20;
    state.score += gained;
    if (state.hintTarget === hit.id) {
      state.hintStage = 0;
      state.hintTarget = null;
    }
    burst(hit.x, hit.y);
    playFound(state.streak);
    const left = remaining().length;
    banner(left
      ? `Found it — ${hit.note}. +${gained} · ${left} still to find.`
      : `Found it — ${hit.note}. +${gained}`);
    if (!left) finishWin();
  } else {
    state.misses += 1;
    state.streak = 0;
    state.score = Math.max(0, state.score - difficulty().missCost);
    state.missMarks.push({ x, y, until: performance.now() + 650 });
    playMiss();
    banner(`Not there — that part is identical. −${difficulty().missCost}`, "bad");
  }
  refreshHud();
}

function useHint() {
  if (state.over) return;
  const left = remaining();
  if (!left.length) return;
  if (state.hintStage === 0 || !left.some((d) => d.id === state.hintTarget)) {
    state.hintTarget = left[0].id;
    state.hintStage = 1;
    state.hints += 1;
    state.score = Math.max(0, state.score - 30);
    const d = left[0];
    const quad = `${d.y < H / 2 ? "top" : "bottom"}-${d.x < W / 2 ? "left" : "right"}`;
    banner(`Hint: one difference hides in the ${quad} quarter. Press H again to pinpoint it. −30`);
  } else if (state.hintStage === 1) {
    state.hintStage = 2;
    state.hints += 1;
    state.score = Math.max(0, state.score - 70);
    banner("Hint: the pulsing ring is the spot — click inside it. −70");
  } else {
    banner("The pulsing ring already marks it — click inside the ring.");
    return;
  }
  playHint();
  refreshHud();
}

// ---- overlays drawn identically on both panels ----

function drawMarker(ctx, diff, index, colour = "#ffc94d") {
  ctx.beginPath();
  ctx.arc(diff.x, diff.y, 27, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(20,10,30,0.85)";
  ctx.lineWidth = 7;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(diff.x, diff.y, 27, 0, Math.PI * 2);
  ctx.strokeStyle = colour;
  ctx.lineWidth = 3.6;
  ctx.setLineDash([9, 5]);
  ctx.stroke();
  ctx.setLineDash([]);
  // Numbered badge: shape + number, never colour alone.
  const bx = diff.x + 21;
  const by = diff.y - 21;
  ctx.beginPath();
  ctx.arc(bx, by, 12, 0, Math.PI * 2);
  ctx.fillStyle = colour;
  ctx.fill();
  ctx.strokeStyle = "#241a33";
  ctx.lineWidth = 2.4;
  ctx.stroke();
  ctx.fillStyle = "#241a33";
  ctx.font = "bold 14px Georgia, serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(String(index + 1), bx, by + 1);
}

function drawOverlays(ctx, panel, now) {
  const diffs = activeDiffs();
  diffs.forEach((d, i) => {
    if (state.found.has(d.id)) drawMarker(ctx, d, i);
    else if (state.over && !state.won) drawMarker(ctx, d, i, "#b8b0c8");
  });

  if (state.hintStage >= 1 && state.hintTarget) {
    const d = diffs.find((x) => x.id === state.hintTarget);
    if (d && !state.found.has(d.id)) {
      if (state.hintStage === 1) {
        ctx.fillStyle = "rgba(124,199,255,0.16)";
        ctx.fillRect(d.x < W / 2 ? 0 : W / 2, d.y < H / 2 ? 0 : H / 2, W / 2, H / 2);
        ctx.strokeStyle = "rgba(124,199,255,0.8)";
        ctx.lineWidth = 3;
        ctx.strokeRect(d.x < W / 2 ? 2 : W / 2, d.y < H / 2 ? 2 : H / 2, W / 2 - 4, H / 2 - 4);
      } else {
        const pulse = 30 + Math.sin(now / 160) * 6;
        ctx.beginPath();
        ctx.arc(d.x, d.y, pulse, 0, Math.PI * 2);
        ctx.strokeStyle = "#7cc7ff";
        ctx.lineWidth = 4;
        ctx.stroke();
      }
    }
  }

  state.missMarks = state.missMarks.filter((m) => m.until > now);
  for (const m of state.missMarks) {
    ctx.strokeStyle = "#ff6b81";
    ctx.lineWidth = 4.4;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(m.x - 11, m.y - 11);
    ctx.lineTo(m.x + 11, m.y + 11);
    ctx.moveTo(m.x + 11, m.y - 11);
    ctx.lineTo(m.x - 11, m.y + 11);
    ctx.stroke();
  }

  for (const p of state.particles) {
    ctx.beginPath();
    ctx.arc(p.x, p.y, 3.4 * p.life + 1, 0, Math.PI * 2);
    ctx.fillStyle = p.colour;
    ctx.globalAlpha = Math.max(0, p.life);
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  if (state.ring.visible && state.ring.panel === panel) {
    ctx.beginPath();
    ctx.arc(state.ring.x, state.ring.y, 24, 0, Math.PI * 2);
    ctx.strokeStyle = "#5ee0b8";
    ctx.lineWidth = 3.4;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(state.ring.x, state.ring.y, 3, 0, Math.PI * 2);
    ctx.fillStyle = "#5ee0b8";
    ctx.fill();
  }
}

function stepParticles() {
  for (const p of state.particles) {
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.045;
    p.life -= 0.022;
  }
  state.particles = state.particles.filter((p) => p.life > 0);
}

function paintPanel(canvas, changed, t, panel, now) {
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, W, H);
  scene().paint(ctx, changed, t);
  drawOverlays(ctx, panel, now);
}

function frame(now) {
  const t = state.fixedClock ?? now / 1000;
  const changed = new Set(activeDiffs().map((d) => d.id));
  paintPanel(leftCanvas, new Set(), t, 0, now);
  paintPanel(rightCanvas, changed, t, 1, now);
  stepParticles();
  if (!state.over && difficulty().timeLimit && elapsedSec() >= difficulty().timeLimit) {
    finishTimeUp();
  }
  if (!shotMode) refreshHud();
  requestAnimationFrame(frame);
}

// ---- pointer input and the magnifier ----

function panelPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) / rect.width * W,
    y: (event.clientY - rect.top) / rect.height * H,
    rect,
  };
}

function showLens(canvas, event) {
  if (!state.lensOn && !shotMode) { lensCanvas.style.display = "none"; return; }
  const { x, y, rect } = panelPoint(canvas, event);
  const stageRect = stage.getBoundingClientRect();
  const size = 190;
  lensCanvas.style.display = "block";
  lensCanvas.style.left = `${event.clientX - stageRect.left - size / 2}px`;
  lensCanvas.style.top = `${event.clientY - stageRect.top - size / 2}px`;
  const ctx = lensCanvas.getContext("2d");
  const zoom = 2.1;
  const srcW = (size / zoom) * (W / rect.width);
  const srcH = (size / zoom) * (H / rect.height);
  ctx.clearRect(0, 0, size, size);
  ctx.save();
  ctx.beginPath();
  ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
  ctx.clip();
  ctx.drawImage(canvas, x - srcW / 2, y - srcH / 2, srcW, srcH, 0, 0, size, size);
  ctx.restore();
  ctx.beginPath();
  ctx.arc(size / 2, size / 2, 4, 0, Math.PI * 2);
  ctx.strokeStyle = "#ffc94d";
  ctx.lineWidth = 2;
  ctx.stroke();
}

for (const [canvas, panel] of [[leftCanvas, 0], [rightCanvas, 1]]) {
  canvas.addEventListener("click", (event) => {
    const { x, y } = panelPoint(canvas, event);
    state.ring = { panel, x, y, visible: true };
    guess(x, y);
  });
  canvas.addEventListener("mousemove", (event) => showLens(canvas, event));
  canvas.addEventListener("mouseleave", () => { lensCanvas.style.display = "none"; });
}

// ---- keyboard play ----

window.addEventListener("keydown", (event) => {
  const step = event.shiftKey ? 42 : 16;
  const key = event.key.toLowerCase();
  if (key.startsWith("arrow") || ["w", "a", "s", "d"].includes(key) && event.altKey) {
    event.preventDefault();
  }
  state.ring.visible = true;
  if (key === "arrowleft") state.ring.x = Math.max(8, state.ring.x - step);
  else if (key === "arrowright") state.ring.x = Math.min(W - 8, state.ring.x + step);
  else if (key === "arrowup") state.ring.y = Math.max(8, state.ring.y - step);
  else if (key === "arrowdown") state.ring.y = Math.min(H - 8, state.ring.y + step);
  else if (key === "tab") {
    event.preventDefault();
    state.ring.panel = state.ring.panel ? 0 : 1;
    banner(state.ring.panel ? "Keyboard ring on the twin picture." : "Keyboard ring on the original picture.");
  } else if (key === "enter" || key === " ") {
    event.preventDefault();
    guess(state.ring.x, state.ring.y);
  } else if (key === "h") useHint();
  else if (key === "r") {
    startScene(state.scene, true);
    banner(`${scene().name} restarted — ${activeDiffs().length} differences, fresh clock.`);
  }
  else if (key === "m") toggleLens();
  else if (key === "n") startScene(state.scene + 1, true);
  else if (key === "d") cycleDifficulty();
  else if (["1", "2", "3", "4"].includes(key)) startScene(Number(key) - 1);
});

function toggleLens() {
  state.lensOn = !state.lensOn;
  if (!state.lensOn) lensCanvas.style.display = "none";
  banner(state.lensOn
    ? "Magnifier on — hover either picture to zoom in. Click still guesses."
    : "Magnifier off.");
  refreshHud();
}

function cycleDifficulty() {
  state.difficulty = (state.difficulty + 1) % DIFFICULTIES.length;
  startScene(state.scene);
  banner(`${difficulty().name} difficulty — ${difficulty().count} differences` +
    `${difficulty().timeLimit ? `, ${fmtTime(difficulty().timeLimit)} on the clock` : ""}.`);
}

$("hintBtn").addEventListener("click", useHint);
$("lensBtn").addEventListener("click", toggleLens);
$("diffBtn").addEventListener("click", cycleDifficulty);
$("nextBtn").addEventListener("click", () => startScene(state.scene + 1, true));

// ---- screenshot presets: real mid-game states for the dossier ----
// ?shot=cover|glass|station|win loads a genuine hunt in progress
// (found markers, counter and banner all come from the live state).

function applyShotPreset() {
  if (!shotMode) return;
  const presets = {
    cover: { scene: 0, found: [0, 1, 2, 5], score: 460, streak: 3, misses: 1, secs: 74 },
    glass: { scene: 1, found: [0, 1, 5], score: 330, streak: 2, misses: 0, secs: 58 },
    station: { scene: 2, found: [0, 2, 4], score: 350, streak: 3, misses: 1, secs: 66, lens: true },
    win: { scene: 3, found: [0, 1, 2, 3, 4, 5, 6, 7], score: 1180, streak: 8, misses: 1, secs: 96 },
  };
  const preset = presets[shotMode] || presets.cover;
  startScene(preset.scene);
  for (const i of preset.found) state.found.add(scene().diffs[i].id);
  state.score = preset.score;
  state.streak = preset.streak;
  state.misses = preset.misses;
  state.startedAt = performance.now() - preset.secs * 1000;
  if (shotMode === "win") {
    state.over = true;
    state.won = true;
    state.finishedAt = state.startedAt + preset.secs * 1000;
    banner(`Scene complete in ${fmtTime(preset.secs)}! ★★★ · time bonus +108 — press N for the next scene.`, "win");
  } else {
    const left = remaining().length;
    banner(`${state.found.size} found, ${left} still to find — click either picture where they differ.`);
  }
  if (preset.lens) {
    state.lensOn = true;
    // Park the magnifier over the robot once a frame has painted.
    setTimeout(() => {
      const rect = rightCanvas.getBoundingClientRect();
      showLens(rightCanvas, {
        clientX: rect.left + rect.width * (300 / W),
        clientY: rect.top + rect.height * (262 / H),
      });
    }, 350);
  }
  refreshHud();
}

startScene(0);
applyShotPreset();
requestAnimationFrame(frame);
