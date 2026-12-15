// differences.js — the five ways Lantern Two quietly disagrees with Lantern One.
// A difference is fair when a careful eye can find it and cruel only in
// that it hides among friends of the same colour and shape.

import { mulberry32, PALETTES } from './scenes.js';

export const MUTATION_KINDS = ['colour', 'missing', 'moved', 'extra', 'resized'];

// Deal `count` differences onto a cast. Returns the right-panel cast plus
// the list of difference anchors (normalised panel coordinates).
export function dealDifferences(cast, count, seed, sceneIndex) {
  const rand = mulberry32(seed * 31 + sceneIndex * 7717 + 101);
  const palette = PALETTES[sceneIndex % PALETTES.length];
  const right = cast.map((p) => ({ ...p }));
  const order = cast.map((p) => p.id).sort(() => rand() - 0.5);
  const diffs = [];
  const kinds = [...MUTATION_KINDS].sort(() => rand() - 0.5);

  for (let i = 0; i < count && i < order.length; i++) {
    const prop = right.find((p) => p.id === order[i]);
    const kind = kinds[i % kinds.length];
    const anchor = { id: i, kind, x: prop.x, y: prop.y, found: false, propId: prop.id };
    if (kind === 'colour') {
      const others = palette.filter((c) => c !== prop.color);
      prop.color = others[Math.floor(rand() * others.length)];
    } else if (kind === 'missing') {
      prop.gone = true;
    } else if (kind === 'moved') {
      prop.x = Math.min(0.95, Math.max(0.05, prop.x + (rand() < 0.5 ? -1 : 1) * (0.055 + rand() * 0.04)));
      prop.y = Math.min(0.93, Math.max(0.08, prop.y + (rand() - 0.5) * 0.05));
      anchor.x = (anchor.x + prop.x) / 2;
      anchor.y = (anchor.y + prop.y) / 2;
      anchor.wide = true;
    } else if (kind === 'extra') {
      const twin = { ...prop, id: 1000 + i, x: Math.min(0.95, prop.x + 0.085), y: prop.y + 0.01, s: prop.s * 0.92 };
      right.push(twin);
      anchor.x = twin.x; anchor.y = twin.y;
    } else if (kind === 'resized') {
      prop.s = prop.s * (rand() < 0.5 ? 0.58 : 1.55);
    }
    diffs.push(anchor);
  }
  return { right, diffs };
}

// A click lands when it falls inside the anchor's forgiving halo.
// Moved props get a wider halo because either home counts as the find.
export function hitTest(diffs, nx, ny) {
  let best = null, bestDist = 1e9;
  for (const d of diffs) {
    if (d.found) continue;
    const radius = d.wide ? 0.105 : 0.072;
    const dist = Math.hypot(d.x - nx, (d.y - ny) * 1.25);
    if (dist < radius && dist < bestDist) { best = d; bestDist = dist; }
  }
  return best;
}

export function compassWord(d) {
  const ns = d.y < 0.34 ? 'north' : d.y > 0.66 ? 'south' : 'middle';
  const ew = d.x < 0.34 ? 'west' : d.x > 0.66 ? 'east' : 'centre';
  if (ns === 'middle' && ew === 'centre') return 'the very centre';
  if (ns === 'middle') return `the ${ew} edge`;
  if (ew === 'centre') return `the ${ns} middle`;
  return `the ${ns}-${ew}`;
}
