// Pantallas del móvil para lanzar los dados y para los juegos de sensores.
import { enableMotion, watchShake, watchTilt } from './motion.js';

let stop = () => {};

export function stopSensors() {
  stop();
  stop = () => {};
}

/** Cubilete: se agita (sacudiendo o frotando) y se lanza con un deslizamiento o un golpe seco. */
export function mountThrow(box, socket) {
  stopSensors();
  box.innerHTML = `
    <div class="cup" id="cup"><span>🎲</span></div>
    <p class="phone-hint" id="throw-hint">Sacude el móvil y da un golpe seco para lanzar.</p>
    <button class="btn btn--lime btn--lg btn--block" type="button" id="motion-on">📳 Activar sacudida</button>
    <button class="btn btn--pink btn--lg btn--block" type="button" id="throw-btn">👆 Lanzar (o desliza hacia arriba)</button>`;
  const cup = box.querySelector('#cup');
  let energy = 0;
  let sent = 0;
  let done = false;
  const throwNow = () => {
    if (done) return;
    done = true;
    socket.emit('party:throw', { power: Math.max(0.35, energy) });
    navigator.vibrate?.([40, 30, 80]);
    box.querySelector('#throw-hint').textContent = '¡Dados al aire! Mira la pantalla.';
    stopSensors();
  };
  const shake = (amount) => {
    energy = Math.min(1, energy + amount);
    cup.style.transform = `translate(${(Math.random() - 0.5) * 30}px, ${(Math.random() - 0.5) * 30}px) rotate(${(Math.random() - 0.5) * 60}deg)`;
    if (Date.now() - sent > 90) {
      sent = Date.now();
      socket.emit('party:shake', { power: energy });
      navigator.vibrate?.(15);
    }
  };
  let off = () => {};
  const listen = () => {
    off = watchShake((force) => {
      if (force > 28 && energy > 0.4) throwNow();
      else if (force > 5) shake(force / 250);
    });
  };
  box.querySelector('#motion-on').addEventListener('click', async (e) => {
    if (await enableMotion()) {
      off();
      listen();
      e.target.textContent = '✅ Sacudida activada';
    } else e.target.textContent = 'Este móvil no deja usar el sensor';
  });
  listen(); // en Android funciona sin pedir permiso
  let y = null;
  cup.addEventListener('pointerdown', (e) => { y = e.clientY; cup.setPointerCapture(e.pointerId); });
  cup.addEventListener('pointermove', (e) => { if (y !== null) shake(0.03); });
  cup.addEventListener('pointerup', (e) => { if (y !== null && y - e.clientY > 90) throwNow(); y = null; });
  box.querySelector('#throw-btn').addEventListener('click', throwNow);
  stop = () => off();
}

const GAMES = {
  agitar: ['🍹 La coctelera', 'Pulsa «Activar sensores» y agita como un loco. Aquí no vale tocar.'],
  saltos: ['🐸 Salta, salta', 'Inclina o mantén pulsado un lado para saltar de nube en nube.'],
  coches: ['🏎️ Coches locos', 'Toca izquierda o derecha (o inclina). Cada vez va más rápido.'],
  cocos: ['🥥 Caza cocos', 'Mueve la cesta: cocos sí, cangrejos no.'],
  volcan: ['🌋 Huye de la lava', 'Toca para saltar las rocas. Dos toques: doble salto.'],
  torre: ['🗼 Torre de cocos', 'Toca para soltar cada bloque justo encima del anterior. ¡Cada vez más rápido!'],
  tira: ['🪢 Tira y afloja', 'Toca izquierda, derecha, izquierda, derecha... ¡a toda velocidad!'],
  globo: ['🎈 Infla el globo', 'Mantén pulsado para inflar y suelta para guardar los puntos. Si explota, los pierdes.'],
};
const W = 320;
const H = 420;
const rnd = (a, b) => a + Math.random() * (b - a);

