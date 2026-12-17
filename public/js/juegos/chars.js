// Personajes dibujados a mano, animados. «yo» lleva tu foto por cabeza.
import { circle, oval, box, poly, star, TAU } from './kit.js';

export const CHARS = [
  { id: 'yo', name: 'Tu foto', body: '#ff5d8f', skin: '#ffd9b8' },
  { id: 'capi', name: 'Capi', body: '#2ec4b6', skin: '#b9824d' },
  { id: 'rana', name: 'Rana', body: '#3aa655', skin: '#6fd46a' },
  { id: 'loro', name: 'Loro', body: '#e63946', skin: '#ff5964' },
  { id: 'gato', name: 'Gato', body: '#6c5ce7', skin: '#f4a340' },
  { id: 'pulpo', name: 'Pulpo', body: '#c255d6', skin: '#e27bf0' },
  { id: 'robot', name: 'Robot', body: '#5c7c99', skin: '#c9d6df' },
  { id: 'pirata', name: 'Pirata', body: '#2d3047', skin: '#f2c18d' },
  { id: 'uni', name: 'Unicornio', body: '#8ecae6', skin: '#ffffff' }
];
export const charById = (id) => CHARS.find((c) => c.id === id) ?? CHARS[1];

const images = new Map();
export function photo(src) {
  if (!src) return null;
  if (!images.has(src)) { const img = new Image(); img.src = src; images.set(src, img); }
  const img = images.get(src);
  return img.complete && img.naturalWidth ? img : null;
}

/** Solo la cabeza, centrada en (0,0), de radio r. */
export function drawHead(x, id, r, t, { avatar, stun } = {}) {
  const c = charById(id);
  const ink = '#241640';
  if (id === 'capi' || id === 'gato') for (const s of [-1, 1]) {
    if (id === 'gato') poly(x, [[s * r * 0.95, -r * 0.3], [s * r * 0.75, -r * 1.25], [s * r * 0.15, -r * 0.85]], c.skin, ink, 2.5);
    else circle(x, s * r * 0.68, -r * 0.8, r * 0.28, '#8a5a33', ink, 2.5);
  }
  if (id === 'rana') for (const s of [-1, 1]) circle(x, s * r * 0.55, -r * 0.82, r * 0.4, c.skin, ink, 2.5);
  if (id === 'robot') { box(x, -2, -r * 1.5, 4, r * 0.55, 2, ink); circle(x, 0, -r * 1.5, r * 0.18, Math.sin(t * 8) > 0 ? '#ff4d5e' : '#ffd000', ink, 2); }
  if (id === 'uni') {
    for (const [i, col] of ['#ff7ac0', '#ffd000', '#35c759', '#2e9bff'].entries()) circle(x, -r * 0.75 + i * 2, -r * 0.55 + i * r * 0.36, r * 0.3, col);
    poly(x, [[-r * 0.2, -r * 0.85], [r * 0.12, -r * 1.75], [r * 0.3, -r * 0.82]], '#ffd000', ink, 2.5);
  }

  if (id === 'robot') box(x, -r, -r * 0.92, r * 2, r * 1.84, r * 0.35, c.skin, ink, 3);
  else circle(x, 0, 0, r, c.skin, ink, 3);

  const img = id === 'yo' ? photo(avatar) : null;
  if (img) {
    x.save(); x.beginPath(); x.arc(0, 0, r - 2, 0, TAU); x.clip();
    const side = Math.min(img.width, img.height);
    x.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, -r, -r, r * 2, r * 2);
    x.restore();
    circle(x, 0, 0, r, null, '#fff', 3);
    return;
  }

  const blink = (t % 3.1) < 0.12;
  const eyeY = id === 'rana' ? -r * 0.85 : -r * 0.15;
  const eyeX = id === 'rana' ? r * 0.55 : r * 0.38;
  if (id === 'capi') oval(x, 0, r * 0.38, r * 0.62, r * 0.45, '#d8a671');
  if (id === 'gato') oval(x, 0, r * 0.4, r * 0.55, r * 0.38, '#ffe3bd');
  if (id === 'loro') { oval(x, -r * 0.38, -r * 0.15, r * 0.42, r * 0.42, '#fff'); oval(x, r * 0.38, -r * 0.15, r * 0.42, r * 0.42, '#fff'); }
  if (id === 'robot') box(x, -r * 0.75, -r * 0.45, r * 1.5, r * 0.6, r * 0.2, '#1b1035');
  for (const s of [-1, 1]) {
    const ex = s * eyeX;
    if (stun) {
      x.strokeStyle = ink; x.lineWidth = 3; x.beginPath();
      x.moveTo(ex - 4, eyeY - 4); x.lineTo(ex + 4, eyeY + 4); x.moveTo(ex + 4, eyeY - 4); x.lineTo(ex - 4, eyeY + 4); x.stroke();
    } else if (id === 'pirata' && s > 0) {
      circle(x, ex, eyeY, r * 0.24, ink);
    } else if (blink) box(x, ex - r * 0.17, eyeY - 1.5, r * 0.34, 3, 1.5, id === 'robot' ? '#5ef3ff' : ink);
    else if (id === 'robot') circle(x, ex, eyeY, r * 0.15, '#5ef3ff');
    else { circle(x, ex, eyeY, r * 0.2, '#fff', ink, 2); circle(x, ex + r * 0.04, eyeY + r * 0.02, r * 0.11, ink); circle(x, ex + r * 0.08, eyeY - r * 0.04, r * 0.04, '#fff'); }
  }
  if (id === 'loro') poly(x, [[-r * 0.25, r * 0.15], [r * 0.25, r * 0.15], [0, r * 0.75]], '#ffb400', ink, 2.5);
  else {
    x.strokeStyle = ink; x.lineWidth = 2.5; x.lineCap = 'round'; x.beginPath();
    if (stun) x.arc(0, r * 0.65, r * 0.22, Math.PI * 1.15, Math.PI * 1.85);
    else x.arc(0, r * 0.28, r * 0.28, 0.2, Math.PI - 0.2);
    x.stroke();
  }
  if (id === 'capi' || id === 'gato') oval(x, 0, r * 0.18, r * 0.14, r * 0.1, ink);
  if (id === 'capi') circle(x, r * 0.1, -r * 1.15, r * 0.28, '#ff9f1c', ink, 2);
  if (id === 'pirata') {
    x.strokeStyle = ink; x.lineWidth = 2; x.beginPath(); x.moveTo(-r, -r * 0.55); x.lineTo(r, -r * 0.05); x.stroke();
    poly(x, [[-r * 1.15, -r * 0.6], [0, -r * 1.55], [r * 1.15, -r * 0.6]], '#1b1035', '#ffd000', 2.5);
    circle(x, 0, -r * 0.9, r * 0.16, '#fff');
  }
  if (id !== 'robot' && id !== 'pirata') for (const s of [-1, 1]) oval(x, s * r * 0.66, r * 0.2, r * 0.17, r * 0.11, '#ff5d8f66');
}

