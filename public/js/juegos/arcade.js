// Naves contra meteoritos, caza de cocos y corta fruta. Los golpes aturden; los puntos no se pierden.
import { W, rnd, pick, clamp, lerp, circle, oval, box, poly, text, sky, cloud, hills, palm, coconut, star, TAU, glow, rays } from './kit.js';
import { drawChar, drawHead } from './chars.js';

/* ------------------------------------------------ NAVES */
export function naves(env) {
  const { H, fx } = env;
  const ship = { x: W / 2, y: H - 120, stun: 0, safe: 0, power: 0 };
  const shots = [], rocks = [], gems = [];
  let t = 0, score = env.start, fire = 0, next = 0.5, drop = 6;
  const rock = (x, y, r, vx, vy) => rocks.push({ x, y, r, vx, vy, rot: rnd(0, 6), spin: rnd(-2, 2), hp: Math.ceil(r / 14), hit: 0, shape: Array.from({ length: 10 }, () => rnd(0.78, 1.12)) });
  return {
    get score() { return score; },
    step(dt) {
      t += dt; ship.stun -= dt; ship.safe -= dt; ship.power -= dt;
      const tx = env.px ?? ship.x + env.tilt * 14;
      const ty = env.py !== null ? env.py - 70 : H - 120;
      if (ship.stun <= 0) { ship.x = lerp(ship.x, clamp(tx, 24, W - 24), Math.min(1, dt * 14)); ship.y = lerp(ship.y, clamp(ty, H * 0.35, H - 70), Math.min(1, dt * 10)); }
      if ((fire -= dt) <= 0 && ship.stun <= 0) {
        fire = 0.2;
        for (const s of ship.power > 0 ? [-1, 0, 1] : [0]) shots.push({ x: ship.x + s * 14, y: ship.y - 30, vx: s * 90 });
      }
      if ((next -= dt) <= 0) { next = Math.max(0.28, 0.9 - t * 0.014); rock(rnd(30, W - 30), -40, rnd(14, 38), rnd(-40, 40), rnd(80, 140) + t * 3); }
      if ((drop -= dt) <= 0) { drop = rnd(7, 10); gems.push({ x: rnd(40, W - 40), y: -20 }); }
      for (const s of shots) { s.y -= 620 * dt; s.x += s.vx * dt; }
      for (const r of rocks) {
        r.x += r.vx * dt; r.y += r.vy * dt; r.rot += r.spin * dt; r.hit -= dt;
        if (r.x < r.r || r.x > W - r.r) r.vx *= -1;
        for (const s of shots) if (!s.dead && !r.dead && Math.hypot(s.x - r.x, s.y - r.y) < r.r + 4) {
          s.dead = true; r.hp--; r.hit = 0.08; fx.burst(s.x, s.y, ['#ffe066', '#fff'], 4, 120, 0, 3);
          if (r.hp <= 0) {
            r.dead = true; const pts = Math.round(r.r * 3); score += pts;
            fx.burst(r.x, r.y, ['#ffb400', '#ff5a1f', '#b08968', '#fff'], 24, 260, 0, 6); fx.pop(`+${pts}`, r.x, r.y, '#ffd000', 20); fx.shake(r.r / 6); env.sfx('hop', r.r / 6);
          }
        }
        if (!r.dead && ship.safe <= 0 && Math.hypot(r.x - ship.x, r.y - ship.y) < r.r + 17) {
          r.dead = true; ship.stun = 0.8; ship.safe = 2; fx.shake(14); fx.burst(ship.x, ship.y, ['#ff4d5e', '#ffb400'], 30, 300, 0); env.sfx('boom'); env.buzz(220);
        }
      }
      for (const r of rocks.filter((r) => r.dead && r.r > 26 && r.hp <= 0)) for (const s of [-1, 1]) rock(r.x + s * 12, r.y, r.r * 0.55, s * rnd(70, 130), r.vy * 0.9);
      for (const g of gems) { g.y += 130 * dt; if (Math.hypot(g.x - ship.x, g.y - ship.y) < 34) { g.dead = true; ship.power = 6; fx.pop('¡TRIPLE!', ship.x, ship.y - 50, '#5ef3ff', 30); env.sfx('win'); } }
      for (const list of [shots, rocks, gems]) for (let i = list.length - 1; i >= 0; i--) if (list[i].dead || list[i].y < -60 || list[i].y > H + 60) list.splice(i, 1);
    },
    draw(x) {
      sky(x, H, ['#05031a', '#1b1148', '#3b1b6b']);
      for (let i = 0; i < 6; i++) glow(x, (i * 131 + 40) % W, (i * 217 + t * 14) % (H + 300) - 150, 150, ['#7b2ff7', '#f72585', '#0096ff'][i % 3], 0.2);
      for (let i = 0; i < 70; i++) { const d = 1 + (i % 3); circle(x, (i * 89) % W, (i * 137 + t * d * 45) % H, d * 0.7, '#ffffffaa'); }
      circle(x, 60, (t * 9 + 120) % (H + 200) - 100, 46, '#6d4aff55');
      oval(x, 60, (t * 9 + 120) % (H + 200) - 100, 72, 14, null, '#b69cff77', 5, -0.3);
      for (const s of shots) { glow(x, s.x, s.y, 18, '#35e8ff', 0.7); oval(x, s.x, s.y, 3.5, 12, '#5ef3ff'); oval(x, s.x, s.y, 1.5, 7, '#fff'); }
      for (const g of gems) { glow(x, g.x, g.y, 44, '#35e8ff', 0.7); star(x, g.x, g.y, 17, '#5ef3ff', t * 4); }
      for (const r of rocks) {
        x.save(); x.translate(r.x, r.y); x.rotate(r.rot);
        poly(x, r.shape.map((k, i) => [Math.cos((i / 10) * TAU) * r.r * k, Math.sin((i / 10) * TAU) * r.r * k]), r.hit > 0 ? '#fff' : '#8b6b55', '#2e1f17', 3);
        circle(x, -r.r * 0.25, -r.r * 0.2, r.r * 0.22, '#6b4f3f'); circle(x, r.r * 0.3, r.r * 0.25, r.r * 0.15, '#6b4f3f');
        x.restore();
      }
      if (!(ship.safe > 0 && ship.stun <= 0 && Math.floor(t * 14) % 2)) {
        x.save(); x.translate(ship.x, ship.y); if (ship.stun > 0) x.rotate(Math.sin(t * 25) * 0.4);
        const flame = 16 + Math.sin(t * 40) * 6;
        glow(x, 0, 34, 52, '#ff9a1f', 0.8);
        for (const s of [-12, 12]) poly(x, [[s - 6, 20], [s + 6, 20], [s, 24 + flame]], '#ffb400');
        poly(x, [[-36, 22], [-14, -4], [-14, 22]], '#ff4d5e', '#1b1035'); poly(x, [[36, 22], [14, -4], [14, 22]], '#ff4d5e', '#1b1035');
        x.beginPath(); x.moveTo(0, -38); x.quadraticCurveTo(28, -10, 18, 24); x.lineTo(-18, 24); x.quadraticCurveTo(-28, -10, 0, -38); x.fillStyle = '#e9eefb'; x.fill(); x.strokeStyle = '#1b1035'; x.lineWidth = 3; x.stroke();
        x.translate(0, -4); drawHead(x, env.char, 13, t, { avatar: env.avatar, stun: ship.stun > 0 });
        circle(x, 0, 0, 17, '#9be7ff44', '#1b1035', 3);
        x.restore();
      }
    }
  };
}

