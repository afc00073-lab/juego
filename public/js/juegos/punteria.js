// Canasta y torre de cajas: con gravedad, rebotes y piezas que se caen.
import { W, rnd, clamp, lerp, circle, oval, box, poly, text, sky, cloud, coconut, star, glow, rays } from './kit.js';
import { drawChar } from './chars.js';

/* ------------------------------------------------ CANASTA */
export function canasta(env) {
  const { H, fx } = env;
  const hoop = { x: W / 2, y: H * 0.27, half: 37, dir: 1 };
  const balls = [];
  let t = 0, score = env.start, cool = 0, streak = 0, from = null, aim = null;
  const home = { x: W / 2, y: H - 130 };
  return {
    get score() { return score; },
    down(px, py) { from = [px, py]; aim = [px, py]; },
    move(px, py) { if (from) aim = [px, py]; },
    up(px, py) {
      if (!from || cool > 0) { from = null; return; }
      const dx = px - from[0], dy = from[1] - py;
      from = null;
      if (dy < 30) return;
      cool = 0.45;
      balls.push({ x: home.x, y: home.y, vx: clamp(dx * 2.1, -330, 330), vy: -clamp(dy * 3.1 + H * 0.45, H * 0.9, H * 1.5), r: 21, rot: 0 });
      env.sfx('hop', 4);
    },
    step(dt) {
      t += dt; cool -= dt;
      if (t > 10) { hoop.x += hoop.dir * Math.min(130, (t - 10) * 5) * dt; if (hoop.x < 62 || hoop.x > W - 62) { hoop.dir *= -1; hoop.x = clamp(hoop.x, 62, W - 62); } }
      for (const b of balls) {
        for (let s = 0; s < 4; s++) {
          const d = dt / 4;
          const oldY = b.y;
          b.vy += H * 1.45 * d; b.x += b.vx * d; b.y += b.vy * d; b.rot += b.vx * d * 0.03;
          if (b.x < b.r || b.x > W - b.r) { b.vx *= -0.7; b.x = clamp(b.x, b.r, W - b.r); }
          for (const rx of [hoop.x - hoop.half, hoop.x + hoop.half]) {
            const dist = Math.hypot(b.x - rx, b.y - hoop.y);
            if (dist < b.r + 4 && dist > 0) {
              const nx = (b.x - rx) / dist, ny = (b.y - hoop.y) / dist;
              const dot = b.vx * nx + b.vy * ny;
              if (dot < 0) { b.vx -= 1.6 * dot * nx; b.vy -= 1.6 * dot * ny; b.touched = true; env.sfx('hop', 1); env.buzz(10); }
              b.x = rx + nx * (b.r + 4); b.y = hoop.y + ny * (b.r + 4);
            }
          }
          if (!b.in && b.vy > 0 && oldY <= hoop.y && b.y > hoop.y && Math.abs(b.x - hoop.x) < hoop.half - 6) {
            b.in = true; streak++;
            const pts = (b.touched ? 150 : 250) + Math.min(streak - 1, 8) * 50;
            score += pts;
            fx.pop(b.touched ? `+${pts}` : `¡LIMPIA! +${pts}`, hoop.x, hoop.y - 40, '#ffd000', 28);
            home.x = rnd(70, W - 70); // cada canasta cambia el sitio del tiro: hay que apuntar
            fx.burst(hoop.x, hoop.y + 20, ['#ffd000', '#fff', '#ff7ac0'], 26, 240); fx.shake(6); env.sfx('good'); env.buzz(40);
          }
        }
        if (b.y > H + 60) { b.dead = true; if (!b.in) streak = 0; }
      }
      for (let i = balls.length - 1; i >= 0; i--) if (balls[i].dead) balls.splice(i, 1);
    },
    draw(x) {
      sky(x, H, ['#2d1b69', '#6a3fb5', '#e56b6f']);
      for (let i = 0; i < 60; i++) { const bx = (i * 41) % W, by = H * 0.4 + (i % 5) * 22; circle(x, bx, by + Math.abs(Math.sin(t * 5 + i)) * -4, 9, ['#ffd9b8', '#c68b59', '#8d5524'][i % 3]); box(x, bx - 10, by + 7, 20, 16, 6, ['#ff5d8f', '#2e9bff', '#ffc400', '#35c759'][i % 4]); }
      for (const [lx, s] of [[30, 1], [W - 30, -1]]) {
        const sweep = Math.sin(t * 0.9 * s) * 60;
        const g = x.createLinearGradient(lx, 0, lx + s * 140 + sweep, H * 0.66);
        g.addColorStop(0, '#fff6d566'); g.addColorStop(1, '#fff6d500');
        x.fillStyle = g; x.beginPath(); x.moveTo(lx, 0); x.lineTo(lx + s * 90 + sweep, H * 0.66); x.lineTo(lx + s * 200 + sweep, H * 0.66); x.fill();
        glow(x, lx, 6, 46, '#fff2c0', 0.9);
      }
      for (let i = 0; i < 6; i++) if (Math.sin(t * 7 + i * 13) > 0.96) glow(x, (i * 67 + 25) % W, H * 0.4 + (i % 4) * 22, 26, '#ffffff', 1);
      poly(x, [[0, H * 0.66], [W, H * 0.66], [W, H], [0, H]], '#d98e4a');
      glow(x, hoop.x, H * 0.8, 170, '#ffdca0', 0.35);
      for (let i = -3; i <= 3; i++) poly(x, [[W / 2 + i * 34, H * 0.66], [W / 2 + i * 120, H]], null, '#b9702f', 2);
      oval(x, W / 2, H * 0.78, 110, 34, null, '#fff9', 4);
      box(x, hoop.x - 6, hoop.y - 20, 12, H * 0.45, 4, '#555a70');
      box(x, hoop.x - 66, hoop.y - 92, 132, 90, 8, '#f8fbffdd', '#1b1035', 4);
      box(x, hoop.x - 24, hoop.y - 48, 48, 36, 3, null, '#ff4d5e', 4);
      const front = () => {
        x.strokeStyle = '#ffffffcc'; x.lineWidth = 1.8;
        for (let i = 0; i <= 6; i++) { const a = hoop.x - hoop.half + (i * hoop.half) / 3; x.beginPath(); x.moveTo(a, hoop.y + 4); x.lineTo(lerp(a, hoop.x, 0.45), hoop.y + 46); x.stroke(); }
        for (const [y, w] of [[18, 0.82], [32, 0.68]]) oval(x, hoop.x, hoop.y + y, hoop.half * w, 4, null, '#ffffffaa', 1.5);
        box(x, hoop.x - hoop.half - 4, hoop.y - 4, hoop.half * 2 + 8, 9, 4, '#ff6a00', '#7a2e00', 2);
      };
      const ball = (b) => {
        x.save(); x.translate(b.x, b.y); x.rotate(b.rot);
        circle(x, 0, 0, b.r, '#f97316', '#431407', 2.5);
        x.strokeStyle = '#431407'; x.lineWidth = 2; x.beginPath(); x.moveTo(-b.r, 0); x.lineTo(b.r, 0); x.moveTo(0, -b.r); x.lineTo(0, b.r); x.stroke();
        for (const s of [-1, 1]) { x.beginPath(); x.arc(s * b.r * 1.35, 0, b.r, s > 0 ? 2.35 : -0.8, s > 0 ? 3.95 : 0.8); x.stroke(); }
        circle(x, -7, -8, 5, '#fff5');
        x.restore();
      };
      for (const b of balls) if (streak > 1) glow(x, b.x, b.y, 46, '#ff7a1f', 0.7);
      balls.filter((b) => !b.in).forEach(ball);
      balls.filter((b) => b.in).forEach(ball);
      front();
      drawChar(x, env.char, home.x < W / 2 ? home.x + 74 : home.x - 74, H - 46, 104, t, { arms: cool > 0.15 ? 'up' : undefined, avatar: env.avatar });
      if (cool <= 0) { oval(x, home.x, home.y + 26, 20, 5, '#0004'); ball({ x: home.x, y: home.y, r: 21, rot: 0 }); }
      if (from && aim) { x.setLineDash([6, 8]); poly(x, [[home.x, home.y], [home.x + (aim[0] - from[0]) * 0.6, home.y - Math.max(0, from[1] - aim[1]) * 0.6]], null, '#fff', 4); x.setLineDash([]); }
      if (streak > 1) text(x, `🔥 Racha ×${streak}`, W / 2, 96, 24, '#ffd000');
    }
  };
}

