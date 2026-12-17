// Juegos de saltar: volcán, nubes y vuelo entre bambúes. Caerse aturde, pero no quita puntos.
import { W, rnd, pick, clamp, lerp, circle, oval, box, poly, text, sky, cloud, hills, palm, star, glow, rays } from './kit.js';
import { drawChar, drawHead } from './chars.js';

/* ------------------------------------------------ HUYE DE LA LAVA */
export function volcan(env) {
  const { H, fx } = env;
  const ground = H - 130;
  const hero = { y: 0, vy: 0, jumps: 0, stun: 0, safe: 0, squash: 0 };
  const rocks = [], meteors = [], coins = [];
  let t = 0, dist = 0, score = env.start, nextRock = 1.2, nextMeteor = 3, nextCoin = 2, lavaX = 26, erupt = 0;
  const HX = 112;
  const hurt = () => {
    if (hero.safe > 0) return;
    hero.stun = 0.9; hero.safe = 1.9; lavaX = Math.min(HX - 34, lavaX + 34);
    fx.shake(12); fx.pop('¡AY!', HX, ground - hero.y - 100, '#ff4d5e', 32); env.buzz(200); env.sfx('bad');
  };
  return {
    get score() { return score; },
    down() {
      if (hero.jumps >= 2 || hero.stun > 0.5) return;
      hero.vy = hero.jumps ? 560 : 640;
      hero.jumps++;
      hero.squash = -0.25;
      fx.burst(HX, ground - hero.y, ['#c9a27e', '#8d6e58'], 10, 120, 100);
      env.sfx('hop', hero.jumps * 3);
    },
    step(dt) {
      t += dt;
      const speed = (hero.stun > 0 ? 0.5 : 1) * (230 + t * 7);
      dist += speed * dt;
      if (hero.stun <= 0) score += speed * dt / 3;
      hero.stun -= dt; hero.safe -= dt; hero.squash *= Math.pow(0.002, dt);
      hero.vy -= 1750 * dt;
      const was = hero.y;
      hero.y = Math.max(0, hero.y + hero.vy * dt);
      if (hero.y === 0) { if (was > 0) { hero.squash = 0.28; fx.burst(HX, ground, ['#c9a27e'], 8, 110, 200); } hero.vy = 0; hero.jumps = 0; }
      lavaX = lerp(lavaX, 26, dt * 0.25);
      if ((nextRock -= dt) <= 0) {
        nextRock = rnd(0.85, 1.7) - Math.min(0.35, t * 0.009);
        const r = rnd(17, 24) + (Math.random() < t / 70 ? 11 : 0);
        rocks.push({ x: W + 50, r, rot: 0, hop: Math.random() < t / 90 ? 1 : 0, y: 0, vy: 0 });
      }
      for (const r of rocks) {
        r.x -= (speed + (r.hop ? 40 : 60)) * dt; r.rot -= dt * (speed + 60) / r.r;
        if (r.hop) { r.vy -= 900 * dt; r.y += r.vy * dt; if (r.y <= 0) { r.y = 0; r.vy = 330; fx.burst(r.x, ground, ['#8d6e58'], 6, 90); } }
        if (Math.abs(r.x - HX) < r.r + 10 && hero.y < r.y + r.r * 1.6 && hero.y + 60 > r.y) hurt();
        if (!r.passed && r.x < HX - 40) { r.passed = true; if (hero.safe <= 0) { score += 60; fx.pop('+60', HX, ground - 130, '#c6ff4d', 20); } }
      }
      if ((nextMeteor -= dt) <= 0) {
        nextMeteor = Math.max(1.1, rnd(2.2, 3.6) - t * 0.04);
        erupt = 0.5; fx.shake(5);
        meteors.push({ tx: HX + rnd(-20, 170), y: -40, warn: 0.75, vy: 260 });
      }
      for (const m of meteors) {
        if (m.warn > 0) { m.warn -= dt; continue; }
        m.vy += 900 * dt; m.y += m.vy * dt; m.tx -= speed * dt * 0.35;
        fx.spark(m.tx + rnd(-8, 8), m.y - 10, rnd(-30, 30), rnd(-80, -20), pick(['#ffb400', '#ff5a1f', '#ffe066']), rnd(3, 8), 0.35);
        if (Math.hypot(m.tx - HX, m.y - (ground - hero.y - 45)) < 42) { hurt(); m.dead = true; }
        if (m.y > ground - 6) { m.dead = true; fx.burst(m.tx, ground, ['#ffb400', '#ff3d00', '#4a2b1a'], 22, 260); fx.shake(7); env.sfx('boom'); }
      }
      if ((nextCoin -= dt) <= 0) { nextCoin = rnd(1.6, 2.8); const h = pick([50, 150, 220]); for (let i = 0; i < 3; i++) coins.push({ x: W + 40 + i * 34, y: h + (i === 1 ? 22 : 0) }); }
      for (const c of coins) {
        c.x -= speed * dt;
        if (!c.got && Math.abs(c.x - HX) < 28 && Math.abs(c.y - (hero.y + 40)) < 46) { c.got = true; score += 80; fx.pop('+80', c.x, ground - c.y - 20, '#ffd000', 20); env.sfx('good'); }
      }
      for (const [list, gone] of [[rocks, (r) => r.x < -60], [meteors, (m) => m.dead], [coins, (c) => c.got || c.x < -20]]) for (let i = list.length - 1; i >= 0; i--) if (gone(list[i])) list.splice(i, 1);
      erupt -= dt;
      if (Math.random() < dt * 14) fx.spark(rnd(0, W), ground + rnd(0, 20), rnd(-20, 20), rnd(-140, -60), pick(['#ffb400', '#ff5a1f']), rnd(1.5, 3.5), 1.4);
    },
    draw(x) {
      sky(x, H, ['#190726', '#5b1147', '#c9302c', '#ff8a2a']);
      for (let i = 0; i < 26; i++) circle(x, (i * 97) % W, (i * 53) % (H * 0.35), 1 + (i % 3 === 0 ? 0.8 : 0), '#fff8');
      glow(x, W * 0.66, ground - 260, 260, '#ff5a1f', 0.35 + Math.sin(t * 3) * 0.08);
      // El volcán, al fondo, con su penacho y ríos de lava
      const vx = W * 0.66 - ((dist * 0.03) % 40), vy = ground - 260;
      for (let i = 0; i < 9; i++) {
        const k = (t * 0.22 + i / 9) % 1;
        circle(x, vx + Math.sin(i * 7) * 26 + k * 60, vy - k * 190, 16 + k * 46, `rgba(70,40,60,${0.75 * (1 - k)})`);
      }
      if (erupt > 0) for (let i = 0; i < 6; i++) fx.spark(vx + rnd(-18, 18), vy, rnd(-130, 130), rnd(-420, -220), pick(['#ffe066', '#ff5a1f']), rnd(3, 7), 1, 700);
      poly(x, [[vx - 210, ground], [vx - 46, vy], [vx - 16, vy + 16], [vx + 8, vy - 4], [vx + 46, vy], [vx + 220, ground]], '#2a1020', '#160812', 4);
      x.lineCap = 'round';
      for (const [dx, len, w] of [[-26, 190, 11], [6, 130, 8], [30, 220, 13]]) {
        for (const [col, width] of [['#ff3d00', w], ['#ffd23f', w * 0.35]]) {
          x.strokeStyle = col; x.lineWidth = width; x.beginPath(); x.moveTo(vx + dx, vy + 8);
          x.bezierCurveTo(vx + dx - 22, vy + len * 0.35, vx + dx + 26, vy + len * 0.6, vx + dx * 2.4, vy + len + Math.sin(t * 3 + dx) * 6); x.stroke();
        }
      }
      const halo = x.createRadialGradient(vx, vy, 4, vx, vy, 110); halo.addColorStop(0, '#ffdd55cc'); halo.addColorStop(1, '#ff550000');
      x.fillStyle = halo; x.fillRect(vx - 110, vy - 110, 220, 220);
      hills(x, ground - 30, 70, dist * 0.12, '#3d1426', H);
      hills(x, ground + 6, 52, dist * 0.3 + 100, '#53202a', H);
      for (let i = 0; i < 3; i++) {
        const px = W + 60 - ((dist * 0.55 + i * 190) % (W + 140));
        x.strokeStyle = '#1d0a14'; x.lineWidth = 7; x.beginPath(); x.moveTo(px, ground); x.lineTo(px + 6, ground - 70); x.lineTo(px - 16, ground - 100); x.moveTo(px + 6, ground - 70); x.lineTo(px + 26, ground - 96); x.stroke();
      }
      box(x, -10, ground, W + 20, H - ground + 10, 0, '#4a2b1a');
      box(x, -10, ground, W + 20, 16, 0, '#7a4a2a');
      for (let i = 0; i < 9; i++) {
        const gx = W + 30 - ((dist + i * 55) % (W + 80));
        x.strokeStyle = '#ff6a1f'; x.lineWidth = 3; x.beginPath(); x.moveTo(gx, ground + 28); x.lineTo(gx + 12, ground + 46); x.lineTo(gx + 2, ground + 62); x.lineTo(gx + 16, ground + 84); x.stroke();
        circle(x, gx + 34, ground + 40 + (i % 3) * 22, 5, '#2f1a10');
      }
      for (const m of meteors) {
        if (m.warn > 0) { oval(x, m.tx - (0.75 - m.warn) * 0, ground + 6, 26, 8, `rgba(255,60,60,${0.4 + Math.sin(t * 30) * 0.3})`); text(x, '!', m.tx, ground - 24, 30, '#ffe066'); }
        else { glow(x, m.tx, m.y, 58, '#ff7a1f', 0.8); circle(x, m.tx, m.y, 17, '#ff5a1f'); circle(x, m.tx, m.y, 11, '#3b1a12'); circle(x, m.tx - 4, m.y - 3, 4, '#ffb400'); }
      }
      for (const c of coins) glow(x, c.x, ground - c.y, 30, '#ffd000', 0.45);
      for (const c of coins) { const w = Math.abs(Math.sin(t * 6 + c.x * 0.02)); oval(x, c.x, ground - c.y, 12 * w + 2, 12, '#ffd000', '#b7791f', 3); }
      for (const r of rocks) {
        const cy = ground - r.y - r.r * 0.85;
        oval(x, r.x, ground + 4, r.r, 6, '#0006');
        x.save(); x.translate(r.x, cy); x.rotate(r.rot);
        poly(x, Array.from({ length: 9 }, (_, i) => { const a = (i / 9) * Math.PI * 2; const d = r.r * (i % 2 ? 0.86 : 1.05); return [Math.cos(a) * d, Math.sin(a) * d]; }), '#6d5a66', '#241020', 3.5);
        circle(x, -r.r * 0.25, -r.r * 0.2, r.r * 0.2, '#8d7886'); circle(x, r.r * 0.3, r.r * 0.3, r.r * 0.14, '#4c3c48');
        x.restore();
      }
      oval(x, HX, ground + 4, 26 - hero.y * 0.06, 7 - hero.y * 0.015, '#0007');
      if (!(hero.safe > 0 && hero.stun <= 0 && Math.floor(t * 14) % 2)) drawChar(x, env.char, HX, ground - hero.y, 92, t, { run: hero.y === 0, air: hero.y > 0, stun: hero.stun > 0, squash: hero.squash, avatar: env.avatar });
      glow(x, lavaX, ground - 20, 130, '#ff6a00', 0.55);
      for (let i = 0; i < 9; i++) glow(x, ((i * 83 - dist * 0.4) % (W + 60) + W + 60) % (W + 60) - 30, ground + 8, 34, '#ff5a1f', 0.22 + Math.sin(t * 5 + i) * 0.1);
      // La ola de lava que te persigue
      for (const [col, extra] of [['#ff3d00', 12], ['#ff8a1f', 0], ['#ffd23f', -16]]) {
        x.fillStyle = col; x.beginPath(); x.moveTo(-10, H);
        for (let y = ground - 74; y <= H; y += 14) x.lineTo(Math.max(-8, lavaX + extra + Math.sin(y * 0.07 + t * 7) * 9 + (y - ground) * 0.05), y);
        x.lineTo(-10, H); x.fill();
      }
      if (Math.random() < 0.4) fx.spark(lavaX + rnd(-6, 6), ground - rnd(20, 70), rnd(10, 90), rnd(-90, -20), '#ffd23f', rnd(2, 5), 0.5, 400);
    }
  };
}