/* ------------------------------------------------ CAZA COCOS */
export function cocos(env) {
  const { H, fx } = env;
  const ground = H - 62;
  const hero = { x: W / 2, stun: 0, dir: 1, moving: false };
  const items = [];
  let t = 0, score = env.start, next = 0.3, combo = 0;
  return {
    get score() { return score; },
    step(dt) {
      t += dt; hero.stun -= dt;
      const goal = clamp(env.px ?? hero.x + env.tilt * 16 * dt * 3, 34, W - 34);
      const old = hero.x;
      if (hero.stun <= 0) hero.x += clamp(goal - hero.x, -520 * dt, 520 * dt);
      hero.moving = Math.abs(hero.x - old) > 0.5;
      if (hero.moving) hero.dir = hero.x > old ? 1 : -1;
      if ((next -= dt) <= 0) {
        next = Math.max(0.2, 0.62 - t * 0.011);
        const roll = Math.random();
        const type = roll < 0.06 ? 'gold' : roll < 0.2 + Math.min(0.2, t / 160) ? 'crab' : 'coco';
        items.push({ type, x: rnd(30, W - 30), y: 120, vy: rnd(20, 90), vx: rnd(-1, 1) * Math.min(120, 30 + t * 2.5), rot: 0, g: 250 + t * 5 });
      }
      for (const it of items) {
        it.vy += it.g * dt; it.y += it.vy * dt; it.x += it.vx * dt; it.rot += it.vx * dt * 0.03;
        if (it.x < 18 || it.x > W - 18) { it.vx *= -1; it.x = clamp(it.x, 18, W - 18); }
        if (!it.done && it.vy > 0 && it.y > ground - 112 && it.y < ground - 76 && Math.abs(it.x - hero.x) < 40) {
          it.done = true;
          if (it.type === 'crab') { combo = 0; hero.stun = 0.9; fx.shake(9); fx.pop('¡Pinzado!', hero.x, ground - 150, '#ff4d5e'); env.sfx('bad'); env.buzz(160); }
          else {
            combo++;
            const pts = (it.type === 'gold' ? 250 : 40) + Math.min(combo, 12) * 6;
            score += pts; fx.pop(`+${pts}`, it.x, ground - 130, it.type === 'gold' ? '#ffd000' : '#fff');
            fx.burst(it.x, ground - 96, it.type === 'gold' ? ['#ffd000', '#fff'] : ['#c89b6a', '#fff'], 12, 160);
            env.sfx('good'); env.buzz(12);
          }
        }
        if (!it.done && it.y > ground - 14) { if (it.bounced) it.done = true; else { it.bounced = true; it.vy = -it.vy * 0.45; it.y = ground - 14; fx.burst(it.x, ground, ['#e9c46a'], 7, 90); if (it.type !== 'crab') combo = 0; } }
      }
      for (let i = items.length - 1; i >= 0; i--) if (items[i].done) items.splice(i, 1);
    },
    draw(x) {
      sky(x, H, ['#48cae4', '#ade8f4', '#ffe8a3']);
      rays(x, 70, 150, 430, t, '#fff6c2', 0.22);
      glow(x, 70, 150, 130, '#ffdd55', 0.75, false);
      circle(x, 70, 150, 34, 'rgb(255,214,10)');
      for (let i = 0; i < 3; i++) cloud(x, (i * 160 + t * 12) % (W + 100) - 40, 180 + i * 50, 0.7);
      box(x, -10, ground - 90, W + 20, 90, 0, '#0096c7');
      for (let i = 0; i < 14; i++) oval(x, (i * 61 + t * 25) % (W + 40) - 20, ground - 76 + (i % 4) * 20, 24, 3, '#ffffff66');
      box(x, -10, ground - 8, W + 20, H, 0, '#f4d58d');
      for (let i = 0; i < 18; i++) glow(x, (i * 67 + 20) % W, ground - 80 + (i % 5) * 15, 7, '#ffffff', Math.max(0, Math.sin(t * 3 + i * 1.7)) * 0.9);
      const bx = (t * 9) % (W + 80) - 40;
      poly(x, [[bx - 20, ground - 90], [bx + 20, ground - 90], [bx + 12, ground - 80], [bx - 12, ground - 80]], '#8d3b2f');
      poly(x, [[bx, ground - 132], [bx + 22, ground - 96], [bx, ground - 96]], '#fff5e6');
      for (let i = 0; i < 30; i++) circle(x, (i * 47) % W, ground + 6 + (i * 13) % 50, 2, '#d4a94f');
      const sway = Math.sin(t * 1.6) * 6;
      palm(x, -10, ground, H - 190, 20 + sway);
      palm(x, W + 8, ground, H - 230, -22 + sway);
      for (const it of items) {
        oval(x, it.x, ground + 2, clamp((it.y / ground) * 17, 4, 17), 4, '#0003');
        if (it.type === 'crab') {
          x.save(); x.translate(it.x, it.y);
          for (const s of [-1, 1]) { circle(x, s * 19, -8 + Math.sin(t * 14) * 3, 8, '#ff5964', '#7f1d2b', 2.5); for (let i = 0; i < 3; i++) { x.strokeStyle = '#c1121f'; x.lineWidth = 3; x.beginPath(); x.moveTo(s * 10, 3 + i * 3); x.lineTo(s * 22, 8 + i * 5); x.stroke(); } }
          oval(x, 0, 2, 17, 13, '#ff4d5e', '#7f1d2b');
          for (const s of [-1, 1]) { circle(x, s * 6, -11, 5, '#fff', '#1b1035', 1.5); circle(x, s * 6, -11, 2.2, '#1b1035'); }
          x.restore();
        } else {
          coconut(x, it.x, it.y, 16, it.rot);
          if (it.type === 'gold') { circle(x, it.x, it.y, 16, '#ffd000aa', '#fff'); star(x, it.x, it.y, 9, '#fff', t * 4); }
        }
      }
      drawChar(x, env.char, hero.x, ground, 92, t, { run: hero.moving, dir: hero.dir, stun: hero.stun > 0, arms: 'up', avatar: env.avatar });
      // La cesta, sobre la cabeza
      poly(x, [[hero.x - 34, ground - 104], [hero.x + 34, ground - 104], [hero.x + 24, ground - 82], [hero.x - 24, ground - 82]], '#c08a4a', '#5c3a15');
      box(x, hero.x - 38, ground - 109, 76, 9, 4, '#e0a860', '#5c3a15', 2.5);
      if (combo > 2) text(x, `Combo ×${combo}`, W / 2, 96, 26, '#ffd000');
    }
  };
}

