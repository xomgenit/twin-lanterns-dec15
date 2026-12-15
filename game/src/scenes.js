// scenes.js — the twelve living postcards of Twin Lanterns.
// Each scene is a palette, a backdrop kind and a cast of drawable props.
// Props are placed by a seeded scatter so every visit is the same postcard,
// while the daily seed re-deals which props carry the differences.

export const PROP_KINDS = [
  'lantern', 'boat', 'tree', 'house', 'cat', 'flower', 'balloon', 'sign',
  'cloud', 'star', 'mushroom', 'teapot', 'bicycle', 'umbrella', 'fish',
  'bird', 'cake', 'book', 'clock', 'kite', 'snowman', 'cactus', 'shell',
  'train', 'telescope', 'cupcake', 'anchor', 'pumpkin', 'owl', 'gift',
];

export const PALETTES = [
  ['#e74c3c', '#f39c12', '#27ae60', '#2980d9', '#8e44ad', '#e84393'],
  ['#ff7675', '#fdcb6e', '#00b894', '#0984e3', '#6c5ce7', '#e17055'],
  ['#d63031', '#e67e22', '#16a085', '#2d5aa8', '#7d3c98', '#c2185b'],
  ['#c0392b', '#d4a017', '#1e8449', '#2471a3', '#884ea0', '#ad1457'],
];

export const SCENES = [
  { name: 'Lantern Harbor',   sky: ['#7ec8e3', '#dff4fb'], ground: '#2e86ab', back: 'sea',
    cast: ['boat', 'lantern', 'anchor', 'fish', 'cloud', 'bird', 'shell', 'sign'], diffs: 7, tier: 'Gentle' },
  { name: 'Sunrise Bakery',   sky: ['#ffd9a0', '#fff3d6'], ground: '#b08968', back: 'street',
    cast: ['cake', 'cupcake', 'teapot', 'sign', 'cat', 'flower', 'bicycle', 'umbrella'], diffs: 7, tier: 'Gentle' },
  { name: 'Pinewood Camp',    sky: ['#a8d8b9', '#eafaf1'], ground: '#4e7a4e', back: 'forest',
    cast: ['tree', 'mushroom', 'owl', 'lantern', 'pumpkin', 'bird', 'sign', 'flower'], diffs: 8, tier: 'Gentle' },
  { name: 'Night Market',     sky: ['#2c2a5e', '#574b90'], ground: '#3d348b', back: 'street',
    cast: ['lantern', 'gift', 'balloon', 'teapot', 'sign', 'cat', 'kite', 'star'], diffs: 8, tier: 'Curious' },
  { name: 'Glass Greenhouse', sky: ['#b8e6c9', '#f2fbf2'], ground: '#5d8a5d', back: 'forest',
    cast: ['flower', 'cactus', 'mushroom', 'bird', 'teapot', 'butterflyless', 'tree', 'sign'], diffs: 9, tier: 'Curious' },
  { name: 'The Little Train', sky: ['#8ec9eb', '#e8f6fd'], ground: '#7a9e6e', back: 'hills',
    cast: ['train', 'tree', 'cloud', 'sign', 'house', 'bird', 'flower', 'balloon'], diffs: 9, tier: 'Curious' },
  { name: 'Old Library',      sky: ['#e8d5b5', '#faf0dc'], ground: '#8d6e63', back: 'street',
    cast: ['book', 'clock', 'owl', 'teapot', 'cat', 'lantern', 'sign', 'gift'], diffs: 9, tier: 'Curious' },
  { name: 'Shell Beach',      sky: ['#7fd4f7', '#e6fbff'], ground: '#f2d492', back: 'sea',
    cast: ['umbrella', 'shell', 'boat', 'fish', 'cloud', 'kite', 'sign', 'cat'], diffs: 10, tier: 'Sharp-eyed' },
  { name: 'Tinker Workshop',  sky: ['#d7ccc8', '#f5efe6'], ground: '#795548', back: 'street',
    cast: ['clock', 'bicycle', 'sign', 'gift', 'teapot', 'book', 'lantern', 'cat'], diffs: 10, tier: 'Sharp-eyed' },
  { name: 'Harvest Festival', sky: ['#ffb26b', '#ffe8c9'], ground: '#a9713f', back: 'hills',
    cast: ['pumpkin', 'balloon', 'kite', 'cake', 'sign', 'tree', 'gift', 'bird'], diffs: 10, tier: 'Sharp-eyed' },
  { name: 'Moon Aquarium',    sky: ['#1d3a6e', '#2e5a8a'], ground: '#173a5e', back: 'sea',
    cast: ['fish', 'shell', 'anchor', 'star', 'boat', 'lantern', 'sign', 'cat'], diffs: 11, tier: 'Lantern-master' },
  { name: 'Snow Village',     sky: ['#cfe8f7', '#ffffff'], ground: '#eef6fb', back: 'hills',
    cast: ['snowman', 'house', 'tree', 'lantern', 'gift', 'owl', 'sign', 'star'], diffs: 11, tier: 'Lantern-master' },
];

export const TOTAL_DIFFERENCES = SCENES.reduce((sum, s) => sum + s.diffs, 0); // 109

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Scatter a scene's cast on a loose 6x4 stage. Two rows sit in the "sky"
// band, the rest stand on the ground, so panels read as little dioramas.
export function buildCast(sceneIndex, seed) {
  const scene = SCENES[sceneIndex];
  const rand = mulberry32(seed * 7919 + sceneIndex * 104729 + 13);
  const palette = PALETTES[sceneIndex % PALETTES.length];
  const props = [];
  const cols = 6, rows = 4;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (rand() < 0.14) continue; // breathing room
      const kind = scene.cast[Math.floor(rand() * scene.cast.length)];
      props.push({
        id: props.length,
        kind: kind === 'butterflyless' ? 'flower' : kind,
        x: 0.07 + (c + 0.18 + rand() * 0.64) * (0.86 / cols),
        y: 0.16 + r * 0.215 + rand() * 0.05,
        s: 0.8 + rand() * 0.55,
        color: palette[Math.floor(rand() * palette.length)],
        flip: rand() < 0.5 ? -1 : 1,
        row: r,
      });
    }
  }
  return props;
}