/* ------------------------------------------------ SALTA ENTRE NUBES */
export function saltos(env) {
  const { H, fx } = env;
  const hero = { x: W / 2, y: H - 150, vy: -640, squash: 0, dir: 1, stun: 0 };
  const pads = [{ x: W / 2, y: H - 110, type: 'base' }];
  let climbed = 0, t = 0, bonus = env.start;
  const make = (y) => {
    const roll = Math.random();
    const type = roll < 0.12 ? 'spring' : roll < 0.12 + Math.min(0.22, climbed / 40000) ? 'break' : roll < 0.3 + Math.min(0.35, climbed / 30000) ? 'move' : 'cloud';
    return { x: rnd(48, W - 48), y, type, v: pick([-1, 1]) * rnd(40, 90 + Math.min(90, climbed / 200)), star: Math.random() < 0.16 };
  };
  for (let y = H - 190; y > -40; y -= 78) pads.push(make(y));
  return {
    get score() { return bonus + climbed / 4; },
    step(dt) {
      t += dt; hero.stun -= dt; hero.squash *= Math.pow(0.001, dt);
      if (env.dir) hero.dir = env.dir;
      hero.x = (hero.x + env.dir * 290 * dt + W) % W;
      hero.vy += 1150 * dt;
      hero.y += hero.vy * dt;
      for (const p of pads) {
        if (p.type === 'move') { p.x += p.v * dt; if (p.x < 44 || p.x > W - 44) p.v *= -1; }
        if (p.broken) { p.y += 420 * dt; continue; }
        if (hero.vy > 0 && Math.abs(hero.x - p.x) < 46 && hero.y > p.y - 6 && hero.y < p.y + 20) {
          hero.vy = p.type === 'spring' ? -980 : -640; hero.squash = 0.3; hero.y = p.y - 6;
          fx.burst(p.x, p.y, ['#fff', '#dbeafe'], 8, 100, 200);
          if (p.type === 'break') { p.broken = true; fx.pop('¡Crac!', p.x, p.y - 20, '#ffd9a0', 18); }
          env.sfx(p.type === 'spring' ? 'boing' : 'hop', 3); env.buzz(10);
        }
        if (p.star && Math.hypot(hero.x - p.x, hero.y - 40 - (p.y - 34)) < 38) { p.star = false; bonus += 150; fx.pop('+150', p.x, p.y - 50, '#ffd000'); env.sfx('good'); }
      }
      const limit = H * 0.42;
      if (hero.y < limit) {
        const up = limit - hero.y;
        hero.y = limit; climbed += up;
        for (const p of pads) p.y += up;
      }
      for (let i = pads.length - 1; i >= 0; i--) if (pads[i].y > H + 40) pads.splice(i, 1);
      let top = Math.min(...pads.map((p) => p.y));
      while (top > -40) { top -= rnd(66, 84 + Math.min(28, climbed / 900)); pads.push(make(top)); }
      if (hero.y > H + 80) {
        // Te caes: un globo te rescata, sin perder nada de lo subido
        hero.y = H * 0.55; hero.vy = -760; hero.stun = 1.2;
        pads.push({ x: hero.x, y: H * 0.72, type: 'cloud' });
        fx.shake(10); fx.pop('¡Rescate!', W / 2, H * 0.5, '#ff7ac0', 30); env.sfx('bad'); env.buzz(150);
      }
    },
    draw(x) {
      const night = clamp(climbed / 14000, 0, 1);
      sky(x, H, night < 0.5 ? ['#3a86ff', '#a8dadc', '#ffe5b4'] : ['#0b0c2a', '#3a2d7a', '#ff9e7d']);
      for (let i = 0; i < 30; i++) circle(x, (i * 83) % W, (i * 71 + climbed * 0.08) % H, i % 4 ? 1 : 2, `rgba(255,255,255,${night})`);
      rays(x, W * 0.82, 70, 420, t, '#ffffff', 0.16 * (1 - night));
      glow(x, W * 0.82, 70, 110, '#fff2a8', 0.75, false);
      circle(x, W * 0.82, 70, 26, night > 0.5 ? 'rgb(232,236,255)' : 'rgb(255,226,102)');
      if (night < 0.6) ['#ff5d73', '#ffb14e', '#ffe45e', '#6fdc8c', '#5ec8ff', '#a78bfa'].forEach((c, i) => {
        x.strokeStyle = c + '55'; x.lineWidth = 9; x.beginPath(); x.arc(W * 0.1, H * 0.72 + climbed * 0.03, 250 - i * 9, Math.PI, Math.PI * 1.9); x.stroke();
      });
      for (let i = 0; i < 6; i++) cloud(x, (i * 101 + 30) % W, ((i * 167 + climbed * 0.25) % (H + 120)) - 60, 0.55, '#ffffff66');
      for (const p of pads) {
        if (p.type === 'break') { box(x, p.x - 40, p.y, 36, 16, 6, '#c89b6a', '#6b4a2a'); box(x, p.x + 4 + (p.broken ? 8 : 0), p.y + (p.broken ? 6 : 0), 36, 16, 6, '#c89b6a', '#6b4a2a'); }
        else if (p.type === 'base') box(x, p.x - 70, p.y, 140, 26, 12, '#3fa34d', '#1f5c2b');
        else {
          cloud(x, p.x, p.y + 8, 0.92, p.type === 'move' ? '#ffd6ec' : '#fff');
          if (p.type === 'spring') { x.strokeStyle = '#6b7280'; x.lineWidth = 4; x.beginPath(); for (let i = 0; i < 4; i++) x.lineTo(p.x - 12 + (i % 2) * 24, p.y - i * 5); x.stroke(); box(x, p.x - 18, p.y - 22, 36, 8, 4, '#ff4d5e', '#7f1d2b', 2); }
        }
        if (p.star) glow(x, p.x, p.y - 34, 34, '#ffd000', 0.6);
        if (p.star) star(x, p.x, p.y - 34 + Math.sin(t * 5 + p.x) * 4, 15, '#ffd000', t * 2);
      }
      drawChar(x, env.char, hero.x, hero.y, 82, t, { air: true, squash: hero.squash, dir: hero.dir, stun: hero.stun > 0, avatar: env.avatar });
      text(x, `⬆ ${Math.round(climbed / 40)} m`, 52, H - 22, 18);
    }
  };
}

