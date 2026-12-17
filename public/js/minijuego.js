// Ejecuta un minijuego a pantalla completa en el móvil: cuenta atrás, bucle, puesto y puntuación.
import { W, clamp, createFx, box, text, vignette } from './juegos/kit.js';
import { JUEGOS } from './juegos/index.js';
import { HOWTO } from './juegos/howto.js';
import { sfx } from './sfx.js';
import { enableMotion, watchShake, watchTilt } from './motion.js';

export const myChar = () => {
  try {
    let id = localStorage.getItem('laprevia:char');
    if (!id) { id = ['capi', 'rana', 'loro', 'gato', 'pulpo', 'robot', 'pirata', 'uni'][Math.floor(Math.random() * 8)]; localStorage.setItem('laprevia:char', id); }
    return id;
  } catch { return 'capi'; }
};
export const saveChar = (id) => { try { localStorage.setItem('laprevia:char', id); } catch { /* sin memoria */ } };

let halt = () => {};
let standings = [];
export function stopGame() { halt(); halt = () => {}; }
export function updateStandings(live) { standings = live; }

export function mountGame(box_, g, me, socket) {
  stopGame();
  const info = HOWTO[g.kind];
  const mine = g.live.find((p) => p.id === me.id);
  standings = g.live;
  box_.innerHTML = '<p class="phone-hint">Mira la pantalla grande.</p>';
  const full = document.createElement('div');
  full.className = 'mv-full';
  full.innerHTML = `<canvas class="mv-canvas"></canvas>${g.kind === 'agitar' ? '<button class="btn btn--lime btn--lg mv-sensors" type="button">📳 Activar sensores</button>' : ''}`;
  document.body.append(full);
  document.body.classList.add('mv-playing');
  const canvas = full.querySelector('canvas');
  const x = canvas.getContext('2d');
  const H = Math.round(clamp(W * (innerHeight / innerWidth), 560, 800));
  const cssW = Math.min(innerWidth, (innerHeight * W) / H);
  const scale = Math.min(3, ((devicePixelRatio || 1) * cssW) / W);
  canvas.width = Math.round(W * scale);
  canvas.height = Math.round(H * scale);
  canvas.style.width = `${cssW}px`;
  canvas.style.height = `${(cssW * H) / W}px`;

  const fx = createFx();
  const touches = new Map();
  const env = {
    H, fx, char: myChar(), avatar: me.avatar, start: mine?.value ?? 0, tilt: 0, dir: 0, px: null, py: null,
    buzz: (ms) => navigator.vibrate?.(ms), sfx: (name, arg) => sfx(name, arg)
  };
  const game = JUEGOS[g.kind](env);
  const local = (e) => {
    const r = canvas.getBoundingClientRect();
    return [((e.clientX - r.left) / r.width) * W, ((e.clientY - r.top) / r.height) * H];
  };
  const COUNT = 3.2;
  let clock = -COUNT;
  canvas.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    const p = local(e);
    touches.set(e.pointerId, p);
    canvas.setPointerCapture?.(e.pointerId);
    if (clock >= 0 && clock < g.duration) game.down?.(...p);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!touches.has(e.pointerId)) return;
    const p = local(e);
    touches.set(e.pointerId, p);
    if (clock >= 0 && clock < g.duration) game.move?.(...p);
  });
  for (const end of ['pointerup', 'pointercancel']) canvas.addEventListener(end, (e) => {
    if (!touches.delete(e.pointerId)) return;
    if (clock >= 0 && clock < g.duration) game.up?.(...local(e));
  });
  let offs = [];
  const listen = () => {
    offs.forEach((f) => f());
    offs = [watchTilt((v) => { env.tilt = v; })];
    if (game.shake) offs.push(watchShake((f) => { if (clock >= 0 && clock < g.duration) game.shake(f); }));
  };
  listen();
  full.querySelector('.mv-sensors')?.addEventListener('click', async (e) => {
    if (await enableMotion()) { e.target.remove(); listen(); } else e.target.textContent = 'Este móvil no deja usar el sensor';
  });

  let prev = performance.now();
  let sent = 0;
  let frame = 0;
  let shown = -1;
  let done = false;
  const send = (final) => socket.emit('game:action', { type: 'score', value: Math.round(game.score), final, char: env.char });
  const hud = () => {
    const score = Math.round(game.score);
    const place = 1 + standings.filter((p) => p.id !== me.id && p.value > score).length;
    box(x, 8, 8, W - 16, 44, 16, '#140a2ecc', '#ffffff55', 2);
    text(x, `${place}º de ${standings.length}`, 62, 31, 20, place === 1 ? '#ffd000' : '#fff', null);
    text(x, `${score}`, W / 2, 31, 26, '#c6ff4d', null);
    text(x, `⏱ ${Math.ceil(clamp(g.duration - clock, 0, g.duration))}`, W - 50, 31, 20, g.duration - clock < 6 ? '#ff4d5e' : '#fff', null);
  };
  const tick = (now) => {
    const dt = clamp((now - prev) / 1000, 0, 0.05);
    prev = now;
    clock += dt;
    const touch = [...touches.values()].at(-1);
    env.px = touch ? touch[0] : null;
    env.py = touch ? touch[1] : null;
    env.dir = touch ? (touch[0] < W / 2 ? -1 : 1) : Math.abs(env.tilt) > 5 ? Math.sign(env.tilt) : 0;
    if (clock >= 0 && !done) game.step(dt);
    fx.update(dt);
    x.setTransform(scale, 0, 0, scale, 0, 0);
    x.save();
    x.translate(...fx.offset());
    game.draw(x);
    x.restore();
    vignette(x, W, H);
    fx.draw(x);
    hud();
    if (clock < 0) {
      x.fillStyle = '#140a2ed9'; x.fillRect(0, 0, W, H);
      const n = Math.min(3, Math.ceil(-clock));
      if (n !== shown) { shown = n; sfx('hop', 6 - n); navigator.vibrate?.(40); }
      text(x, info.icon, W / 2, H * 0.24, 90, '#fff', null);
      text(x, info.name, W / 2, H * 0.36, 32);
      info.steps.forEach((s, i) => text(x, s, W / 2, H * 0.46 + i * 30, s.length > 40 ? 13 : 15));
      const k = -clock % 1;
      text(x, String(n), W / 2, H * 0.72, 80 + k * 80, '#ffd000');
    } else if (clock < 0.7) {
      text(x, '¡YA!', W / 2, H * 0.4, 70 + clock * 60, '#c6ff4d');
    }
    if (clock >= g.duration) {
      if (!done) { done = true; send(true); sfx('win'); navigator.vibrate?.([80, 60, 160]); }
      x.fillStyle = '#140a2ecc'; x.fillRect(0, 0, W, H);
      text(x, '🏁 ¡Tiempo!', W / 2, H * 0.36, 46, '#ffd000');
      text(x, `${Math.round(game.score)} puntos`, W / 2, H * 0.47, 34);
      text(x, 'Mira la pantalla grande', W / 2, H * 0.55, 20);
    } else if (clock >= 0 && now - sent > 500) {
      sent = now;
      send(false);
    }
    frame = requestAnimationFrame(tick);
  };
  frame = requestAnimationFrame(tick);
  halt = () => { cancelAnimationFrame(frame); offs.forEach((f) => f()); full.remove(); document.body.classList.remove('mv-playing'); };
}
