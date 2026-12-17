// Piezas comunes de los minijuegos: dibujo, partículas, textos flotantes y temblor.
export const W = 360;
export const rnd = (a, b) => a + Math.random() * (b - a);
export const pick = (list) => list[Math.floor(Math.random() * list.length)];
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, k) => a + (b - a) * k;
export const TAU = Math.PI * 2;

// Volumen automático: cualquier forma de color liso recibe luz por arriba y sombra por abajo.
const tones = new Map();
function tone(hex) {
  let t = tones.get(hex);
  if (t) return t;
  const full = hex.length === 4 ? [...hex.slice(1)].map((c) => c + c).join('') : hex.slice(1);
  const rgb = [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16));
  const mix = (to, k) => `rgb(${rgb.map((v, i) => Math.round(v + (to[i] - v) * k))})`;
  t = [mix([255, 252, 232], 0.42), hex, mix([40, 14, 74], 0.34)];
  tones.set(hex, t);
  return t;
}
const SOLID = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i;
function volume(x, fill, left, top, w, h) {
  if (typeof fill !== 'string' || w < 12 || h < 12 || !SOLID.test(fill)) return fill;
  const [light, mid, dark] = tone(fill);
  const g = x.createLinearGradient(left, top, left + w * 0.35, top + h);
  g.addColorStop(0, light);
  g.addColorStop(0.45, mid);
  g.addColorStop(1, dark);
  return g;
}
export function circle(x, cx, cy, r, fill, stroke, width = 3) {
  x.beginPath(); x.arc(cx, cy, Math.max(0, r), 0, TAU);
  if (fill) { x.fillStyle = volume(x, fill, cx - r, cy - r, r * 2, r * 2); x.fill(); }
  if (stroke) { x.strokeStyle = stroke; x.lineWidth = width; x.stroke(); }
}
export function oval(x, cx, cy, rx, ry, fill, stroke, width = 3, rot = 0) {
  x.beginPath(); x.ellipse(cx, cy, Math.max(0, rx), Math.max(0, ry), rot, 0, TAU);
  if (fill) { x.fillStyle = volume(x, fill, cx - rx, cy - ry, rx * 2, ry * 2); x.fill(); }
  if (stroke) { x.strokeStyle = stroke; x.lineWidth = width; x.stroke(); }
}
export function box(x, left, top, w, h, r, fill, stroke, width = 3) {
  x.beginPath(); x.roundRect(left, top, w, h, r);
  if (fill) { x.fillStyle = w < W ? volume(x, fill, left, top, w, h) : fill; x.fill(); }
  if (stroke) { x.strokeStyle = stroke; x.lineWidth = width; x.stroke(); }
}
export function poly(x, points, fill, stroke, width = 3) {
  x.beginPath();
  points.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b)));
  x.closePath();
  if (fill) {
    const xs = points.map((p) => p[0]), ys = points.map((p) => p[1]);
    const left = Math.min(...xs), top = Math.min(...ys), w = Math.max(...xs) - left;
    x.fillStyle = w < W ? volume(x, fill, left, top, w, Math.max(...ys) - top) : fill;
    x.fill();
  }
  if (stroke) { x.strokeStyle = stroke; x.lineWidth = width; x.lineJoin = 'round'; x.stroke(); }
}

/** Resplandor que suma luz (soles, lava, láseres, premios). `color` en #rrggbb. */
export function glow(x, cx, cy, r, color, alpha = 0.55, add = true) {
  if (r <= 0 || alpha <= 0) return;
  const g = x.createRadialGradient(cx, cy, 0, cx, cy, r);
  const hex = Math.round(clamp(alpha, 0, 1) * 255).toString(16).padStart(2, '0');
  g.addColorStop(0, color + hex);
  g.addColorStop(1, color + '00');
  const old = x.globalCompositeOperation;
  x.globalCompositeOperation = add ? 'lighter' : 'source-over'; // los soles no suman: sobre azul saldrían verdosos
  x.fillStyle = g;
  x.fillRect(cx - r, cy - r, r * 2, r * 2);
  x.globalCompositeOperation = old;
}
/** Rayos de luz que giran despacio. */
export function rays(x, cx, cy, len, t, color = '#ffffff', alpha = 0.09, n = 11) {
  x.save();
  x.translate(cx, cy);
  x.rotate(t * 0.08);
  const g = x.createRadialGradient(0, 0, 0, 0, 0, len);
  g.addColorStop(0, color + Math.round(alpha * 255).toString(16).padStart(2, '0'));
  g.addColorStop(1, color + '00');
  x.fillStyle = g;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU;
    x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, len, a, a + TAU / n / 2.4); x.fill();
  }
  x.restore();
}
/** Oscurece los bordes para centrar la mirada. */
export function vignette(x, w, H, strength = 0.42) {
  const g = x.createRadialGradient(w / 2, H / 2, Math.min(w, H) * 0.45, w / 2, H / 2, Math.hypot(w, H) * 0.56);
  g.addColorStop(0, '#12042800');
  g.addColorStop(1, `rgba(18,4,40,${strength})`);
  x.fillStyle = g;
  x.fillRect(0, 0, w, H);
}

