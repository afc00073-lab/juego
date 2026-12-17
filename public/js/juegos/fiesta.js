// Globo, tira y afloja y coctelera.
import { W, rnd, pick, clamp, lerp, circle, oval, box, poly, text, sky, cloud, hills, star, TAU, glow, rays } from './kit.js';
import { drawChar, CHARS } from './chars.js';

/* ------------------------------------------------ GLOBO */
export function globo(env) {
  const { H, fx } = env;
  const flying = [];
  let t = 0, score = env.start, size = 0, limit = rnd(55, 140), popped = false, hue = 330, holding = false;
  return {
    get score() { return score; },
    down() { holding = true; },
    up() {
      holding = false;
      if (size > 8) {
        const pts = Math.round(size * size / 22) + 10;
        score += pts;
        flying.push({ x: W / 2, y: H * 0.44, r: 30 + size * 0.8, hue, vy: -40 });
        fx.pop(`¡Guardado! +${pts}`, W / 2, H * 0.3, '#c6ff4d', 28); env.sfx('good'); env.buzz(25);
        limit = rnd(55, 140); hue = rnd(0, 360);
      }
      size = 0; popped = false;
    },
    step(dt) {
      t += dt;
      if (holding && !popped) {
        size += dt * (58 + t);
        if (size >= limit) {
          fx.burst(W / 2, H * 0.44, [`hsl(${hue} 85% 58%)`, '#fff'], 60, 460, 500, 8); fx.shake(16); fx.pop('💥 ¡PUM!', W / 2, H * 0.4, '#ff4d5e', 48);
          env.sfx('boom'); env.buzz(300); size = 0; popped = true; limit = rnd(55, 140);
        }
      }
      for (const b of flying) { b.vy -= 60 * dt; b.y += b.vy * dt; b.x += Math.sin(t * 3 + b.hue) * 30 * dt; b.r *= 1 - dt * 0.2; }
      for (let i = flying.length - 1; i >= 0; i--) if (flying[i].y < -120) flying.splice(i, 1);
    },
    draw(x) {
      sky(x, H, ['#4cc9f0', '#bde0fe', '#fff1e6']);
      rays(x, W - 50, 90, 460, t, '#ffffff', 0.16);
      glow(x, W - 50, 90, 110, '#fff0a0', 0.8, false);
      for (let i = 0; i < 4; i++) cloud(x, (i * 120 + t * 14) % (W + 100) - 40, 110 + i * 60, 0.75);
      hills(x, H - 60, 60, 30, '#6ccf6c', H);
      const balloon = (cx, cy, r, h, face) => {
        x.strokeStyle = '#555'; x.lineWidth = 2; x.beginPath(); x.moveTo(cx, cy + r); x.quadraticCurveTo(cx + 16, cy + r + 34, cx - 6, cy + r + 66); x.stroke();
        glow(x, cx, cy, r * 1.7, '#ffffff', 0.18);
        const skin = x.createRadialGradient(cx - r * 0.35, cy - r * 0.4, r * 0.1, cx, cy, r * 1.1);
        skin.addColorStop(0, `hsl(${h} 100% 80%)`); skin.addColorStop(0.45, `hsl(${h} 85% 58%)`); skin.addColorStop(1, `hsl(${h} 80% 34%)`);
        oval(x, cx, cy, r * 0.86, r, skin, `hsl(${h} 80% 30%)`, 3);
        poly(x, [[cx - 8, cy + r + 9], [cx + 8, cy + r + 9], [cx, cy + r - 3]], `hsl(${h} 80% 45%)`);
        oval(x, cx - r * 0.35, cy - r * 0.42, r * 0.15, r * 0.27, '#fff8', null, 0, 0.5);
        if (face) {
          const fear = clamp(size / 130, 0, 1);
          for (const s of [-1, 1]) { circle(x, cx + s * r * 0.28, cy - r * 0.08, r * (0.1 + fear * 0.07), '#fff'); circle(x, cx + s * r * 0.28, cy - r * 0.08, r * 0.05, '#1b1035'); }
          if (fear > 0.45) oval(x, cx, cy + r * 0.36, r * 0.14, r * 0.14 * (1 + fear), '#1b1035');
          else { x.strokeStyle = '#1b1035'; x.lineWidth = 3; x.beginPath(); x.arc(cx, cy + r * 0.2, r * 0.24, 0.2, Math.PI - 0.2); x.stroke(); }
        }
      };
      for (const b of flying) balloon(b.x, b.y, b.r, b.hue);
      const r = 30 + size * 0.95;
      const tremble = size > 55 ? rnd(-1, 1) * (size - 55) * 0.07 : 0;
      if (!popped) balloon(W / 2 + tremble, H * 0.44, r, lerp(hue, 0, clamp((size - 60) / 90, 0, 1)), true);
      drawChar(x, env.char, W / 2 - 100, H - 56, 112, t, { stun: popped, squash: holding && !popped ? Math.sin(t * 14) * 0.08 : 0, avatar: env.avatar });
      box(x, W / 2 - 46, H - 100, 30, 44, 8, '#e5383b', '#1b1035');
      box(x, W / 2 - 36, H - 128 + (holding && !popped ? Math.abs(Math.sin(t * 14)) * 24 : 0), 10, 30, 4, '#888');
      x.strokeStyle = '#333'; x.lineWidth = 5; x.beginPath(); x.moveTo(W / 2 - 24, H - 90); x.quadraticCurveTo(W / 2 + 40, H - 80, W / 2, popped ? H - 96 : H * 0.44 + r + 8); x.stroke();
      text(x, size > 8 ? `+${Math.round(size * size / 22) + 10}` : 'Mantén pulsado y suelta a tiempo', W / 2, H - 28, size > 8 ? 30 : 17);
    }
  };
}