/**
 * Personaje de cuerpo entero con los pies en (cx, cy) y altura aproximada `size`.
 * pose: run (corriendo), air (en el aire), stun (mareado), arms ('up' | 'pull'), dir (-1 mira a la izquierda), squash.
 */
export function drawChar(x, id, cx, cy, size, t, pose = {}) {
  const c = charById(id);
  const s = size / 100;
  const run = pose.run ? Math.sin(t * 16) : 0;
  const bob = pose.air ? 0 : pose.run ? Math.abs(Math.cos(t * 16)) * 4 : Math.sin(t * 4) * 2;
  const squash = pose.squash ?? 0;
  x.save();
  x.translate(cx, cy);
  x.scale(s * (pose.dir === -1 ? -1 : 1) * (1 + squash), s * (1 - squash));
  x.lineCap = 'round';
  const limb = (x1, y1, x2, y2, color, w) => {
    for (const [col, width] of [['#241640', w + 5], [color, w]]) { x.strokeStyle = col; x.lineWidth = width; x.beginPath(); x.moveTo(x1, y1); x.lineTo(x2, y2); x.stroke(); }
  };
  const legs = pose.air ? [[-16, -10], [18, -16]] : [[-10 - run * 16, run > 0 ? -run * 9 : 0], [10 + run * 16, run < 0 ? run * 9 : 0]];
  if (id === 'pulpo') for (let i = -2; i <= 2; i++) limb(i * 7, -24, i * 14 + Math.sin(t * 9 + i) * 6, -2, c.skin, 8);
  else legs.forEach(([lx, ly], i) => { limb((i ? 8 : -8), -24, lx, ly - 4, c.skin, 9); oval(x, lx + 4, ly - 3, 10, 6, '#241640'); });
  const arm = (side) => {
    if (pose.arms === 'up') return [side * 30, -82];
    if (pose.arms === 'pull') return [34, -38 + side * 3];
    if (pose.air) return [side * 34, -66];
    return [side * 26 + run * side * 10, -26 - run * side * 12];
  };
  const [bx, by] = arm(-1);
  limb(-14, -44, bx, by, c.skin, 8);
  oval(x, 0, -36 - bob, 21, 20, c.body, '#241640', 3);
  oval(x, -6, -42 - bob, 7, 5, '#ffffff55');
  const [fx, fy] = arm(1);
  limb(14, -44, fx, fy, c.skin, 8);
  x.translate(0, -76 - bob);
  x.rotate(pose.stun ? Math.sin(t * 20) * 0.25 : run * 0.05);
  drawHead(x, id, 25, t, { avatar: pose.avatar, stun: pose.stun });
  if (pose.stun) for (let i = 0; i < 3; i++) star(x, Math.cos(t * 7 + i * 2.1) * 30, -30 + Math.sin(t * 7 + i * 2.1) * 8, 7, '#ffd000');
  x.restore();
}