export function text(x, str, cx, cy, size, color = '#fff', outline = '#1b1035') {
  x.font = `900 ${size}px system-ui, sans-serif`;
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  if (outline) { x.lineJoin = 'round'; x.lineWidth = Math.max(3, size / 5); x.strokeStyle = outline; x.strokeText(str, cx, cy); }
  x.fillStyle = color;
  x.fillText(str, cx, cy);
}
export function sky(x, H, stops) {
  const g = x.createLinearGradient(0, 0, 0, H);
  stops.forEach((c, i) => g.addColorStop(i / (stops.length - 1), c));
  x.fillStyle = g;
  x.fillRect(-20, -20, W + 40, H + 40);
}
export function cloud(x, cx, cy, s, color = '#fff') {
  if (color === '#fff') {
    const g = x.createLinearGradient(0, cy - 30 * s, 0, cy + 28 * s);
    g.addColorStop(0, '#ffffff'); g.addColorStop(0.55, '#f3f8ff'); g.addColorStop(1, '#b9cdf2');
    x.fillStyle = g;
  } else x.fillStyle = color;
  x.beginPath();
  for (const [dx, dy, r] of [[-26, 4, 16], [-6, -8, 22], [18, -2, 18], [32, 8, 11], [4, 9, 18]]) {
    x.moveTo(cx + (dx + r) * s, cy + dy * s);
    x.arc(cx + dx * s, cy + dy * s, r * s, 0, TAU);
  }
  x.fill();
}
export function hills(x, baseY, amp, offset, color, H) {
  x.fillStyle = volume(x, color, 0, baseY - amp, W * 0.2, amp * 2.6);
  x.beginPath();
  x.moveTo(-20, H + 20);
  for (let i = -20; i <= W + 20; i += 12) x.lineTo(i, baseY - amp * (0.6 + 0.3 * Math.sin((i + offset) / 47) + 0.1 * Math.sin((i + offset) / 17)));
  x.lineTo(W + 20, H + 20);
  x.fill();
}
export function palm(x, baseX, baseY, h, sway) {
  x.strokeStyle = '#8a5a2b'; x.lineWidth = h / 11; x.lineCap = 'round';
  x.beginPath(); x.moveTo(baseX, baseY); x.quadraticCurveTo(baseX + 12 + sway, baseY - h * 0.55, baseX + sway * 2, baseY - h); x.stroke();
  const tx = baseX + sway * 2;
  const ty = baseY - h;
  for (let i = 0; i < 6; i++) {
    const a = -Math.PI / 2 + (i - 2.5) * 0.75 + sway * 0.015;
    x.fillStyle = i % 2 ? '#2fae54' : '#239246';
    x.beginPath(); x.moveTo(tx, ty);
    x.quadraticCurveTo(tx + Math.cos(a - 0.35) * h * 0.35, ty + Math.sin(a - 0.35) * h * 0.35, tx + Math.cos(a) * h * 0.55, ty + Math.sin(a) * h * 0.45 + h * 0.12);
    x.quadraticCurveTo(tx + Math.cos(a + 0.25) * h * 0.22, ty + Math.sin(a + 0.25) * h * 0.22, tx, ty);
    x.fill();
  }
  circle(x, tx - 6, ty + 6, h / 20, '#7a4a22'); circle(x, tx + 7, ty + 8, h / 20, '#8a5628');
}
export function coconut(x, cx, cy, r, rot) {
  x.save(); x.translate(cx, cy); x.rotate(rot);
  circle(x, 0, 0, r, '#7b4a24', '#3f2410', 2.5);
  oval(x, -r * 0.35, -r * 0.4, r * 0.3, r * 0.18, '#b9824d', null, 0, -0.7);
  for (const [a, b] of [[-0.15, 0.25], [0.25, 0.1], [0.12, 0.45]]) circle(x, a * r, b * r, r * 0.1, '#2e1808');
  x.restore();
}
export function star(x, cx, cy, r, fill, rot = 0) {
  poly(x, Array.from({ length: 10 }, (_, i) => {
    const a = rot - Math.PI / 2 + (i * Math.PI) / 5;
    const d = i % 2 ? r * 0.45 : r;
    return [cx + Math.cos(a) * d, cy + Math.sin(a) * d];
  }), fill, '#b7791f', 2);
}

export function createFx() {
  const parts = [];
  const pops = [];
  let quake = 0;
  return {
    burst(cx, cy, colors, n = 14, speed = 220, gravity = 500, size = 5) {
      for (let i = 0; i < n; i++) {
        const a = rnd(0, TAU);
        const v = rnd(speed * 0.3, speed);
        parts.push({ x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: gravity, life: rnd(0.35, 0.9), max: 0.9, r: rnd(size * 0.5, size * 1.3), c: pick(colors) });
      }
    },
    spark(cx, cy, vx, vy, c, r = 4, life = 0.5, g = 0) {
      parts.push({ x: cx, y: cy, vx, vy, g, life, max: life, r, c });
    },
    pop(str, cx, cy, color = '#fff', size = 24) { pops.push({ str, x: cx, y: cy, color, size, life: 0.9 }); },
    shake(n) { quake = Math.max(quake, n); },
    offset() { return quake > 0.3 ? [rnd(-quake, quake), rnd(-quake, quake)] : [0, 0]; },
    update(dt) {
      quake *= Math.pow(0.001, dt);
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i];
        p.life -= dt; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt;
        if (p.life <= 0) parts.splice(i, 1);
      }
      if (parts.length > 400) parts.splice(0, parts.length - 400);
      for (let i = pops.length - 1; i >= 0; i--) {
        pops[i].life -= dt; pops[i].y -= 50 * dt;
        if (pops[i].life <= 0) pops.splice(i, 1);
      }
    },
    draw(x) {
      for (const p of parts) {
        x.globalAlpha = clamp(p.life / p.max * 1.6, 0, 1);
        circle(x, p.x, p.y, p.r, p.c);
        if (p.r > 3 && p.c.length === 7) glow(x, p.x, p.y, p.r * 2.6, p.c, 0.28 * x.globalAlpha);
      }
      for (const p of pops) {
        x.globalAlpha = clamp(p.life * 2, 0, 1);
        text(x, p.str, p.x, p.y, p.size * (1 + Math.max(0, p.life - 0.75) * 2), p.color);
      }
      x.globalAlpha = 1;
    }
  };
}