/* ------------------------------------------------ TIRA Y AFLOJA */
export function tira(env) {
  const { H, fx } = env;
  let t = 0, score = env.start, last = null, kick = 0, rate = 0;
  return {
    get score() { return score; },
    down(px) {
      const side = px < W / 2 ? 0 : 1;
      if (side === last) { fx.pop('¡El otro!', px, H - 190, '#ff4d5e', 20); return; }
      last = side; score += 25; kick = 1; rate = Math.min(1, rate + 0.14);
      fx.burst(px, H - 110, ['#c6ff4d', '#fff'], 8, 160); env.buzz(8); env.sfx('hop', rate * 8);
    },
    step(dt) { t += dt; kick = Math.max(0, kick - dt * 6); rate = Math.max(0, rate - dt * 0.5); },
    draw(x) {
      sky(x, H, ['#ff9e6d', '#ffd6a5', '#bde0fe']);
      rays(x, W / 2, H * 0.34, 460, t, '#fff0c0', 0.25);
      glow(x, W / 2, H * 0.34, 150, '#ffd166', 0.8, false);
      circle(x, W / 2, H * 0.34, 44, 'rgb(255,221,102)');
      for (let i = 0; i < 3; i++) cloud(x, (i * 150 + t * 10) % (W + 100) - 40, 90 + i * 48, 0.6, '#fff1e0');
      hills(x, H * 0.55, 70, 40, '#57b85f', H);
      for (let i = 0; i < 13; i++) {
        const fx0 = i * 30, fy = 66 + Math.sin((i / 12) * Math.PI) * 22;
        poly(x, [[fx0, fy], [fx0 + 22, fy], [fx0 + 11, fy + 22 + Math.sin(t * 5 + i) * 3]], ['#ff4d6d', '#ffd000', '#2e9bff', '#35c759'][i % 4]);
      }
      const ground = H * 0.56;
      oval(x, W * 0.66, ground + 14, 70, 20, '#7a4a2a'); oval(x, W * 0.66, ground + 10, 58, 14, '#4a2b1a');
      const rope = ground - 40;
      for (let i = 0; i < W; i += 12) oval(x, i, rope + Math.sin(i * 0.05 + t * 30) * rate * 4, 9, 5, i % 24 ? '#c8975a' : '#9a6b35');
      circle(x, W * 0.62 - kick * 10, rope, 9, '#ff4d5e', '#fff');
      drawChar(x, env.char, 92 - kick * 8, ground + 6, 120, t, { arms: 'pull', run: rate > 0.2, stun: false, avatar: env.avatar });
      drawChar(x, CHARS[6].id, W - 46 - kick * 8, ground + 6, 104, t + 2, { arms: 'pull', dir: -1, run: rate > 0.2 });
      box(x, 30, H * 0.64, W - 60, 22, 11, '#0004'); box(x, 30, H * 0.64, (W - 60) * rate, 22, 11, `hsl(${rate * 110} 85% 50%)`);
      text(x, rate > 0.75 ? '🔥 ¡A TOPE!' : 'Fuerza', W / 2, H * 0.64 + 11, 16);
      const next = last === 0 ? 1 : 0;
      for (const side of [0, 1]) {
        const on = side === next;
        box(x, side * (W / 2) + 10, H - 170 + (on ? 0 : 6), W / 2 - 20, 140, 26, on ? '#c6ff4d' : '#ffffff66', '#1b1035', 4);
        const cx = side * (W / 2) + W / 4, cy = H - 100 + (on ? Math.sin(t * 14) * 5 : 6), d = side ? 1 : -1;
        poly(x, [[cx + d * 40, cy], [cx - d * 4, cy - 36], [cx - d * 4, cy - 15], [cx - d * 38, cy - 15], [cx - d * 38, cy + 15], [cx - d * 4, cy + 15], [cx - d * 4, cy + 36]], '#1b1035');
      }
    }
  };
}