/* ------------------------------------------------ TORRE */
export function torre(env) {
  const { H, fx } = env;
  const BH = 34;
  const base = H - 70;
  let blocks = [{ x: W / 2, w: 170, hue: 30 }];
  const scraps = [];
  let t = 0, score = env.start, cam = 0, swing = 0, speed = 1.7, falling = null, wobble = 0, floors = 0;
  const moving = { x: W / 2, w: 170 };
  const topY = (i) => base - i * BH + cam;
  const crate = (x, cx, y, w, hue, tilt = 0) => {
    x.save(); x.translate(cx, y + BH / 2); x.rotate(tilt);
    box(x, -w / 2, -BH / 2, w, BH, 5, `hsl(${hue} 68% 48%)`, `hsl(${hue} 70% 24%)`, 3);
    box(x, -w / 2 + 4, -BH / 2 + 4, Math.max(0, w - 8), 6, 3, '#ffffff55');
    if (w > 46) for (const s of [-1, 1]) coconut(x, s * (w / 2 - 17), 4, 8, s);
    x.restore();
  };
  return {
    get score() { return score; },
    down() { if (!falling) { falling = { x: moving.x, w: moving.w, y: 118, vy: 0 }; env.sfx('hop', 1); } },
    step(dt) {
      t += dt; wobble *= Math.pow(0.02, dt);
      swing += dt * speed;
      moving.x = W / 2 + Math.sin(swing) * (W / 2 - moving.w / 2 - 6);
      cam = lerp(cam, Math.max(0, blocks.length - 7) * BH, Math.min(1, dt * 5));
      if (falling) {
        falling.vy += 2200 * dt; falling.y += falling.vy * dt;
        const land = topY(blocks.length);
        if (falling.y >= land) {
          const top = blocks.at(-1);
          const left = Math.max(falling.x - falling.w / 2, top.x - top.w / 2);
          const right = Math.min(falling.x + falling.w / 2, top.x + top.w / 2);
          const over = right - left;
          const hue = (30 + blocks.length * 17) % 360;
          if (over <= 8) {
            scraps.push({ x: falling.x, y: land, w: falling.w, hue, vx: Math.sign(falling.x - top.x) * 90, vy: -150, a: 0, va: Math.sign(falling.x - top.x) * 4 });
            fx.shake(10); fx.pop('¡Fuera!', falling.x, land - 20, '#ff4d5e'); env.sfx('bad'); env.buzz(150);
          } else {
            const perfect = Math.abs(falling.x - top.x) < 7;
            const w = perfect ? Math.min(170, falling.w + 10) : over;
            const bx = perfect ? top.x : left + over / 2;
            blocks.push({ x: bx, w, hue });
            floors++;
            if (!perfect) {
              const cut = falling.w - over;
              const side = Math.sign(falling.x - top.x);
              scraps.push({ x: side > 0 ? right + cut / 2 : left - cut / 2, y: land, w: cut, hue, vx: side * 60, vy: -80, a: 0, va: side * 6 });
            }
            const pts = (perfect ? 200 : 80) + floors * 8;
            score += pts;
            fx.pop(perfect ? `✨ ¡PERFECTO! +${pts}` : `+${pts}`, W / 2, land - 26, perfect ? '#ffd000' : '#fff', perfect ? 26 : 20);
            fx.burst(bx, land + BH, ['#e9c46a', '#fff'], perfect ? 30 : 10, 190);
            wobble = perfect ? 0 : 0.5; fx.shake(perfect ? 7 : 4); env.sfx(perfect ? 'good' : 'hop', 2); env.buzz(20);
            moving.w = w; speed = Math.min(4.6, speed + 0.09);
            // Si queda un pico imposible, la torre se derrumba y se empieza otra (los puntos se quedan)
            if (w < 26) {
              blocks.forEach((b, i) => i && scraps.push({ x: b.x, y: topY(i), w: b.w, hue: b.hue, vx: rnd(-160, 160), vy: rnd(-300, -60), a: 0, va: rnd(-6, 6) }));
              blocks = [{ x: W / 2, w: 170, hue: 30 }]; moving.w = 170; speed = 2; fx.shake(16); fx.pop('¡DERRUMBE! Otra torre', W / 2, H / 2, '#ff4d5e', 28); env.sfx('boom');
            }
          }
          falling = null;
        }
      }
      for (const s of scraps) { s.vy += 1300 * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.a += s.va * dt; }
      for (let i = scraps.length - 1; i >= 0; i--) if (scraps[i].y > H + 60) scraps.splice(i, 1);
    },
    draw(x) {
      const up = clamp(cam / 900, 0, 1);
      sky(x, H, up < 0.5 ? ['#2b6fd6', '#90caf9', '#ffd9a0'] : ['#0b1033', '#3b3b8f', '#c77dff']);
      for (let i = 0; i < 30; i++) circle(x, (i * 77) % W, (i * 59) % H, 1.5, `rgba(255,255,255,${up})`);
      for (let i = 0; i < 5; i++) cloud(x, (i * 97 + t * 10) % (W + 100) - 40, ((i * 140 + cam * 0.4) % (H + 80)) - 40, 0.7, '#ffffffbb');
      glow(x, W * 0.2, 170 + cam * 0.2, 120, '#ffe08a', 0.6 * (1 - up), false);
      for (const [depth, color, step] of [[0.25, '#6b7fc7', 44], [0.5, '#44518f', 58]]) {
        const floor = base + BH + cam * depth;
        for (let i = 0; i * step < W; i++) {
          const h = 60 + ((i * 53 + step) % 90);
          box(x, i * step, floor - h, step - 6, h + 200, 3, color);
          for (let wy = floor - h + 8; wy < floor - 6; wy += 16) for (let wx = i * step + 7; wx < i * step + step - 14; wx += 13) if ((wx * 7 + wy * 3) % 5 < 2) { x.fillStyle = '#ffe27acc'; x.fillRect(wx, Math.round(wy), 5, 7); }
        }
      }
      box(x, -10, base + BH + cam, W + 20, 200, 0, '#3fa34d');
      blocks.forEach((b, i) => { if (topY(i) < H + 40) crate(x, b.x + Math.sin(t * 18) * wobble * i * 0.6, topY(i), b.w, b.hue); });
      for (const s of scraps) crate(x, s.x, s.y, s.w, s.hue, s.a);
      // Grúa
      box(x, -10, 62, W + 20, 12, 4, '#ffc400', '#7a5a00', 2);
      for (let i = 0; i < W; i += 26) poly(x, [[i, 64], [i + 13, 72], [i + 26, 64]], null, '#7a5a00', 1.5);
      const hx = falling ? falling.x : moving.x;
      box(x, hx - 14, 66, 28, 14, 4, '#e5383b', '#1b1035', 2);
      if (falling) crate(x, falling.x, falling.y, falling.w, (30 + blocks.length * 17) % 360);
      else {
        for (const s of [-1, 1]) poly(x, [[hx, 80], [hx + s * moving.w * 0.36, 118]], null, '#444', 2.5);
        crate(x, moving.x, 118, moving.w, (30 + blocks.length * 17) % 360, Math.cos(swing) * 0.05);
      }
      text(x, `Pisos: ${floors}`, 56, 96, 17);
    }
  };
}