/* ------------------------------------------------ VUELA COMO EL LORO */
export function loro(env) {
  const { H, fx } = env;
  const hero = { y: H * 0.45, vy: 0, stun: 0, safe: 1 };
  const gates = [];
  let t = 0, dist = 0, score = env.start, next = 0.4;
  const HX = 100;
  return {
    get score() { return score; },
    down() { hero.vy = -390; env.sfx('hop', 6); fx.burst(HX - 20, hero.y + 6, ['#fff', '#c6ff4d'], 5, 90, 100, 3); },
    step(dt) {
      t += dt; hero.stun -= dt; hero.safe -= dt;
      const speed = 150 + t * 3.2;
      dist += speed * dt;
      hero.vy = Math.min(520, hero.vy + 1150 * dt);
      hero.y += hero.vy * dt;
      if (hero.y > H - 80) { hero.y = H - 80; hero.vy = -340; }
      if (hero.y < 40) { hero.y = 40; hero.vy = 0; }
      if ((next -= speed * dt / 240) <= 0) {
        next = 1;
        const gap = Math.max(150, 220 - t * 1.6);
        gates.push({ x: W + 50, mid: rnd(gap / 2 + 50, H - 110 - gap / 2), gap, fruit: true, move: t > 18 && Math.random() < 0.35 ? rnd(30, 55) : 0, p: rnd(0, 6) });
      }
      for (const g of gates) {
        g.x -= speed * dt;
        g.y = g.mid + Math.sin(t * 2 + g.p) * g.move;
        if (hero.safe <= 0 && Math.abs(g.x - HX) < 44 && Math.abs(hero.y - g.y) > g.gap / 2 - 20) {
          hero.safe = 1.4; hero.stun = 0.8; hero.vy = hero.y > g.y ? -300 : 100;
          fx.shake(10); fx.burst(HX, hero.y, ['#ff4d5e', '#35c759', '#ffd000'], 24); fx.pop('¡Plumas!', HX + 20, hero.y - 40, '#ff4d5e'); env.sfx('bad'); env.buzz(180);
        }
        if (g.fruit && Math.hypot(g.x - HX, g.y - hero.y) < 34) { g.fruit = false; score += 100; fx.pop('+100', HX, hero.y - 44, '#ffd000'); env.sfx('good'); }
        if (!g.passed && g.x < HX - 40) { g.passed = true; if (hero.safe <= 0) { score += 120; fx.pop('+120', HX, hero.y - 40, '#c6ff4d', 20); } }
      }
      while (gates[0]?.x < -60) gates.shift();
    },
    draw(x) {
      sky(x, H, ['#0ea5e9', '#7dd3fc', '#fef3c7']);
      rays(x, W - 60, 80, 460, t, '#fff7cc', 0.2);
      glow(x, W - 60, 80, 120, '#ffe680', 0.8, false);
      circle(x, W - 60, 80, 34, 'rgb(253,224,71)');
      for (let i = 0; i < 4; i++) {
        const bx = (i * 130 + t * 34) % (W + 60) - 30, by = 130 + i * 34 + Math.sin(t * 2 + i) * 8, w = 5 + Math.sin(t * 11 + i) * 4;
        x.strokeStyle = '#1b3a5c99'; x.lineWidth = 2; x.beginPath(); x.moveTo(bx - 8, by - w); x.quadraticCurveTo(bx - 3, by - 2, bx, by); x.quadraticCurveTo(bx + 3, by - 2, bx + 8, by - w); x.stroke();
      }
      for (let i = 0; i < 4; i++) cloud(x, W + 60 - ((dist * 0.15 + i * 130) % (W + 130)), 70 + i * 46, 0.65, '#ffffffcc');
      hills(x, H - 90, 120, dist * 0.2, '#4ade80', H);
      hills(x, H - 40, 90, dist * 0.45 + 60, '#22a652', H);
      for (const g of gates) {
        for (const [from, to] of [[-20, g.y - g.gap / 2], [g.y + g.gap / 2, H]]) {
          box(x, g.x - 24, from, 48, to - from, 8, '#86b83b', '#3f5f16', 3);
          box(x, g.x - 16, from, 8, to - from, 4, '#b6dd6b');
          for (let y = from + 34; y < to - 10; y += 52) box(x, g.x - 28, y, 56, 10, 5, '#6d9a2c', '#3f5f16', 2);
        }
        for (const [y, s] of [[g.y - g.gap / 2, -1], [g.y + g.gap / 2, 1]]) for (let i = -1; i <= 1; i++) oval(x, g.x + i * 20, y + s * 4, 16, 6, '#2fae54', '#14532d', 2, i * 0.6 * s);
        if (g.fruit) { circle(x, g.x, g.y, 13, '#ff8a1f', '#9a3412'); oval(x, g.x + 6, g.y - 13, 8, 4, '#35c759', null, 0, -0.6); circle(x, g.x - 4, g.y - 4, 3, '#fff9'); }
      }
      box(x, -10, H - 46, W + 20, 60, 0, '#0e7490');
      for (let i = 0; i < 9; i++) oval(x, W + 30 - ((dist * 1.2 + i * 50) % (W + 70)), H - 36 + (i % 2) * 12, 22, 4, '#ffffff55');
      // Hojas en primer plano
      for (let i = 0; i < 9; i++) {
        const lx = W + 50 - ((dist * 1.5 + i * 64) % (W + 100));
        oval(x, lx, H - 4, 34, 11, i % 2 ? '#14803c' : '#166534', null, 0, -0.9 + (i % 3) * 0.7 + Math.sin(t * 2 + i) * 0.1);
        oval(x, lx + 26, 4, 30, 9, '#166534', null, 0, 0.8 - (i % 3) * 0.6);
      }
      x.save(); x.translate(HX, hero.y); x.rotate(clamp(hero.vy / 900, -0.35, 0.5));
      const flap = Math.sin(t * (hero.vy < 0 ? 28 : 12));
      oval(x, -30, 4, 20, 8, '#2e9bff', '#1b1035', 2.5, 0.3);
      oval(x, -4, 4, 26, 19, '#35c759', '#1b1035');
      oval(x, -12, -2 + flap * 10, 18, 9, '#ffd000', '#1b1035', 3, -0.5 - flap * 0.6);
      x.translate(16, -14);
      drawHead(x, env.char, 19, t, { avatar: env.avatar, stun: hero.stun > 0 });
      x.restore();
    }
  };
}