// Cada juego: init() crea el estado; step(estado, lienzo, mandos, dt) lo mueve y lo dibuja.
const RUN = {
  tira: {
    init: () => ({ score: 0, last: null, kick: 0 }),
    tap: (s, px) => {
      const side = px < W / 2 ? 0 : 1;
      if (side !== s.last) { s.score += 8; s.last = side; s.kick = 1; }
    },
    step(s, x, c, dt) {
      const next = s.last === 0 ? 1 : 0;
      for (const side of [0, 1]) {
        x.fillStyle = side === next ? '#c6ff4d' : '#ffffff22';
        x.fillRect(side * (W / 2) + 8, 220, W / 2 - 16, 190);
        x.font = '80px serif'; x.fillStyle = '#fff';
        x.fillText(side ? '👉' : '👈', side * (W / 2) + W / 4, 345);
      }
      x.font = `${90 + s.kick * 30}px serif`; x.fillText('🪢', W / 2 - s.kick * 14, 150);
      s.kick = Math.max(0, s.kick - dt * 6);
    }
  },
  globo: {
    init: () => ({ score: 0, size: 0, limit: rnd(50, 130), popped: false, boom: 0 }),
    step(s, x, c, dt) {
      const holding = c.px !== null;
      s.boom -= dt;
      if (holding && !s.popped) {
        s.size += dt * 70;
        if (s.size >= s.limit) { s.size = 0; s.popped = true; s.boom = 0.8; s.limit = rnd(50, 130); c.buzz(200); }
      } else if (!holding) {
        if (s.size > 6) { s.score += Math.round(s.size); c.buzz(20); }
        s.size = 0; s.popped = false;
      }
      const r = 30 + s.size;
      const shake = s.size > 60 ? rnd(-3, 3) : 0;
      x.strokeStyle = '#fff'; x.lineWidth = 2; x.beginPath(); x.moveTo(W / 2, 200 + r); x.lineTo(W / 2, 370); x.stroke();
      x.fillStyle = `hsl(${Math.max(0, 320 - s.size * 2.4)} 85% 58%)`;
      x.beginPath(); x.ellipse(W / 2 + shake, 200, r * 0.85, r, 0, 0, Math.PI * 2); x.fill();
      x.fillStyle = '#fff6'; x.beginPath(); x.ellipse(W / 2 - r * 0.35, 200 - r * 0.45, r * 0.16, r * 0.24, 0.5, 0, Math.PI * 2); x.fill();
      x.fillStyle = '#fff'; x.font = '900 26px system-ui';
      if (s.size > 6) x.fillText(`+${Math.round(s.size)}`, W / 2, 210);
      x.font = '900 24px system-ui'; x.fillText(s.boom > 0 ? '💥 ¡PUM!' : 'Mantén y suelta', W / 2, 400);
    }
  },
  agitar: {
    init: () => ({ score: 0, fizz: 0 }),
    shake: (s, f) => { if (f > 6) { s.score += Math.min(12, f / 3); s.fizz = Math.min(2, f / 14); } },
    step(s, x) {
      const level = Math.min(1, s.score / 1000);
      x.fillStyle = `hsl(${340 - level * 300} 90% 60%)`; x.fillRect(60, H - 40 - level * 300, 200, level * 300);
      x.strokeStyle = '#fff'; x.lineWidth = 8; x.strokeRect(60, 80, 200, 300);
      x.font = '26px serif';
      for (let i = 0; i < s.fizz * 14; i++) x.fillText('🫧', rnd(70, 250), rnd(H - 60 - level * 300, H - 40));
      x.font = `${90 + s.fizz * 40}px serif`; x.fillText('🍹', W / 2 + rnd(-22, 22) * s.fizz, 230 + rnd(-22, 22) * s.fizz);
      if (s.fizz < 0.1) { x.font = '900 30px system-ui'; x.fillStyle = '#fff'; x.fillText('📳 ¡AGITA!', W / 2, 70); }
      s.fizz *= 0.9;
    }
  },
  saltos: {
    init: () => ({ score: 0, x: W / 2, y: 300, vy: -520, climbed: 0, pads: [{ x: W / 2, y: 370 }, ...Array.from({ length: 6 }, (_, i) => ({ x: rnd(40, W - 40), y: 308 - i * 62 }))] }),
    step(s, x, c, dt) {
      s.x = (s.x + c.dir * 260 * dt + W) % W;
      s.vy += 900 * dt;
      s.y += s.vy * dt;
      if (s.vy > 0) for (const p of s.pads) if (Math.abs(s.x - p.x) < 40 && s.y + 18 > p.y && s.y + 18 < p.y + 22) { s.vy = -520; c.buzz(12); }
      if (s.y < 190) {
        const up = 190 - s.y;
        s.y = 190; s.climbed += up;
        for (const p of s.pads) { p.y += up; if (p.y > H) { p.y -= H + 14; p.x = rnd(40, W - 40); } }
      }
      if (s.y > H + 30) { s.y = 200; s.vy = -520; s.climbed = Math.max(0, s.climbed - 400); s.pads[0] = { x: s.x, y: 300 }; c.buzz(120); }
      s.score = s.climbed / 6;
      x.font = '44px serif';
      for (const p of s.pads) x.fillText('☁️', p.x, p.y + 14);
      x.fillText('🐸', s.x, s.y);
    }
  },
  coches: {
    init: () => ({ score: 0, t: 0, lane: 1, x: W / 2, cars: [], next: 0, stun: 0, road: 0, tilted: false }),
    tap: (s, px) => { s.lane = Math.max(0, Math.min(2, s.lane + (px < W / 2 ? -1 : 1))); },
    step(s, x, c, dt) {
      if (Math.abs(c.tilt) > 14) { s.lane = c.tilt < 0 ? 0 : 2; s.tilted = true; } else if (s.tilted) { s.lane = 1; s.tilted = false; }
      s.x += (60 + s.lane * 100 - s.x) * Math.min(1, dt * 16);
      s.t += dt;
      const speed = 230 + s.t * s.t * 1.6; // empieza tranquilo y acaba a lo loco
      s.road = (s.road + speed * dt) % 60;
      s.next -= dt; s.stun -= dt;
      if (s.next <= 0) {
        s.next = Math.max(0.3, 0.85 - s.t * 0.033);
        const free = Math.floor(rnd(0, 3));
        const lanes = [0, 1, 2].filter((l) => l !== free);
        if (Math.random() > (s.t - 5) / 12) lanes.splice(Math.floor(rnd(0, 2)), 1);
        for (const lane of lanes) s.cars.push({ lane, y: -40, icon: ['🚗', '🚕', '🚚', '🚜', '🚌'][Math.floor(rnd(0, 5))] });
      }
      x.fillStyle = '#33384a'; x.fillRect(10, 0, 300, H);
      x.fillStyle = '#fff'; for (let y = -60; y < H; y += 60) { x.fillRect(108, y + s.road, 5, 30); x.fillRect(208, y + s.road, 5, 30); }
      x.font = '54px serif';
      for (const car of s.cars) {
        car.y += speed * dt;
        x.fillText(car.icon, 60 + car.lane * 100, car.y);
        if (!car.hit && car.lane === s.lane && car.y > 320 && car.y < 390 + speed * dt) { car.hit = true; s.stun = 0.9; s.score = Math.max(0, s.score - 100); c.buzz(150); }
      }
      s.cars = s.cars.filter((car) => car.y < H + 60);
      if (s.stun <= 0) s.score += dt * speed / 8;
      x.fillText(s.stun > 0 ? '💥' : '🏎️', s.x, 370);
      x.font = '800 16px system-ui'; x.fillStyle = '#ffd000'; x.fillText(`${Math.round(speed / 2)} km/h`, W / 2, 52);
    }
  },
  cocos: {
    init: () => ({ score: 0, t: 0, x: W / 2, items: [], next: 0, combo: 0 }),
    step(s, x, c, dt) {
      s.t += dt;
      s.x = c.px !== null ? c.px : Math.max(30, Math.min(W - 30, s.x + c.tilt * 18 * dt));
      s.next -= dt;
      if (s.next <= 0) {
        s.next = Math.max(0.16, 0.55 - s.t * 0.021);
        s.items.push({ x: rnd(30, W - 30), y: -30, bad: Math.random() < 0.22 + s.t * 0.016, v: rnd(180, 260) + s.t * 17, drift: rnd(-1, 1) * s.t * 6 });
      }
      const reach = Math.max(24, 44 - s.t);
      x.font = '42px serif';
      for (const it of s.items) {
        it.y += it.v * dt;
        it.x += it.drift * dt;
        if (it.x < 20 || it.x > W - 20) it.drift *= -1;
        x.fillText(it.bad ? '🦀' : '🥥', it.x, it.y);
        if (!it.done && it.y > 350 && it.y < 400 && Math.abs(it.x - s.x) < reach) {
          it.done = true;
          s.combo = it.bad ? 0 : s.combo + 1;
          s.score = Math.max(0, s.score + (it.bad ? -120 : 25 + Math.min(s.combo, 8) * 4));
          c.buzz(it.bad ? 150 : 15);
        }
      }
      s.items = s.items.filter((it) => !it.done && it.y < H + 40);
      x.font = `${reach * 1.5}px serif`; x.fillText('🧺', s.x, 385);
      if (s.combo > 2) { x.font = '900 18px system-ui'; x.fillStyle = '#ffd000'; x.fillText(`Combo x${s.combo}`, W / 2, 52); }
    }
  },
  volcan: {
    init: () => ({ score: 0, t: 0, y: 0, vy: 0, jumps: 0, rocks: [], next: 1, stun: 0, lava: 20, scroll: 0 }),
    tap: (s) => { if (s.jumps < 2) { s.vy = 520; s.jumps++; } },
    step(s, x, c, dt) {
      s.t += dt; s.stun -= dt; s.next -= dt;
      const speed = 190 + s.t * 17;
      s.scroll = (s.scroll + speed * dt) % 80;
      s.vy -= 1500 * dt;
      s.y = Math.max(0, s.y + s.vy * dt);
      if (s.y === 0) { s.vy = 0; s.jumps = 0; }
      if (s.next <= 0) { s.next = rnd(0.75, 1.5) - Math.min(0.35, s.t * 0.018); s.rocks.push({ x: W + 30, big: Math.random() < s.t / 30 }); }
      const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2b0a2e'); g.addColorStop(1, '#ff6a1f');
      x.fillStyle = g; x.fillRect(0, 0, W, H);
      x.fillStyle = '#3a1c22'; x.beginPath(); x.moveTo(30, 330); x.lineTo(150, 110); x.lineTo(190, 110); x.lineTo(310, 330); x.fill();
      x.font = '46px serif'; x.fillText('🌋', 170, 118);
      x.fillStyle = '#4a2b1a'; x.fillRect(0, 330, W, H - 330);
      x.fillStyle = '#7a4a2a'; for (let i = -80; i < W + 80; i += 80) x.fillRect(i + 80 - s.scroll, 344, 40, 8);
      for (const r of s.rocks) {
        r.x -= speed * dt;
        const size = r.big ? 58 : 38;
        x.font = `${size}px serif`; x.fillText('🪨', r.x, 328);
        if (!r.hit && Math.abs(r.x - 90) < size / 2 && s.y < size * 0.75) { r.hit = true; s.stun = 0.8; s.lava += 34; s.score = Math.max(0, s.score - 60); c.buzz(150); }
        if (!r.passed && !r.hit && r.x < 70) { r.passed = true; s.score += 30; }
      }
      s.rocks = s.rocks.filter((r) => r.x > -40);
      s.lava = Math.max(20, s.lava - dt * 5);
      if (s.stun <= 0) s.score += dt * speed / 9;
      x.fillStyle = '#ff3d00'; x.fillRect(0, 250, s.lava - 10 + Math.sin(s.t * 9) * 5, 80);
      x.font = '50px serif';
      x.save(); x.translate(90, 325 - s.y); x.scale(-1, 1); x.fillText(s.stun > 0 ? '🤕' : '🏃', 0, 0); x.restore();
    }
  },
  torre: {
    init: () => ({ score: 0, x: 0, dir: 1, speed: 150, blocks: [{ x: W / 2, w: 160 }], w: 160, cam: 0, msg: '' }),
    tap: (s) => {
      const top = s.blocks.at(-1);
      const over = Math.min(s.x + s.w / 2, top.x + top.w / 2) - Math.max(s.x - s.w / 2, top.x - top.w / 2);
      if (over <= 6) { s.msg = '💥 ¡Fuera!'; s.blocks = [{ x: W / 2, w: 160 }]; s.w = 160; s.speed = 170; return; }
      const perfect = Math.abs(s.x - top.x) < 6;
      s.w = perfect ? Math.min(160, s.w + 8) : over;
      s.blocks.push({ x: perfect ? top.x : (Math.max(s.x - s.w / 2, top.x - top.w / 2) + over / 2), w: s.w });
      s.score += perfect ? 90 : 50;
      s.msg = perfect ? '✨ ¡Perfecto!' : '';
      s.speed += 16;
    },
    step(s, x, c, dt) {
      s.x += s.dir * s.speed * dt;
      if (s.x > W - s.w / 2 || s.x < s.w / 2) { s.dir *= -1; s.x = Math.max(s.w / 2, Math.min(W - s.w / 2, s.x)); }
      s.cam += (Math.max(0, s.blocks.length - 7) * 34 - s.cam) * Math.min(1, dt * 6);
      const sky = x.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#2b6fd6'); sky.addColorStop(1, '#ffd9a0');
      x.fillStyle = sky; x.fillRect(0, 0, W, H);
      const block = (bx, y, w, i) => {
        x.fillStyle = `hsl(${(28 + i * 13) % 360} 70% 45%)`; x.fillRect(bx - w / 2, y, w, 32);
        x.fillStyle = '#ffffff55'; x.fillRect(bx - w / 2, y, w, 7);
        x.font = '22px serif'; if (w > 30) x.fillText('🥥', bx, y + 25);
      };
      s.blocks.forEach((b, i) => block(b.x, 380 - i * 34 + s.cam, b.w, i));
      block(s.x, 380 - s.blocks.length * 34 + s.cam - 26, s.w, s.blocks.length);
      x.fillStyle = '#fff'; x.font = '900 22px system-ui'; x.fillText(s.msg, W / 2, 62);
    }
  }
};

