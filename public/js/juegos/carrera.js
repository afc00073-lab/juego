// Coches locos: carretera en perspectiva. Chocar te hace trompear, pero nunca pierdes puntos.
import { W, rnd, pick, clamp, lerp, circle, oval, box, poly, text, sky, cloud, hills, palm, star, glow, rays } from './kit.js';
import { drawHead } from './chars.js';

const PAINT = ['#2e9bff', '#35c759', '#ffc400', '#b45cff', '#ff8a1f', '#17c3b2'];

function car(x, cx, cy, s, color, t) {
  oval(x, cx, cy + 2 * s, 46 * s, 11 * s, '#0006');
  for (const side of [-1, 1]) {
    box(x, cx + side * 40 * s - 9 * s, cy - 24 * s, 18 * s, 28 * s, 6 * s, '#17121f');
    box(x, cx + side * 40 * s - 4 * s, cy - 20 * s + ((t * 90) % 14) * s, 8 * s, 3 * s, 1, '#555');
  }
  box(x, cx - 36 * s, cy - 40 * s, 72 * s, 36 * s, 14 * s, color, '#1b1035', 3 * s);
  poly(x, [[cx - 24 * s, cy - 40 * s], [cx - 16 * s, cy - 66 * s], [cx + 16 * s, cy - 66 * s], [cx + 24 * s, cy - 40 * s]], color, '#1b1035', 3 * s);
  poly(x, [[cx - 18 * s, cy - 42 * s], [cx - 12 * s, cy - 60 * s], [cx + 12 * s, cy - 60 * s], [cx + 18 * s, cy - 42 * s]], '#bfe9ff');
  for (const side of [-1, 1]) oval(x, cx + side * 24 * s, cy - 24 * s, 7 * s, 5 * s, '#ff2d3f', '#fff8', 1.5 * s);
  box(x, cx - 11 * s, cy - 18 * s, 22 * s, 9 * s, 2 * s, '#fff');
  box(x, cx - 30 * s, cy - 37 * s, 60 * s, 5 * s, 2 * s, '#ffffff55');
}

