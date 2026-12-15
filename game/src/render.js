// render.js — one painter for both lanterns, so the panels can only
// disagree where a difference was dealt. Every prop is drawn from simple
// shapes in a warm storybook style: thick outlines, flat colour, soft shade.

const INK = 'rgba(38,28,48,0.85)';

function shape(ctx, fill, draw) {
  ctx.beginPath(); draw();
  ctx.fillStyle = fill; ctx.fill();
  ctx.lineWidth = 2.4; ctx.strokeStyle = INK; ctx.stroke();
}
function circle(ctx, x, y, r, fill) { shape(ctx, fill, () => ctx.arc(x, y, r, 0, Math.PI * 2)); }
function ellipse(ctx, x, y, rx, ry, fill) { shape(ctx, fill, () => ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2)); }
function rect(ctx, x, y, w, h, fill) { shape(ctx, fill, () => ctx.rect(x, y, w, h)); }
function tri(ctx, x1, y1, x2, y2, x3, y3, fill) {
  shape(ctx, fill, () => { ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3); ctx.closePath(); });
}
function line(ctx, x1, y1, x2, y2, colour, w = 3) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
  ctx.strokeStyle = colour; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.stroke();
}

const PAINTERS = {
  lantern(ctx, c) {
    line(ctx, 0, -34, 0, -22, INK, 2.5);
    ellipse(ctx, 0, 0, 15, 21, c);
    ellipse(ctx, 0, 0, 8, 19, 'rgba(255,240,180,0.85)');
    rect(ctx, -8, -26, 16, 6, '#5d4037'); rect(ctx, -8, 20, 16, 6, '#5d4037');
    line(ctx, 0, 26, 0, 36, '#c0392b', 3);
  },
  boat(ctx, c) {
    tri(ctx, 2, -34, 2, 2, 26, 2, '#ffffff');
    tri(ctx, -3, -26, -3, 2, -22, 2, c);
    line(ctx, 0, -36, 0, 6, '#5d4037', 3.5);
    shape(ctx, '#8d5524', () => { ctx.moveTo(-30, 8); ctx.lineTo(30, 8); ctx.lineTo(20, 24); ctx.lineTo(-20, 24); ctx.closePath(); });
    circle(ctx, 0, -38, 5, c);
  },
  tree(ctx, c) {
    rect(ctx, -4, 8, 8, 22, '#6d4c41');
    circle(ctx, 0, -14, 21, c); circle(ctx, -16, 2, 14, c); circle(ctx, 16, 2, 14, c);
    circle(ctx, -8, -18, 3.4, '#e74c3c'); circle(ctx, 10, -8, 3.4, '#e74c3c'); circle(ctx, 2, 4, 3.4, '#f39c12');
  },
  house(ctx, c) {
    rect(ctx, -20, -4, 40, 32, '#fdf3e0');
    tri(ctx, -26, -4, 26, -4, 0, -30, c);
    rect(ctx, -6, 8, 12, 20, '#6d4c41');
    rect(ctx, -17, 2, 9, 9, '#ffe082'); rect(ctx, 8, 2, 9, 9, '#ffe082');
    rect(ctx, 12, -26, 7, 14, '#a1887f');
  },
  cat(ctx, c) {
    ellipse(ctx, 0, 14, 17, 13, c);
    circle(ctx, 0, -8, 14, c);
    tri(ctx, -13, -16, -4, -20, -11, -30, c); tri(ctx, 13, -16, 4, -20, 11, -30, c);
    circle(ctx, -5, -9, 2.2, INK); circle(ctx, 5, -9, 2.2, INK);
    tri(ctx, -2, -3, 2, -3, 0, 0, '#e84393');
    line(ctx, 16, 20, 30, 2, c, 6);
  },
  flower(ctx, c) {
    line(ctx, 0, 30, 0, -2, '#2e7d32', 4);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      circle(ctx, Math.cos(a) * 11, -14 + Math.sin(a) * 11, 8.5, c);
    }
    circle(ctx, 0, -14, 7, '#ffd94d');
    ellipse(ctx, -9, 16, 9, 4.5, '#43a047');
  },
  balloon(ctx, c) {
    ellipse(ctx, 0, -14, 16, 20, c);
    ellipse(ctx, -6, -22, 5, 8, 'rgba(255,255,255,0.55)');
    tri(ctx, -4, 6, 4, 6, 0, 12, c);
    line(ctx, 0, 12, 4, 34, INK, 2);
  },
  sign(ctx, c) {
    rect(ctx, -3, -2, 6, 34, '#6d4c41');
    shape(ctx, c, () => { ctx.moveTo(-24, -26); ctx.lineTo(14, -26); ctx.lineTo(26, -15); ctx.lineTo(14, -4); ctx.lineTo(-24, -4); ctx.closePath(); });
    circle(ctx, -14, -15, 4, '#ffffff');
    line(ctx, -4, -15, 12, -15, '#ffffff', 4);
  },
  cloud(ctx, c) {
    circle(ctx, -14, 4, 13, '#ffffff'); circle(ctx, 2, -4, 17, '#ffffff'); circle(ctx, 17, 5, 12, '#ffffff');
    rect(ctx, -24, 2, 48, 13, '#ffffff');
    circle(ctx, -4, 0, 2.4, INK); circle(ctx, 8, 0, 2.4, INK);
    ctx.beginPath(); ctx.arc(2, 4, 5, 0.15 * Math.PI, 0.85 * Math.PI); ctx.strokeStyle = c; ctx.lineWidth = 2.5; ctx.stroke();
  },
  star(ctx, c) {
    shape(ctx, c, () => {
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 11 : 25;
        const x = Math.cos(a) * r, y = Math.sin(a) * r;
        i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
      ctx.closePath();
    });
    circle(ctx, -4, -2, 2.2, INK); circle(ctx, 5, -2, 2.2, INK);
  },
  mushroom(ctx, c) {
    rect(ctx, -8, 0, 16, 26, '#fdf3e0');
    shape(ctx, c, () => ctx.arc(0, 2, 24, Math.PI, 0));
    circle(ctx, -11, -12, 4.5, '#ffffff'); circle(ctx, 7, -18, 5.5, '#ffffff'); circle(ctx, 14, -6, 3.5, '#ffffff');
  },
  teapot(ctx, c) {
    ellipse(ctx, 0, 8, 22, 16, c);
    tri(ctx, -20, 2, -34, -10, -18, 12, c);
    ctx.beginPath(); ctx.arc(24, 6, 10, -1.2, 1.2); ctx.strokeStyle = c; ctx.lineWidth = 6; ctx.stroke();
    circle(ctx, 0, -10, 6, c); circle(ctx, 0, -17, 3.5, '#5d4037');
    ellipse(ctx, 0, 24, 24, 4, 'rgba(0,0,0,0.15)');
  },
  bicycle(ctx, c) {
    circle(ctx, -18, 16, 13, 'rgba(255,255,255,0.25)'); circle(ctx, 20, 16, 13, 'rgba(255,255,255,0.25)');
    line(ctx, -18, 16, -2, -6, c, 4); line(ctx, -2, -6, 20, 16, c, 4);
    line(ctx, -2, -6, 2, 16, c, 4); line(ctx, -18, 16, 2, 16, c, 4);
    line(ctx, 14, -14, 20, 16, c, 4); line(ctx, -10, -12, 2, -12, INK, 5);
    circle(ctx, 2, 16, 4, INK);
  },
  umbrella(ctx, c) {
    shape(ctx, c, () => ctx.arc(0, 2, 30, Math.PI, 0));
    shape(ctx, 'rgba(255,255,255,0.45)', () => ctx.arc(0, 2, 19, Math.PI, 0));
    line(ctx, 0, -28, 0, 24, INK, 3.5);
    ctx.beginPath(); ctx.arc(6, 24, 6, Math.PI, 0, true); ctx.strokeStyle = INK; ctx.lineWidth = 3.5; ctx.stroke();
  },
  fish(ctx, c) {
    ellipse(ctx, -2, 0, 24, 13, c);
    tri(ctx, 18, 0, 34, -14, 34, 14, c);
    circle(ctx, -14, -3, 3.2, '#ffffff'); circle(ctx, -14, -3, 1.7, INK);
    tri(ctx, -2, -10, 8, -20, 10, -8, 'rgba(255,255,255,0.5)');
    line(ctx, -6, -9, -6, 9, 'rgba(255,255,255,0.6)', 3);
  },
  bird(ctx, c) {
    ellipse(ctx, 0, 6, 17, 13, c);
    circle(ctx, 13, -6, 10, c);
    tri(ctx, 21, -8, 33, -4, 21, 0, '#f39c12');
    circle(ctx, 15, -8, 2.2, INK);
    ellipse(ctx, -4, 4, 10, 6, 'rgba(255,255,255,0.5)');
    tri(ctx, -15, 4, -30, -4, -28, 12, c);
    line(ctx, -3, 19, -3, 28, INK, 2.5); line(ctx, 5, 19, 5, 28, INK, 2.5);
  },
  cake(ctx, c) {
    rect(ctx, -24, 2, 48, 22, c); rect(ctx, -18, -16, 36, 18, '#fdf3e0');
    for (let i = -2; i <= 2; i++) circle(ctx, i * 10, -18, 4.5, '#e84393');
    circle(ctx, 0, -28, 5, '#e74c3c');
    line(ctx, 0, -33, 4, -39, '#2e7d32', 2.5);
    ellipse(ctx, 0, 27, 30, 5, '#b0bec5');
  },
  book(ctx, c) {
    rect(ctx, -20, -26, 40, 52, c);
    rect(ctx, -14, -20, 28, 40, '#fdf8ec');
    line(ctx, -8, -12, 8, -12, '#90a4ae', 3); line(ctx, -8, -4, 8, -4, '#90a4ae', 3);
    line(ctx, -8, 4, 4, 4, '#90a4ae', 3);
    tri(ctx, 8, -26, 16, -26, 12, -12, '#e74c3c');
  },
  clock(ctx, c) {
    circle(ctx, 0, 0, 26, '#fdf8ec');
    ctx.beginPath(); ctx.arc(0, 0, 26, 0, Math.PI * 2); ctx.strokeStyle = c; ctx.lineWidth = 7; ctx.stroke();
    line(ctx, 0, 0, 0, -16, INK, 4); line(ctx, 0, 0, 11, 6, INK, 4);
    circle(ctx, 0, 0, 3.5, c);
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; circle(ctx, Math.cos(a) * 19, Math.sin(a) * 19, 2.4, INK); }
  },
  kite(ctx, c) {
    tri(ctx, 0, -30, 20, -6, 0, 22, c);
    tri(ctx, 0, -30, -20, -6, 0, 22, 'rgba(255,255,255,0.55)');
    line(ctx, 0, 22, -6, 38, INK, 2);
    tri(ctx, -6, 32, 4, 36, -8, 40, '#e84393');
  },
  snowman(ctx, c) {
    circle(ctx, 0, 16, 19, '#ffffff'); circle(ctx, 0, -12, 13, '#ffffff');
    rect(ctx, -11, -30, 22, 5, INK); rect(ctx, -8, -42, 16, 13, INK);
    tri(ctx, 0, -12, 14, -9, 0, -7, '#e67e22');
    circle(ctx, -4, -16, 1.9, INK); circle(ctx, 4, -16, 1.9, INK);
    rect(ctx, -12, -2, 24, 7, c);
    circle(ctx, 0, 12, 2.6, INK); circle(ctx, 0, 20, 2.6, INK);
  },
  cactus(ctx, c) {
    rect(ctx, -8, -30, 16, 58, '#2e9e5b');
    rect(ctx, -24, -12, 10, 22, '#2e9e5b'); rect(ctx, -24, 2, 18, 9, '#2e9e5b');
    rect(ctx, 14, -20, 10, 22, '#2e9e5b'); rect(ctx, 6, -6, 18, 9, '#2e9e5b');
    circle(ctx, 0, -34, 7, c);
    line(ctx, 0, -22, 0, 20, 'rgba(255,255,255,0.45)', 2.5);
  },
  shell(ctx, c) {
    shape(ctx, c, () => ctx.arc(0, 12, 24, Math.PI, 0));
    for (let i = -2; i <= 2; i++) line(ctx, 0, 12, i * 10, -8 - (2 - Math.abs(i)) * 3, 'rgba(255,255,255,0.65)', 3);
    ellipse(ctx, 0, 14, 25, 6, 'rgba(0,0,0,0.12)');
    circle(ctx, 0, 6, 5, '#ffffff');
  },
  train(ctx, c) {
    rect(ctx, -32, -12, 52, 30, c);
    rect(ctx, 12, -26, 20, 44, c);
    rect(ctx, 16, -21, 12, 12, '#ffe082');
    rect(ctx, -28, -24, 10, 13, '#546e7a');
    circle(ctx, -20, 22, 8, INK); circle(ctx, 2, 22, 8, INK); circle(ctx, 22, 22, 8, INK);
    circle(ctx, -23, -32, 6, 'rgba(255,255,255,0.85)'); circle(ctx, -32, -40, 8, 'rgba(255,255,255,0.7)');
    rect(ctx, -36, 28, 72, 4, '#6d4c41');
  },
  telescope(ctx, c) {
    line(ctx, -4, 2, -18, 32, INK, 4); line(ctx, 2, 2, 4, 32, INK, 4); line(ctx, 6, 0, 22, 30, INK, 4);
    ctx.save(); ctx.rotate(-0.6);
    rect(ctx, -8, -14, 46, 15, c); rect(ctx, 34, -16, 10, 19, '#ffd94d');
    ctx.restore();
    circle(ctx, -24, -26, 4, '#ffd94d');
  },
  cupcake(ctx, c) {
    shape(ctx, '#d4a017', () => { ctx.moveTo(-18, 2); ctx.lineTo(18, 2); ctx.lineTo(13, 28); ctx.lineTo(-13, 28); ctx.closePath(); });
    circle(ctx, -12, -4, 11, c); circle(ctx, 12, -4, 11, c); circle(ctx, 0, -14, 13, c);
    circle(ctx, 0, -28, 6, '#e74c3c');
    circle(ctx, -8, -12, 2, '#ffffff'); circle(ctx, 8, -8, 2, '#ffffff');
  },
  anchor(ctx, c) {
    circle(ctx, 0, -26, 7, 'rgba(255,255,255,0.2)');
    line(ctx, 0, -19, 0, 24, c, 7);
    line(ctx, -16, -8, 16, -8, c, 6);
    ctx.beginPath(); ctx.arc(0, 4, 22, 0.25 * Math.PI, 0.75 * Math.PI);
    ctx.strokeStyle = c; ctx.lineWidth = 7; ctx.stroke();
    tri(ctx, -24, 14, -12, 12, -20, 26, c); tri(ctx, 24, 14, 12, 12, 20, 26, c);
  },
  pumpkin(ctx, c) {
    ellipse(ctx, 0, 4, 26, 21, c);
    ellipse(ctx, 0, 4, 14, 21, 'rgba(255,255,255,0.18)');
    rect(ctx, -3, -24, 7, 10, '#2e7d32');
    tri(ctx, -13, -4, -5, -4, -9, 3, INK); tri(ctx, 5, -4, 13, -4, 9, 3, INK);
    shape(ctx, INK, () => { ctx.moveTo(-13, 10); ctx.lineTo(13, 10); ctx.lineTo(7, 17); ctx.lineTo(0, 12); ctx.lineTo(-7, 17); ctx.closePath(); });
  },
  owl(ctx, c) {
    ellipse(ctx, 0, 2, 19, 25, c);
    ellipse(ctx, 0, 12, 12, 15, '#fdf3e0');
    circle(ctx, -8, -10, 7.5, '#ffffff'); circle(ctx, 8, -10, 7.5, '#ffffff');
    circle(ctx, -8, -10, 3.4, INK); circle(ctx, 8, -10, 3.4, INK);
    tri(ctx, -4, -2, 4, -2, 0, 4, '#f39c12');
    tri(ctx, -17, -20, -8, -22, -15, -30, c); tri(ctx, 17, -20, 8, -22, 15, -30, c);
  },
  gift(ctx, c) {
    rect(ctx, -21, -8, 42, 34, c);
    rect(ctx, -24, -18, 48, 12, c);
    rect(ctx, -4, -18, 8, 44, '#ffd94d');
    ellipse(ctx, -10, -26, 9, 6, '#ffd94d'); ellipse(ctx, 10, -26, 9, 6, '#ffd94d');
  },
};

