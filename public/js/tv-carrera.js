// La tele durante un minijuego: estadio con carrera en directo por puestos y, al final, el podio.
import { createFx, box, circle, poly, text, glow, rays, vignette, cloud, rnd, pick, clamp, lerp } from './juegos/kit.js';
import { drawChar, CHARS } from './juegos/chars.js';

const VW = 1000;
const VH = 520;
const TOP = 132; // donde empiezan las calles
const SHIRTS = ['#ff5d8f', '#2e9bff', '#ffc400', '#35c759', '#b45cff', '#ff8a1f'];
const LANES = ['#ff5d8f', '#2e9bff', '#35c759', '#ffc400', '#b45cff', '#ff8a1f', '#17c3b2', '#e5383b'];
let view = null;

function create() {
  const canvas = document.createElement('canvas');
  canvas.className = 'tv-race';
  const scale = Math.min(2, (window.devicePixelRatio || 1) * 1.5);
  canvas.width = VW * scale;
  canvas.height = VH * scale;
  const x = canvas.getContext('2d');
  const fx = createFx();
  const state = { canvas, players: [], result: false, pos: new Map() };
  let t = 0;
  let prev = performance.now();
  let lost = 0;
  const loop = (now) => {
    const dt = clamp((now - prev) / 1000, 0, 0.05);
    prev = now;
    t += dt;
    lost = canvas.isConnected ? 0 : lost + dt;
    if (lost > 2) { if (view === state) view = null; return; }
    x.setTransform(scale, 0, 0, scale, 0, 0);
    if (state.result) podium(x, fx, state, t, dt);
    else race(x, fx, state, t, dt);
    vignette(x, VW, VH, 0.3);
    fx.update(dt);
    fx.draw(x);
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
  return state;
}

const charOf = (p, i) => p.char || CHARS[1 + (i % (CHARS.length - 1))].id;

function backdrop(x, stops) {
  const g = x.createLinearGradient(0, 0, 0, VH);
  stops.forEach((c, i) => g.addColorStop(i / (stops.length - 1), c));
  x.fillStyle = g;
  x.fillRect(0, 0, VW, VH);
}

/** Gradas llenas de gente que salta. */
function crowd(x, t, top, rows) {
  for (let r = 0; r < rows; r++) {
    const y = top + r * 19;
    x.fillStyle = r % 2 ? '#3a2a6e' : '#32235f';
    x.fillRect(0, y + 6, VW, 22);
    for (let i = 0; i < 36; i++) {
      const px = i * 28 + (r % 2) * 14 + 6;
      const jump = Math.max(0, Math.sin(t * 6 + i * 1.7 + r * 2.3)) * 6;
      box(x, px - 9, y + 5 - jump, 18, 14, 7, SHIRTS[(i * 5 + r) % SHIRTS.length]);
      circle(x, px, y - jump, 7, ['#ffd9b8', '#c68b59', '#8d5524'][(i + r * 2) % 3]);
    }
  }
}

function race(x, fx, s, t, dt) {
  backdrop(x, ['#2b2a72', '#8a4fb0', '#ff9e7a']);
  for (const [lx, side] of [[60, 1], [VW - 60, -1], [VW / 2, 1]]) rays(x, lx, -10, 300, t * side * 2, '#ffffff', 0.12, 9);
  for (let i = 0; i < 5; i++) cloud(x, (i * 230 + t * 14) % (VW + 160) - 80, 22 + (i % 2) * 18, 0.8, '#ffd9ec55');
  crowd(x, t, 40, 4);
  for (const lx of [60, VW / 3, (VW * 2) / 3, VW - 60]) {
    box(x, lx - 3, 12, 6, 34, 2, '#cbd5ff');
    box(x, lx - 24, 4, 48, 16, 6, '#e8ecff');
    glow(x, lx, 12, 80, '#fff2c0', 0.75);
  }
  // Valla publicitaria en movimiento
  x.fillStyle = '#140a2e'; x.fillRect(0, TOP - 18, VW, 18);
  for (let i = 0; i < 6; i++) text(x, i % 2 ? '★ LA PREVIA ★' : '¡VAMOS!', ((i * 210 - t * 55) % 1260 + 1260) % 1260 - 130, TOP - 9, 13, i % 2 ? '#ffd000' : '#5ef3ff', null);

  const n = Math.max(1, s.players.length);
  const lane = Math.min(94, (VH - TOP - 8) / n);
  x.fillStyle = '#c4553f'; x.fillRect(0, TOP, VW, VH - TOP);
  const sorted = [...s.players].sort((a, b) => b.value - a.value);
  const max = Math.max(500, ...s.players.map((p) => p.value));
  for (let i = 0; i < n; i++) {
    const top = TOP + i * lane;
    const g = x.createLinearGradient(0, top, 0, top + lane);
    g.addColorStop(0, '#e06a4c'); g.addColorStop(1, '#b5452f');
    x.fillStyle = g; x.fillRect(0, top, VW, lane);
    x.fillStyle = '#fff6'; x.fillRect(0, top, VW, 3);
    for (let k = 0; k < 17; k++) box(x, 230 + k * 48 - ((t * 60) % 48), top + lane - 9, 22, 3, 1.5, '#ffffff44');
  }
  // La meta
  for (let r = 0; r < Math.ceil((VH - TOP) / 16); r++) for (let c = 0; c < 2; c++) { x.fillStyle = (r + c) % 2 ? '#fff' : '#1b1035'; x.fillRect(VW - 62 + c * 16, TOP + r * 16, 16, 16); }

  s.players.forEach((p, i) => {
    const rank = sorted.indexOf(p);
    const place = sorted.findIndex((o) => o.value === p.value);
    const goal = { x: 250 + (p.value / max) * (VW - 350), y: TOP + rank * lane };
    const pos = s.pos.get(p.id) ?? { x: 250, y: goal.y };
    const speed = Math.abs(goal.x - pos.x);
    if (rank < (pos.rank ?? rank)) { fx.pop('¡Adelanta!', pos.x, goal.y + 12, '#c6ff4d', 24); fx.burst(pos.x, goal.y + lane * 0.5, ['#c6ff4d', '#ffffff'], 16, 200); }
    pos.x = lerp(pos.x, goal.x, Math.min(1, dt * 3));
    pos.y = lerp(pos.y, goal.y, Math.min(1, dt * 7));
    pos.rank = rank;
    s.pos.set(p.id, pos);
    const top = pos.y;
    const color = LANES[i % LANES.length];
    // Estela de color
    const trail = x.createLinearGradient(pos.x - 170, 0, pos.x, 0);
    trail.addColorStop(0, `${color}00`); trail.addColorStop(1, `${color}aa`);
    x.fillStyle = trail; x.fillRect(pos.x - 170, top + lane * 0.62, 170, lane * 0.22);
    // Cartel del jugador
    box(x, 10, top + 6, 196, lane - 12, 16, '#1b1035dd', color, 3);
    box(x, 16, top + lane / 2 - Math.min(22, lane * 0.34), Math.min(46, lane * 0.72), Math.min(44, lane * 0.68), 14, ['#ffd000', '#cbd5e1', '#f4a261'][place] ?? '#5c5590');
    text(x, `${place + 1}º`, 16 + Math.min(46, lane * 0.72) / 2, top + lane / 2, Math.min(24, lane * 0.34));
    text(x, p.name.slice(0, 10), 134, top + lane / 2 - Math.min(11, lane * 0.16), Math.min(20, lane * 0.28), '#fff', null);
    text(x, `${p.value}`, 134, top + lane / 2 + Math.min(14, lane * 0.2), Math.min(22, lane * 0.3), '#c6ff4d', null);
    if (speed > 8 && Math.random() < 0.6) fx.spark(pos.x - 22, top + lane - 10, rnd(-110, -30), rnd(-50, 0), '#f3c9a4', rnd(3, 8), 0.45);
    if (place === 0 && p.value > 0) glow(x, pos.x, top + lane * 0.5, lane, '#ffd000', 0.55);
    x.fillStyle = '#0004'; x.beginPath(); x.ellipse(pos.x, top + lane - 7, lane * 0.28, 5, 0, 0, Math.PI * 2); x.fill();
    drawChar(x, charOf(p, i), pos.x, top + lane - 7, lane - 4, t + i, { run: speed > 4, avatar: p.avatar });
    if (place === 0 && p.value > 0) text(x, '👑', pos.x + lane * 0.42, top + lane * 0.3, lane * 0.34, '#fff', null);
  });
}

function podium(x, fx, s, t, dt) {
  backdrop(x, ['#0f0a2e', '#3d1668', '#b5179e']);
  rays(x, VW / 2, VH - 90, 760, t * 1.6, '#ffd6f5', 0.2, 14);
  crowd(x, t, VH - 190, 3);
  for (const [lx, side] of [[120, 1], [VW - 120, -1]]) {
    const sweep = Math.sin(t * 1.1) * 120 * side;
    const g = x.createLinearGradient(lx, 0, VW / 2 + sweep, VH);
    g.addColorStop(0, '#fff6d570'); g.addColorStop(1, '#fff6d500');
    x.fillStyle = g; x.beginPath(); x.moveTo(lx, -10); x.lineTo(VW / 2 + sweep - 90, VH); x.lineTo(VW / 2 + sweep + 90, VH); x.fill();
    glow(x, lx, 0, 70, '#fff2c0', 1);
  }
  const floor = x.createLinearGradient(0, VH - 100, 0, VH);
  floor.addColorStop(0, '#4b2a86'); floor.addColorStop(1, '#190b38');
  x.fillStyle = floor; x.fillRect(0, VH - 100, VW, 100);
  if (Math.random() < 0.7) fx.spark(rnd(0, VW), -10, rnd(-40, 40), rnd(60, 180), pick(['#ffd000', '#ff4d8d', '#5ef3ff', '#c6ff4d']), rnd(3, 7), 3.4, 60);
  // Fuegos artificiales
  if (Math.random() < 0.035) fx.burst(rnd(80, VW - 80), rnd(50, 170), [pick(['#ffd000', '#ff4d8d', '#5ef3ff', '#c6ff4d']), '#ffffff'], 40, 260, 160, 4);
  const sorted = [...s.players].sort((a, b) => b.value - a.value);
  s.rise = Math.min(1, (s.rise ?? 0) + dt * 0.7);
  const spots = [{ x: VW / 2, h: 180, c: '#ffc400' }, { x: VW / 2 - 210, h: 128, c: '#b8c4e0' }, { x: VW / 2 + 210, h: 92, c: '#e08a4a' }];
  sorted.slice(0, 3).forEach((p, i) => {
    const spot = spots[i];
    const h = spot.h * clamp(s.rise * 2 - (2 - i) * 0.25, 0, 1);
    const top = VH - 30 - h;
    glow(x, spot.x, top, i === 0 ? 190 : 120, spot.c, 0.5);
    box(x, spot.x - 85, top, 170, h + 40, 12, spot.c, '#1b1035', 4);
    box(x, spot.x - 92, top - 6, 184, 16, 8, '#fff4cc', '#1b1035', 3);
    text(x, `${i + 1}º`, spot.x, top + 38, 44);
    const jump = i === 0 ? Math.abs(Math.sin(t * 5)) * 30 : Math.abs(Math.sin(t * 3 + i)) * 10;
    drawChar(x, charOf(p, s.players.indexOf(p)), spot.x, top - 6 - jump, i === 0 ? 160 : 126, t + i, { arms: i === 0 ? 'up' : undefined, air: jump > 14, avatar: p.avatar });
    text(x, p.name.slice(0, 12), spot.x, top + 76, 23);
    text(x, `${p.value} pts`, spot.x, top + 102, 18, '#c6ff4d');
    if (i === 0) text(x, '🏆', spot.x + 82, top - 70 + Math.sin(t * 4) * 6, 50, '#fff', null);
  });
  sorted.slice(3).forEach((p, i) => {
    const bx = i % 2 === 0 ? 90 : VW - 90;
    const by = 250 + Math.floor(i / 2) * 115;
    drawChar(x, charOf(p, s.players.indexOf(p)), bx, by, 80, t + i, { stun: i === sorted.length - 4, avatar: p.avatar });
    text(x, `${i + 4}º ${p.name.slice(0, 9)} · ${p.value}`, bx, by + 14, 15);
  });
}

/** Coloca (o actualiza) la animación dentro de `host`. */
export function mountRace(host, key, players, result) {
  if (!view || view.key !== key) { view = create(); view.key = key; }
  view.players = players;
  view.result = result;
  host.append(view.canvas);
}
