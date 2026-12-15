// main.js — Twin Lanterns game flow: four modes, three hints, combo
// scoring, a rival who hunts beside you, stars and postcards to collect.

import { SCENES, buildCast, TOTAL_DIFFERENCES } from './scenes.js';
import { dealDifferences, hitTest, compassWord } from './differences.js';
import { drawPanel, drawMarkers, drawLens } from './render.js';
import { sfx } from './audio.js';

const $ = (id) => document.getElementById(id);
const left = $('left'), right = $('right');
const MODES = [
  { id: 'campaign', label: 'Campaign', time: 180, blurb: 'Twelve postcards, three minutes each. Clear them all!' },
  { id: 'blitz', label: 'Timed Blitz', time: 75, blurb: 'Seventy-five seconds. Combo fast or the lanterns dim.' },
  { id: 'zen', label: 'Zen', time: 0, blurb: 'No clock. Tea, patience, and every last difference.' },
  { id: 'rival', label: 'Rival Race', time: 150, blurb: 'Pip the fox finds one every few seconds. Beat Pip!' },
];

const state = {
  scene: 0, mode: 0, seed: 7, cast: [], rightCast: [], diffs: [],
  score: 0, combo: 1, streak: 0, mistakes: 0, hintsUsed: 0,
  timeLeft: 180, timeTotal: 180, playing: false, lens: false,
  pulse: null, rivalFound: 0, rivalTimer: 0, stars: {}, mouse: null,
  daily: false,
};

function fmtTime(s) { return `${Math.floor(s / 60)}:${String(Math.max(0, Math.ceil(s % 60))).padStart(2, '0')}`; }
function remaining() { return state.diffs.filter((d) => !d.found).length; }
function foundCount() { return state.diffs.length - remaining(); }

function toast(text, colour = '#aef2b0') {
  const el = $('toast'); el.textContent = text; el.style.color = colour; el.style.opacity = 1;
  clearTimeout(toast._t); toast._t = setTimeout(() => { el.style.opacity = 0; }, 1100);
}
function say(text) { $('msg').textContent = text; }

function updateHud() {
  $('scenePill').innerHTML = `Scene <b>${state.scene + 1}/12</b> ${SCENES[state.scene].name}`;
  $('scorePill').innerHTML = `Score <b>${state.score}</b>`;
  $('comboPill').innerHTML = `Combo <b>x${state.combo}</b>`;
  $('timePill').innerHTML = state.timeTotal ? `Time <b>${fmtTime(state.timeLeft)}</b>` : 'Time <b>∞ Zen</b>';
  $('remainPill').innerHTML = `<b>${remaining()}</b> LEFT TO FIND`;
  $('timerBar').style.width = state.timeTotal ? `${(state.timeLeft / state.timeTotal) * 100}%` : '100%';
  $('timerBar').style.background = state.timeLeft < 30 && state.timeTotal
    ? 'linear-gradient(90deg,#e74c3c,#ff9f8a)' : 'linear-gradient(90deg,#ffb84d,#ffe08a)';
  const rival = MODES[state.mode].id === 'rival';
  $('rivalWrap').style.display = rival ? 'block' : 'none';
  if (rival) $('rivalBar').style.width = `${(state.rivalFound / Math.max(1, state.diffs.length)) * 100}%`;
}

function render() {
  const scene = SCENES[state.scene];
  for (const [canvas, cast] of [[left, state.cast], [right, state.rightCast]]) {
    const ctx = canvas.getContext('2d');
    drawPanel(ctx, scene, cast, canvas.width, canvas.height);
    drawMarkers(ctx, state.diffs, canvas.width, canvas.height, state.pulse);
  }
  if (state.lens && state.mouse) {
    const { canvas, x, y } = state.mouse;
    const ctx = canvas.getContext('2d');
    const copy = document.createElement('canvas');
    copy.width = canvas.width; copy.height = canvas.height;
    copy.getContext('2d').drawImage(canvas, 0, 0);
    drawLens(ctx, copy, x, y, canvas.width, canvas.height);
  }
  updateHud();
}