export function drawBackdrop(ctx, scene, w, h) {
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, scene.sky[0]); grad.addColorStop(0.62, scene.sky[1]);
  grad.addColorStop(0.63, scene.ground); grad.addColorStop(1, scene.ground);
  ctx.fillStyle = grad; ctx.fillRect(0, 0, w, h);
  // Distant silhouettes, identical on both panels by construction.
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  for (let i = 0; i < 5; i++) {
    const x = (i * 137 + 60) % w, y = 42 + (i % 3) * 26;
    ctx.beginPath(); ctx.ellipse(x, y, 42, 15, 0, 0, Math.PI * 2); ctx.fill();
  }
  if (scene.back === 'hills' || scene.back === 'forest') {
    ctx.fillStyle = 'rgba(46,90,60,0.35)';
    for (let i = 0; i < 6; i++) {
      const x = i * (w / 5) - 30;
      ctx.beginPath(); ctx.ellipse(x, h * 0.66, 95, 52, 0, Math.PI, 0); ctx.fill();
    }
  }
  if (scene.back === 'sea') {
    ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 3;
    for (let r = 0; r < 3; r++) for (let i = 0; i < 7; i++) {
      const x = 30 + i * 84 + (r % 2) * 34, y = h * (0.7 + r * 0.09);
      ctx.beginPath(); ctx.arc(x, y, 15, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
    }
  }
  if (scene.back === 'street') {
    ctx.fillStyle = 'rgba(90,70,60,0.30)';
    for (let i = 0; i < 5; i++) ctx.fillRect(i * (w / 4.4) + 8, h * 0.3 + (i % 2) * 18, 74, h * 0.34);
    ctx.fillStyle = 'rgba(255,230,150,0.8)';
    for (let i = 0; i < 14; i++) ctx.fillRect(22 + (i * 83) % (w - 40), h * 0.38 + (i % 3) * 26, 10, 12);
  }
  // Ground speckles for texture.
  ctx.fillStyle = 'rgba(0,0,0,0.10)';
  for (let i = 0; i < 26; i++) {
    ctx.beginPath();
    ctx.ellipse((i * 97 + 31) % w, h * 0.68 + ((i * 53) % (h * 0.28)), 13, 4, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawPanel(ctx, scene, cast, w, h) {
  drawBackdrop(ctx, scene, w, h);
  const sorted = [...cast].filter((p) => !p.gone).sort((a, b) => a.y - b.y);
  for (const prop of sorted) {
    ctx.save();
    ctx.translate(prop.x * w, prop.y * h);
    ctx.scale(prop.flip * prop.s, prop.s);
    ctx.fillStyle = 'rgba(0,0,0,0.16)';
    ctx.beginPath(); ctx.ellipse(0, 33, 24, 6, 0, 0, Math.PI * 2); ctx.fill();
    (PAINTERS[prop.kind] || PAINTERS.star)(ctx, prop.color);
    ctx.restore();
  }
}

export function drawMarkers(ctx, diffs, w, h, pulse) {
  for (const d of diffs) {
    if (!d.found) continue;
    const x = d.x * w, y = d.y * h;
    ctx.beginPath(); ctx.arc(x, y, 34, 0, Math.PI * 2);
    ctx.strokeStyle = '#2ee66b'; ctx.lineWidth = 6; ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y, 40, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.fillStyle = '#2ee66b';
    ctx.beginPath(); ctx.arc(x + 30, y - 30, 12, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x + 24, y - 30); ctx.lineTo(x + 28.5, y - 25.5); ctx.lineTo(x + 37, y - 35); ctx.stroke();
  }
  if (pulse) {
    const r = 16 + (pulse.t % 1) * 46;
    ctx.beginPath(); ctx.arc(pulse.x * w, pulse.y * h, r, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(255,217,77,${0.95 - (pulse.t % 1) * 0.8})`;
    ctx.lineWidth = 5; ctx.stroke();
  }
}

export function drawLens(ctx, source, mx, my, w, h) {
  const R = 86, zoom = 1.9;
  ctx.save();
  ctx.beginPath(); ctx.arc(mx, my, R, 0, Math.PI * 2); ctx.clip();
  ctx.drawImage(source, mx - R / zoom, my - R / zoom, (2 * R) / zoom, (2 * R) / zoom, mx - R, my - R, 2 * R, 2 * R);
  ctx.restore();
  ctx.beginPath(); ctx.arc(mx, my, R, 0, Math.PI * 2);
  ctx.strokeStyle = '#ffd98a'; ctx.lineWidth = 6; ctx.stroke();
  line(ctx, mx + R * 0.72, my + R * 0.72, mx + R * 1.25, my + R * 1.25, '#8d5524', 13);
}