export function coches(env) {
  const { H, fx } = env;
  const horizon = H * 0.3;
  const me = { lane: 1, x: 0, spin: 0, safe: 0, turbo: 0 };
  const things = [];
  let t = 0, dist = 0, score = env.start, speed = 0, next = 0.6, curve = 0, goal = 0, tiltUsed = false;
  const half = (k) => 14 + k * 190; // media anchura de la carretera según la cercanía
  const at = (k, lane) => ({ y: horizon + (H - horizon) * k, x: W / 2 + curve * (1 - k) ** 2 * 150 + lane * half(k) * 0.62 });

  return {
    get score() { return score; },
    down(px) { me.lane = clamp(me.lane + (px < W / 2 ? -1 : 1), 0, 2); env.sfx('hop', 2); },
    step(dt) {
      t += dt;
      if (Math.abs(env.tilt) > 14) { me.lane = env.tilt < 0 ? 0 : 2; tiltUsed = true; } else if (tiltUsed) { me.lane = 1; tiltUsed = false; }
      me.spin = Math.max(0, me.spin - dt);
      me.safe = Math.max(0, me.safe - dt);
      me.turbo = Math.max(0, me.turbo - dt);
      const top = 0.55 + Math.min(1.1, t * 0.028) + (me.turbo ? 0.7 : 0);
      speed = lerp(speed, me.spin ? 0.18 : top, dt * (me.spin ? 6 : 1.4));
      dist += speed * dt;
      score += speed * dt * 260;
      if (Math.random() < dt * 0.35) goal = rnd(-1, 1);
      curve = lerp(curve, goal, dt * 0.7);
      me.x = lerp(me.x, me.lane - 1, Math.min(1, dt * 12));
      next -= dt * speed;
      if (next <= 0) {
        next = Math.max(0.22, 0.6 - t * 0.008);
        const roll = Math.random();
        const lane = Math.floor(rnd(0, 3));
        if (roll < 0.16) things.push({ type: 'star', lane, z: 0 });
        else if (roll < 0.23) things.push({ type: 'turbo', lane, z: 0 });
        else {
          things.push({ type: 'car', lane, z: 0, color: pick(PAINT) });
          if (t > 12 && Math.random() < 0.35) things.push({ type: pick(['car', 'oil']), lane: (lane + 1 + Math.floor(rnd(0, 2))) % 3, z: -0.04, color: pick(PAINT) });
        }
      }
      const mine = 0.8;
      for (const o of things) {
        o.z += dt * speed * (0.12 + Math.max(0, o.z) * 0.95);
        if (!o.done && o.z > mine - 0.07 && o.z < mine + 0.05 && Math.abs(o.lane - 1 - me.x) < 0.55) {
          o.done = true;
          const p = at(mine, o.lane - 1);
          if (o.type === 'star') { score += 250; o.gone = true; fx.pop('+250', p.x, p.y - 60, '#ffd000'); fx.burst(p.x, p.y - 30, ['#ffd000', '#fff'], 18); env.sfx('good'); }
          else if (o.type === 'turbo') { me.turbo = 3; o.gone = true; fx.pop('¡TURBO!', W / 2, H * 0.45, '#5ef3ff', 36); env.sfx('win'); }
          else if (!me.safe && !me.turbo) { me.spin = 1; me.safe = 2.2; fx.shake(14); fx.burst(p.x, p.y - 40, ['#ffb400', '#ff4d5e', '#666'], 30, 300); fx.pop('¡CRAC!', p.x, p.y - 90, '#ff4d5e', 34); env.buzz(250); env.sfx('boom'); }
        }
      }
      for (let i = things.length - 1; i >= 0; i--) if (things[i].gone || things[i].z > 1.25) things.splice(i, 1);
    },
    draw(x) {
      sky(x, horizon + 10, ['#3a86ff', '#ffc6a5']);
      const sx = W * 0.76 - curve * 30;
      rays(x, sx, horizon - 44, 220, t, '#fff3b0', 0.22);
      glow(x, sx, horizon - 44, 100, '#ffcc55', 0.7, false);
      circle(x, sx, horizon - 44, 30, 'rgb(255,224,102)');
      // Montañas nevadas
      for (let i = -1; i < 5; i++) {
        const mx = i * 100 + 20 - curve * 45, mh = 62 + (i & 1) * 30;
        poly(x, [[mx - 80, horizon + 8], [mx, horizon - mh], [mx + 80, horizon + 8]], '#6d78c9');
        poly(x, [[mx - 22, horizon - mh + 24], [mx, horizon - mh], [mx + 22, horizon - mh + 24], [mx + 8, horizon - mh + 19], [mx - 2, horizon - mh + 28], [mx - 12, horizon - mh + 19]], '#f4f7ff');
      }
      for (let i = 0; i < 4; i++) cloud(x, ((i * 130 - curve * 40 + t * 8) % (W + 100)) - 40, 46 + (i % 2) * 34, 0.7);
      hills(x, horizon + 6, 56, -curve * 60, '#5aa9e6', horizon + 8);
      hills(x, horizon + 8, 34, 90 - curve * 110, '#3fa34d', horizon + 10);
      for (let y = horizon; y < H; y += 4) {
        const k = (y - horizon) / (H - horizon);
        const k2 = (y + 4 - horizon) / (H - horizon);
        const band = Math.floor(dist * 9 + 2.4 / (k + 0.12)) % 2;
        x.fillStyle = band ? '#56b847' : '#4aa83d'; x.fillRect(0, y, W, 5);
        const c1 = at(k, 0).x, c2 = at(k2, 0).x;
        poly(x, [[c1 - half(k) * 1.12, y], [c1 + half(k) * 1.12, y], [c2 + half(k2) * 1.12, y + 5], [c2 - half(k2) * 1.12, y + 5]], band ? '#e8404c' : '#fff');
        poly(x, [[c1 - half(k), y], [c1 + half(k), y], [c2 + half(k2), y + 5], [c2 - half(k2), y + 5]], band ? '#565b6e' : '#4e5366');
        if (band) for (const l of [-0.31, 0.31]) x.fillStyle = '#fff', x.fillRect(c1 + half(k) * l * 1.0 - 1 - k * 3, y, 2 + k * 5, 5);
      }
      for (let i = 0; i < 6; i++) {
        const z = (dist * 0.55 + i / 6) % 1;
        const k = z * z;
        const side = i % 2 ? 1 : -1;
        const p = at(k, 0);
        if (k > 0.02) palm(x, p.x + side * half(k) * 1.5, p.y, 30 + k * 190, side * 5);
      }
      // Niebla del horizonte, gradas y banderines
      const haze = x.createLinearGradient(0, horizon, 0, horizon + 60);
      haze.addColorStop(0, '#ffd9c0cc'); haze.addColorStop(1, '#ffd9c000');
      x.fillStyle = haze; x.fillRect(0, horizon, W, 60);
      for (let i = 0; i < 9; i++) {
        const z = (dist * 0.55 + i / 9 + 0.05) % 1, k = z * z, side = i % 2 ? -1 : 1, p = at(k, 0), s = 4 + k * 46;
        if (k < 0.03) continue;
        const fx0 = p.x + side * half(k) * 1.24;
        x.fillStyle = '#e8ecff'; x.fillRect(fx0 - s * 0.05, p.y - s * 1.7, s * 0.1, s * 1.7);
        poly(x, [[fx0, p.y - s * 1.7], [fx0 + side * s * 0.8, p.y - s * 1.45 + Math.sin(t * 9 + i) * s * 0.1], [fx0, p.y - s * 1.2]], PAINT[i % PAINT.length]);
      }
      const all = [...things].sort((a, b) => a.z - b.z);
      const drawThing = (o) => {
        const k = Math.max(0.02, o.z);
        const p = at(k, o.lane - 1);
        const s = 0.14 + k * 1.05;
        if (o.type === 'car') car(x, p.x, p.y, s, o.color, t);
        else if (o.type === 'oil') oval(x, p.x, p.y, 44 * s, 14 * s, '#15101f', '#7b6cff88', 3 * s);
        else if (o.type === 'star') { glow(x, p.x, p.y - 34 * s, 56 * s, '#ffd000', 0.7); star(x, p.x, p.y - 34 * s, 26 * s, '#ffd000', t * 3); }
        else { box(x, p.x - 34 * s, p.y - 16 * s, 68 * s, 24 * s, 6 * s, '#12d6ff', '#fff', 2 * s); text(x, '»»', p.x, p.y - 4 * s, 20 * s, '#fff', null); }
      };
      all.filter((o) => o.z <= 0.8).forEach(drawThing);
      if (me.turbo) {
        x.strokeStyle = '#ffffffaa'; x.lineWidth = 2;
        for (let i = 0; i < 16; i++) {
          const a = i * 2.4 + Math.floor(t * 20), r = 150 + ((i * 37 + t * 900) % 180);
          x.beginPath(); x.moveTo(W / 2 + Math.cos(a) * r, H * 0.55 + Math.sin(a) * r); x.lineTo(W / 2 + Math.cos(a) * (r + 60), H * 0.55 + Math.sin(a) * (r + 60)); x.stroke();
        }
      }
      const p = at(0.8, me.x);
      glow(x, p.x, p.y - 20, 80, me.turbo ? '#33ddff' : '#ff5577', me.turbo ? 0.6 : 0.22);
      x.save();
      x.translate(p.x, p.y);
      if (me.spin) x.rotate((1 - me.spin) * Math.PI * 4);
      else x.rotate((me.lane - 1 - me.x) * 0.25);
      if (me.turbo) for (let i = 0; i < 3; i++) env.fx.spark(p.x + rnd(-18, 18), p.y, rnd(-20, 20), rnd(120, 260), pick(['#ffb400', '#ff4d5e', '#5ef3ff']), rnd(3, 8), 0.3);
      if (!(me.safe && !me.spin && Math.floor(t * 12) % 2)) {
        car(x, 0, 0, 1.1, '#ff3b5c', t);
        x.translate(0, -84);
        drawHead(x, env.char, 19, t, { avatar: env.avatar, stun: me.spin > 0 });
      }
      x.restore();
      all.filter((o) => o.z > 0.8).forEach(drawThing);
      text(x, `${Math.round(speed * 170)} km/h`, W - 62, H - 24, 20, '#ffd000');
    }
  };
}