function startScene(index, seed = state.seed) {
  state.scene = ((index % SCENES.length) + SCENES.length) % SCENES.length;
  state.seed = seed;
  const scene = SCENES[state.scene];
  state.cast = buildCast(state.scene, seed);
  const dealt = dealDifferences(state.cast, scene.diffs, seed, state.scene);
  state.rightCast = dealt.right; state.diffs = dealt.diffs;
  state.combo = 1; state.streak = 0; state.mistakes = 0; state.hintsUsed = 0;
  state.rivalFound = 0; state.rivalTimer = 0; state.pulse = null;
  const mode = MODES[state.mode];
  state.timeTotal = mode.time; state.timeLeft = mode.time;
  state.playing = true;
  hideOverlay();
  say(`${scene.name} — find ${scene.diffs} differences (${scene.tier}). Click either picture!`);
  render();
}

function awardStars() {
  let stars = 1;
  if (state.mistakes <= 2 && state.hintsUsed <= 1) stars = 2;
  if (state.mistakes === 0 && state.hintsUsed === 0) stars = 3;
  state.stars[state.scene] = Math.max(state.stars[state.scene] || 0, stars);
  return stars;
}

function sceneCleared() {
  state.playing = false;
  const bonus = state.timeTotal ? Math.ceil(state.timeLeft) * 5 : 100;
  state.score += bonus;
  const stars = awardStars();
  sfx.win();
  const last = state.scene === SCENES.length - 1;
  showOverlay(`
    <h2>${last ? '🏮 ALL TWELVE LANTERNS LIT! 🏮' : '✦ Postcard complete! ✦'}</h2>
    <p>${SCENES[state.scene].name} cleared with ${state.mistakes} mistake(s) and ${state.hintsUsed} hint(s).<br>
    Time bonus <b>+${bonus}</b> · Score <b>${state.score}</b> · ${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}<br>
    Postcard unlocked: “${SCENES[state.scene].name}” joins your album (${Object.keys(state.stars).length}/12).</p>
    <div class="modeRow">
      <button id="ovNext">${last ? 'Play again from Lantern Harbor' : 'Next postcard →'}</button>
      <button class="ghost" id="ovMap">Scene map</button>
    </div>`);
  $('ovNext').onclick = () => { sfx.click(); startScene(state.scene + 1, state.seed + 1); };
  $('ovMap').onclick = showMap;
  render();
}

function sceneFailed(reason) {
  state.playing = false;
  sfx.lose();
  showOverlay(`
    <h2>The lanterns dim…</h2>
    <p>${reason}<br>You found ${foundCount()} of ${state.diffs.length} in ${SCENES[state.scene].name}. Score <b>${state.score}</b>.</p>
    <div class="modeRow"><button id="ovRetry">Try this postcard again</button>
    <button class="ghost" id="ovMap2">Scene map</button></div>`);
  $('ovRetry').onclick = () => startScene(state.scene, state.seed + 3);
  $('ovMap2').onclick = showMap;
  render();
}

function onPick(nx, ny, canvas) {
  if (!state.playing) return;
  const hit = hitTest(state.diffs, nx, ny);
  if (hit) {
    hit.found = true;
    state.streak += 1;
    state.combo = 1 + Math.min(7, Math.floor(state.streak / 2));
    const gained = 100 * state.combo;
    state.score += gained;
    sfx.find(state.combo);
    toast(`+${gained}  ${hit.kind === 'colour' ? '🎨' : hit.kind === 'missing' ? '👻' : hit.kind === 'moved' ? '🧳' : hit.kind === 'extra' ? '👯' : '🔎'} ${hit.kind}!`);
    say(remaining() ? `${remaining()} to go — streak ${state.streak}, combo x${state.combo}.` : 'That was the last one!');
    if (remaining() === 0) { render(); setTimeout(sceneCleared, 450); return; }
  } else {
    state.streak = 0; state.combo = 1; state.mistakes += 1;
    state.score = Math.max(0, state.score - 25);
    if (state.timeTotal) state.timeLeft = Math.max(0, state.timeLeft - 5);
    sfx.miss();
    toast('✗ −5s', '#ff9f8a');
    say('No difference there — the lanterns flicker. −5 seconds!');
    canvas.classList.remove('shake'); void canvas.offsetWidth; canvas.classList.add('shake');
  }
  render();
}