/* ------------------------------------------------ CORTA FRUTA */
const FRUITS = [
  { r: 30, skin: '#2f9e44', meat: '#ff4d6d', seed: '#3b0d18' },
  { r: 24, skin: '#ff8a1f', meat: '#ffc266', seed: '#fff3d6' },
  { r: 22, skin: '#ffd60a', meat: '#fff3a3', seed: '#e8c000' },
  { r: 23, skin: '#7b4a24', meat: '#f8f4ec', seed: '#d9d2c3' },
  { r: 21, skin: '#e5383b', meat: '#ffe3d6', seed: '#6b2c10' }
];

export function fruta(env) {
  const { H, fx } = env;
  const fruits = [], halves = [], trail = [];
  let t = 0, score = env.start, next = 0.4, stun = 0, combo = 0, comboT = 0, last = null;
  const launch = (bomb) => {
    const x = rnd(50, W - 50);
    fruits.push({ ...pick(FRUITS), bomb, x, y: H + 30, vx: (W / 2 - x) * rnd(0.2, 0.9), vy: -rnd(H * 1.08, H * 1.35), rot: 0, spin: rnd(-4, 4) });
  };
  const slice = (ax, ay, bx, by) => {
    if (stun > 0) return;
    const len = Math.hypot(bx - ax, by - ay);
    if (len < 6) return;
    for (const f of fruits) {
      if (f.dead) continue;
      const k = clamp(((f.x - ax) * (bx - ax) + (f.y - ay) * (by - ay)) / (len * len), 0, 1);
      if (Math.hypot(f.x - (ax + (bx - ax) * k), f.y - (ay + (by - ay) * k)) > f.r) continue;
      f.dead = true;
      if (f.bomb) { stun = 1.4; combo = 0; fx.shake(18); fx.burst(f.x, f.y, ['#ffb400', '#ff4d5e', '#333'], 50, 420, 300, 8); fx.pop('¡BOOM!', f.x, f.y, '#ff4d5e', 44); env.sfx('boom'); env.buzz(350); continue; }
      combo = comboT > 0 ? combo + 1 : 1; comboT = 0.45;
      const pts = 50 + (combo - 1) * 30;
      score += pts;
      fx.pop(combo > 1 ? `×${combo}  +${pts}` : `+${pts}`, f.x, f.y - 30, combo > 1 ? '#ffd000' : '#fff', combo > 1 ? 28 : 22);
      fx.burst(f.x, f.y, [f.meat, f.meat, '#fff'], 18, 240);
      const a = Math.atan2(by - ay, bx - ax);
      for (const s of [-1, 1]) halves.push({ ...f, a, s, vx: f.vx + Math.cos(a + (s * Math.PI) / 2) * 110, vy: f.vy * 0.4 + Math.sin(a + (s * Math.PI) / 2) * 110, turn: 0 });
      env.sfx('hop', combo);
    }
  };
  return {
    get score() { return score; },
    down(px, py) { last = [px, py]; },
    move(px, py) { if (last) slice(...last, px, py); last = [px, py]; trail.push({ x: px, y: py, life: 0.16 }); },
    up() { last = null; },
    step(dt) {
      t += dt; stun -= dt; comboT -= dt;
      if ((next -= dt) <= 0) {
        next = Math.max(0.55, 1.15 - t * 0.016);
        const n = 1 + Math.floor(rnd(0, Math.min(3.9, 1.6 + t / 14)));
        for (let i = 0; i < n; i++) launch(i === 0 && Math.random() < 0.18 + t / 200);
        env.sfx('hop', 0);
      }
      for (const f of [...fruits, ...halves]) { f.vy += H * 1.15 * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.rot += (f.spin ?? 0) * dt; if (f.s) f.turn += f.s * 3 * dt; }
      for (const f of fruits) if (f.bomb && Math.random() < 0.5) fx.spark(f.x + Math.sin(f.rot) * f.r, f.y - Math.cos(f.rot) * f.r - 6, rnd(-60, 60), rnd(-90, 20), pick(['#ffe066', '#ff5a1f']), 3, 0.25);
      for (const list of [fruits, halves]) for (let i = list.length - 1; i >= 0; i--) if (list[i].dead || (list[i].y > H + 60 && list[i].vy > 0)) list.splice(i, 1);
      for (let i = trail.length - 1; i >= 0; i--) if ((trail[i].life -= dt) <= 0) trail.splice(i, 1);
    },
    draw(x) {
      sky(x, H, ['#3b1f0f', '#6b3a1a', '#4a2712']);
      for (let i = 0; i < 6; i++) { box(x, i * 62 - 6, -10, 60, H + 20, 4, i % 2 ? '#7a4521' : '#6d3d1d', '#43240f', 2); for (let y = (i * 90) % 160; y < H; y += 170) oval(x, i * 62 + 24, y, 9, 20, null, '#43240f88', 2); }
      glow(x, W / 2, H * 0.3, 330, '#ffb35c', 0.28);
      for (const f of fruits) {
        glow(x, f.x, f.y, f.bomb ? 52 : f.r * 1.7, f.bomb ? '#ff2d4d' : '#ffe9b0', f.bomb ? 0.5 : 0.22);
        x.save(); x.translate(f.x, f.y); x.rotate(f.rot);
        if (f.bomb) {
          circle(x, 0, 0, 26, '#1d1b26', '#ff4d5e', 4); circle(x, -8, -9, 7, '#fff4'); box(x, -7, -34, 14, 10, 3, '#555'); text(x, '✖', 0, 2, 24, '#ff4d5e', null);
        } else {
          circle(x, 0, 0, f.r, f.skin, '#0005'); circle(x, -f.r * 0.35, -f.r * 0.35, f.r * 0.25, '#fff5');
          if (f.r === 30) for (let i = -2; i <= 2; i++) oval(x, i * 11, 0, 3, f.r * 0.85, '#1b5e2a');
          oval(x, 3, -f.r - 3, 9, 4, '#35c759', null, 0, -0.5);
        }
        x.restore();
      }
      for (const h of halves) {
        x.save(); x.translate(h.x, h.y); x.rotate(h.a + h.turn);
        x.beginPath(); x.arc(0, 0, h.r, h.s > 0 ? 0 : Math.PI, h.s > 0 ? Math.PI : TAU); x.closePath(); x.fillStyle = h.meat; x.fill(); x.strokeStyle = h.skin; x.lineWidth = 6; x.stroke();
        for (let i = -1; i <= 1; i++) oval(x, i * h.r * 0.4, h.s * h.r * 0.35, 2.5, 4, h.seed);
        x.restore();
      }
      x.lineCap = 'round';
      for (const p of trail) glow(x, p.x, p.y, 20, '#9be7ff', p.life * 3);
      for (let i = 1; i < trail.length; i++) { x.strokeStyle = '#fff'; x.lineWidth = 2 + trail[i].life * 55; x.beginPath(); x.moveTo(trail[i - 1].x, trail[i - 1].y); x.lineTo(trail[i].x, trail[i].y); x.stroke(); }
      if (stun > 0) { x.fillStyle = `rgba(255,255,255,${Math.min(0.85, stun - 0.5)})`; x.fillRect(0, 0, W, H); }
    }
  };
}
