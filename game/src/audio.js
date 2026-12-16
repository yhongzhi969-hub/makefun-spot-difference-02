// Tiny synthesized sound effects with WebAudio — no audio files,
// nothing fetched. The context is created lazily on the first user
// gesture so the page stays silent until the player asks for sound.

let ctx = null;

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, start, dur, type = "sine", gain = 0.16) {
  const ac = ensureContext();
  if (!ac) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  const t0 = ac.currentTime + start;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  amp.gain.setValueAtTime(0, t0);
  amp.gain.linearRampToValueAtTime(gain, t0 + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

// A found difference: a bright two-note chime that climbs with the
// current streak, so a hot run literally sounds higher.
export function playFound(streak) {
  const base = 660 * Math.pow(2, Math.min(streak, 8) / 12);
  tone(base, 0, 0.22, "sine", 0.18);
  tone(base * 1.5, 0.09, 0.3, "sine", 0.16);
}

// A miss: one soft low thud, never a buzzer.
export function playMiss() {
  tone(160, 0, 0.18, "triangle", 0.14);
  tone(120, 0.05, 0.22, "triangle", 0.1);
}

// A hint: a gentle harp-like arpeggio.
export function playHint() {
  tone(880, 0, 0.2, "sine", 0.1);
  tone(1174, 0.08, 0.24, "sine", 0.1);
  tone(1568, 0.16, 0.3, "sine", 0.08);
}

// Scene complete: a short major fanfare.
export function playWin() {
  const notes = [523, 659, 784, 1046, 784, 1046];
  notes.forEach((f, i) => tone(f, i * 0.13, 0.34, "triangle", 0.16));
}

// Time up on Expert: two descending notes.
export function playTimeUp() {
  tone(392, 0, 0.3, "triangle", 0.14);
  tone(294, 0.22, 0.45, "triangle", 0.14);
}