export function mountMotionGame(box, kind, socket) {
  stopSensors();
  const [title, hint] = GAMES[kind];
  const game = RUN[kind];
  // El juego ocupa la pantalla entera: sin cabecera ni reacciones que tapen.
  box.innerHTML = '<p class="phone-hint">Mira la pantalla grande.</p>';
  const full = document.createElement('div');
  full.className = 'mv-full';
  document.body.append(full);
  document.body.classList.add('mv-playing');
  box = full;
  box.innerHTML = `<h1 class="phone-q phone-q--sm">${title}</h1><p class="phone-hint">${hint}</p>
    <canvas class="mv-canvas" width="${W}" height="${H}"></canvas>
    <button class="btn ${kind === 'agitar' ? 'btn--lime btn--lg' : 'btn--ghost'} btn--block" type="button" id="mv-on">📳 Activar sensores</button>`;
  const canvas = box.querySelector('canvas');
  const x = canvas.getContext('2d');
  const state = game.init();
  const touches = new Map();
  const c = { tilt: 0, dir: 0, px: null, buzz: (ms) => navigator.vibrate?.(ms) };
  const local = (e) => ((e.clientX - canvas.getBoundingClientRect().left) / canvas.clientWidth) * W;
  canvas.addEventListener('pointerdown', (e) => { const px = local(e); touches.set(e.pointerId, px); game.tap?.(state, px); });
  canvas.addEventListener('pointermove', (e) => { if (touches.has(e.pointerId)) touches.set(e.pointerId, local(e)); });
  for (const end of ['pointerup', 'pointercancel', 'pointerleave']) canvas.addEventListener(end, (e) => touches.delete(e.pointerId));
  let offs = [];
  const listen = () => {
    offs.forEach((f) => f());
    offs = [watchTilt((g) => { c.tilt = g; })];
    if (game.shake) offs.push(watchShake((f) => game.shake(state, f)));
  };
  listen();
  box.querySelector('#mv-on').addEventListener('click', async (e) => {
    e.target.textContent = (await enableMotion()) ? '✅ Sensores activados' : 'Sin sensores: juega con el dedo';
    listen();
  });
  const start = performance.now();
  let prev = start;
  let lastSent = 0;
  let frame = 0;
  const tick = (now) => {
    const dt = Math.max(0, Math.min(0.05, (now - prev) / 1000));
    prev = now;
    const touch = [...touches.values()].at(-1);
    c.px = touch ?? null;
    c.dir = touch !== undefined ? (touch < W / 2 ? -1 : 1) : Math.abs(c.tilt) > 5 ? Math.sign(c.tilt) : 0;
    x.fillStyle = '#2a2150'; x.fillRect(0, 0, W, H);
    x.textAlign = 'center';
    game.step(state, x, c, dt);
    const left = Math.max(0, 20 - (now - start) / 1000);
    x.fillStyle = '#fff'; x.font = '900 24px system-ui';
    x.fillText(`${Math.round(state.score)} pts · ${Math.ceil(left)}s`, W / 2, 28);
    const final = left === 0;
    if (final || now - lastSent > 600) {
      lastSent = now;
      socket.emit('game:action', { type: 'score', value: Math.round(state.score), final });
    }
    if (final) return stopSensors();
    frame = requestAnimationFrame(tick);
  };
  frame = requestAnimationFrame(tick);
  stop = () => { cancelAnimationFrame(frame); offs.forEach((f) => f()); full.remove(); document.body.classList.remove('mv-playing'); };
}