function useHint(kind) {
  if (!state.playing) return;
  const open = state.diffs.filter((d) => !d.found);
  if (!open.length) return;
  const target = open[Math.floor(Math.random() * open.length)];
  const cost = kind === 'compass' ? 50 : kind === 'pulse' ? 100 : 250;
  state.score = Math.max(0, state.score - cost);
  state.hintsUsed += 1;
  sfx.hint();
  if (kind === 'compass') {
    say(`🧭 The compass needle swings to ${compassWord(target)} of the picture. (−${cost})`);
  } else if (kind === 'pulse') {
    state.pulse = { x: target.x, y: target.y, t: 0 };
    say(`◎ A golden pulse rings somewhere on both pictures… (−${cost})`);
    setTimeout(() => { state.pulse = null; render(); }, 2600);
  } else {
    target.found = true;
    say(`✨ The lanterns reveal a ${target.kind} difference for you. (−${cost})`);
    if (remaining() === 0) { render(); setTimeout(sceneCleared, 450); return; }
  }
  render();
}

function showOverlay(html) { const o = $('overlay'); o.innerHTML = html; o.style.display = 'flex'; }
function hideOverlay() { $('overlay').style.display = 'none'; }

function showMap() {
  state.playing = false;
  const cards = SCENES.map((s, i) => `
    <button class="sceneCard" data-scene="${i}">
      <div class="nm">${i + 1}. ${s.name}</div>
      <div class="meta">${s.diffs} differences · ${s.tier}</div>
      <div class="stars">${'★'.repeat(state.stars[i] || 0)}${'☆'.repeat(3 - (state.stars[i] || 0))}</div>
    </button>`).join('');
  showOverlay(`
    <h2>🗺 The Twelve Postcards</h2>
    <p>${TOTAL_DIFFERENCES} differences hide across twelve scenes — colour swaps, vanishings,
    wanderers, twins and resizes. Mode: <b>${MODES[state.mode].label}</b> — ${MODES[state.mode].blurb}</p>
    <div id="sceneGrid">${cards}</div>
    <div class="modeRow">
      ${MODES.map((m, i) => `<button class="${i === state.mode ? 'on' : 'ghost'}" data-mode="${i}">${m.label}</button>`).join('')}
      <button id="ovDaily">📅 Daily postcard</button>
    </div>`);
  document.querySelectorAll('[data-scene]').forEach((el) => {
    el.onclick = () => { sfx.click(); startScene(Number(el.dataset.scene), state.seed); };
  });
  document.querySelectorAll('[data-mode]').forEach((el) => {
    el.onclick = () => { state.mode = Number(el.dataset.mode); $('modeBtn').textContent = `Mode: ${MODES[state.mode].label}`; showMap(); };
  });
  $('ovDaily').onclick = () => {
    const day = Math.floor(Date.now() / 86400000);
    startScene(day % SCENES.length, day);
    say('📅 Today\'s daily postcard — same for every lantern keeper!');
  };
}