/* ------------------------------------------------ COCTELERA */
export function agitar(env) {
  const { H, fx } = env;
  const bubbles = [];
  let t = 0, score = env.start, fizz = 0, slosh = 0, vs = 0;
  return {
    get score() { return score; },
    shake(force) {
      if (force < 6) return;
      score += Math.min(30, force * 0.8); fizz = Math.min(1.4, fizz + force / 80); vs += (Math.random() - 0.5) * force * 1.4;
      if (force > 20) { fx.burst(W / 2 + rnd(-60, 60), H * 0.25, ['#fff', '#ff7ac0', '#ffd000'], 6, 200); fx.shake(5); }
    },
    step(dt) {
      t += dt; fizz *= Math.pow(0.25, dt);
      vs += -slosh * 60 * dt; vs *= Math.pow(0.15, dt); slosh += vs * dt;
      if (Math.random() < fizz * 0.9) bubbles.push({ x: rnd(-60, 60), y: 0, r: rnd(3, 9), v: rnd(60, 160) });
      for (const b of bubbles) b.y += b.v * dt;
      for (let i = bubbles.length - 1; i >= 0; i--) if (bubbles[i].y > 220) bubbles.splice(i, 1);
    },
    draw(x) {
      sky(x, H, ['#1a1040', '#4a1d6e', '#b5179e']);
      for (let i = 0; i < 9; i++) circle(x, (i * 83) % W, 90 + (i * 61) % (H * 0.6), 26 + fizz * 14, `hsl(${(i * 47 + t * 120) % 360} 90% 60% / ${0.12 + fizz * 0.15})`);
      for (let i = 0; i < 4; i++) {
        const a = Math.sin(t * (1 + i * 0.23) + i * 2) * 0.6;
        x.save(); x.translate(45 + i * 90, -10); x.rotate(a);
        const g = x.createLinearGradient(0, 0, 0, H * 0.85);
        g.addColorStop(0, `hsl(${(i * 90 + t * 60) % 360} 100% 70% / 0.45)`); g.addColorStop(1, 'hsl(0 0% 100% / 0)');
        x.fillStyle = g; x.beginPath(); x.moveTo(-8, 0); x.lineTo(8, 0); x.lineTo(62, H * 0.85); x.lineTo(-62, H * 0.85); x.fill();
        x.restore();
      }
      glow(x, W / 2, H * 0.5, 210, '#ff4d8d', 0.25 + fizz * 0.3);
      const level = clamp(score / 2600, 0.12, 1);
      x.save(); x.translate(W / 2 + Math.sin(t * 50) * fizz * 12, H * 0.5); x.rotate(Math.sin(t * 37) * fizz * 0.18);
      const shape = () => { x.beginPath(); x.moveTo(-92, -140); x.lineTo(92, -140); x.lineTo(64, 120); x.quadraticCurveTo(0, 150, -64, 120); x.closePath(); };
      shape(); x.fillStyle = '#ffffff22'; x.fill();
      x.save(); shape(); x.clip();
      const top = 130 - level * 260;
      for (const [off, col] of [[0, '#ff4d8d'], [16, '#ff8a3d'], [44, '#ffd23f']]) {
        x.fillStyle = col; x.beginPath(); x.moveTo(-100, 170);
        for (let i = -100; i <= 100; i += 10) x.lineTo(i, top + off + (i / 100) * slosh * 0.5 + Math.sin(i * 0.05 + t * 9) * (3 + fizz * 12));
        x.lineTo(100, 170); x.fill();
      }
      for (const b of bubbles) if (130 - b.y > top) circle(x, b.x, 130 - b.y, b.r, '#ffffff99');
      x.restore();
      shape(); x.strokeStyle = '#fff'; x.lineWidth = 6; x.stroke();
      box(x, -66, -118, 14, 200, 7, '#ffffff44');
      poly(x, [[40, -200], [52, -198], [14, 60], [2, 58]], '#35c759', '#14532d', 2);
      circle(x, -86, -142, 30, '#ffd60a', '#b08900'); for (let i = 0; i < 6; i++) poly(x, [[-86, -142], [-86 + Math.cos(i) * 24, -142 + Math.sin(i) * 24]], null, '#fff', 2);
      x.restore();
      drawChar(x, env.char, 58, H - 22, 96, t, { arms: 'up', run: fizz > 0.2, avatar: env.avatar });
      text(x, fizz < 0.15 ? '📳 ¡AGITA EL MÓVIL!' : fizz > 0.9 ? '¡¡BRUTAL!!' : '¡Más fuerte!', W / 2, H - 150, 26, '#ffd000');
    }
  };
}
