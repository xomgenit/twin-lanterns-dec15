// audio.js — tiny WebAudio chimes, no files. A find should ring like a
// struck lantern; a mistake thuds like a dropped one.

let ctx = null;
function ensure() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; } }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, at, dur, type = 'sine', gain = 0.16) {
  const ac = ensure(); if (!ac) return;
  const osc = ac.createOscillator(), g = ac.createGain();
  osc.type = type; osc.frequency.value = freq;
  const t = ac.currentTime + at;
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t); osc.stop(t + dur + 0.02);
}
export const sfx = {
  find(combo = 1) { const base = 660 + Math.min(combo, 8) * 55; tone(base, 0, 0.22); tone(base * 1.5, 0.07, 0.3); },
  miss() { tone(160, 0, 0.2, 'triangle', 0.2); tone(118, 0.05, 0.24, 'triangle', 0.16); },
  hint() { tone(880, 0, 0.16); tone(1174, 0.1, 0.22); },
  win() { [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.12, 0.4)); },
  lose() { [392, 330, 262].forEach((f, i) => tone(f, i * 0.16, 0.4, 'triangle')); },
  click() { tone(520, 0, 0.07, 'triangle', 0.08); },
};