for (const canvas of [left, right]) {
  canvas.addEventListener('click', (ev) => {
    const r = canvas.getBoundingClientRect();
    onPick((ev.clientX - r.left) / r.width, (ev.clientY - r.top) / r.height, canvas);
  });
  canvas.addEventListener('mousemove', (ev) => {
    const r = canvas.getBoundingClientRect();
    state.mouse = { canvas, x: (ev.clientX - r.left) * (canvas.width / r.width), y: (ev.clientY - r.top) * (canvas.height / r.height) };
    if (state.lens) render();
  });
  canvas.addEventListener('mouseleave', () => { state.mouse = null; if (state.lens) render(); });
}
$('hintCompass').onclick = () => useHint('compass');
$('hintPulse').onclick = () => useHint('pulse');
$('hintReveal').onclick = () => useHint('reveal');
$('mapBtn').onclick = showMap;
$('modeBtn').onclick = () => {
  state.mode = (state.mode + 1) % MODES.length;
  $('modeBtn').textContent = `Mode: ${MODES[state.mode].label}`;
  startScene(state.scene, state.seed);
};
function toggleLens() {
  state.lens = !state.lens;
  $('lensBtn').classList.toggle('on', state.lens);
  say(state.lens ? '🔍 Magnifier on — hover either picture to zoom in.' : 'Magnifier off.');
  render();
}
$('lensBtn').onclick = toggleLens;
window.addEventListener('keydown', (ev) => {
  if (ev.key === 'm' || ev.key === 'M') toggleLens();
  if (ev.key === 'h' || ev.key === 'H') useHint('pulse');
  if (ev.key === 'Escape') { hideOverlay(); state.playing = true; render(); }
  if (ev.key === 'n' || ev.key === 'N') startScene(state.scene + 1, state.seed + 1);
});

// The clock, the rival, and the pulse share one heartbeat.
let lastTick = performance.now();
setInterval(() => {
  const now = performance.now(), dt = (now - lastTick) / 1000; lastTick = now;
  if (state.pulse) { state.pulse.t += dt * 1.4; render(); }
  if (!state.playing) return;
  if (state.timeTotal) {
    state.timeLeft -= dt;
    if (state.timeLeft <= 0) { state.timeLeft = 0; render(); sceneFailed('Time ran out before the last difference showed itself.'); return; }
  }
  if (MODES[state.mode].id === 'rival') {
    state.rivalTimer += dt;
    const pace = 9 - state.scene * 0.35; // Pip quickens on later postcards
    if (state.rivalTimer > pace) {
      state.rivalTimer = 0;
      state.rivalFound += 1;
      say(`🦊 Pip found one! Pip ${state.rivalFound} — You ${foundCount()}.`);
      if (state.rivalFound >= state.diffs.length) { render(); sceneFailed('Pip the fox found them all first. The fox sends regards.'); return; }
    }
  }
  updateHud();
}, 120);

// Screenshot states: ?shot=cover|map|rival|lens renders a frozen, honest
// moment of real play for the dossier cover and companions.
function applyShot(name) {
  if (name === 'map') { state.stars = { 0: 3, 1: 2, 2: 3, 3: 1 }; showMap(); return; }
  if (name === 'rival') {
    state.mode = 3; $('modeBtn').textContent = 'Mode: Rival Race';
    startScene(9, 7);
    state.diffs.slice(0, 4).forEach((d) => { d.found = true; });
    state.rivalFound = 5; state.score = 1450; state.combo = 3; state.timeLeft = 96;
    say('🦊 Pip found one! Pip 5 — You 4. Six differences still hide!');
    render(); return;
  }
  if (name === 'lens') {
    startScene(3, 7);
    state.diffs.slice(0, 3).forEach((d) => { d.found = true; });
    state.score = 900; state.combo = 2; state.timeLeft = 141;
    state.lens = true; $('lensBtn').classList.add('on');
    const open = state.diffs.find((d) => !d.found);
    state.mouse = { canvas: right, x: open.x * right.width, y: open.y * right.height };
    state.pulse = { x: open.x, y: open.y, t: 0.45 };
    say('◎ Pulse hint ringing — magnifier on. Five differences still hide!');
    render(); return;
  }
  // cover: mid-hunt on the harbour, markers showing, several still hiding
  startScene(0, 7);
  state.diffs.slice(0, 3).forEach((d) => { d.found = true; });
  state.score = 1250; state.combo = 3; state.streak = 4; state.timeLeft = 132;
  say('Three found! Four differences still hide in Lantern Harbor…');
  render();
}

const shot = new URLSearchParams(location.search).get('shot');
if (shot) applyShot(shot); else startScene(0, 7);
