// La isla en 3D: camino en espiral hasta la cima, una ficha por jugador, presentador y dados.
import { createPost } from './isle-fx.js';
import * as THREE from 'three';
import { esc, avatarHtml } from './shared.js';
import { buildScene, zoneOf, ZONES } from './board3d.js';
import { makeFigure } from './figures.js';
import { createDiceScene } from './dice3d.js';
import { stageEvent } from './events3d.js';
import { createPresenter, pick, LINES, MEMES } from './presenter.js';
import { SAY } from './lines.js';
import { RULES } from './rules.js';
import { sfx, music } from './sfx.js';

const DIE_NAME = { gold: '🥇 oro', silver: '🥈 plata', bronze: '🥉 bronce' };

let world = null;

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

function create(party, socket) {
  const root = document.createElement('div');
  root.className = 'isle3d';
  root.innerHTML = '<div class="isle3d__rank"></div><div class="isle3d__rules"></div><div class="isle3d__zone" hidden></div><div class="isle3d__steps" hidden></div><div class="isle3d__banner" hidden></div><div class="isle3d__bar"></div>';
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.info.autoReset = false;
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.autoClear = false;
  root.prepend(renderer.domElement);
  let post = null;
  const host = createPresenter();
  root.append(host.el);

  const w = {
    id: party.id, root, renderer, host, socket, ...buildScene(party), dice: createDiceScene(),
    camera: new THREE.PerspectiveCamera(46, 16 / 9, 0.5, 600),
    look: new THREE.Vector3(0, 0, 30), tour: party.round ? 0 : performance.now(), tokens: new Map(), pos: {}, follow: null,
    heard: new Set(), seenEvent: 0, doneTurn: 0, busy: false, party: null, players: [], said: ''
  };
  w.camera.position.set(-30, 16, 70);

  root.querySelector('.isle3d__bar').addEventListener('click', (e) => {
    const b = e.target.closest('[data-isle]');
    if (b) w.socket.emit('host:party', { type: b.dataset.isle });
  });
  root.querySelector('.isle3d__rules').addEventListener('click', (e) => {
    const b = e.target.closest('[data-broke]');
    if (b) {
      w.socket.emit('host:party', { type: 'broke', id: b.dataset.broke });
      w.host.say('broke', null, 'shake');
    }
  });

  post = createPost(renderer, w.scene, w.camera);
  let size = '';
  const loop = (now) => {
    if (!root.isConnected) return requestAnimationFrame(loop);
    const cw = root.clientWidth;
    const ch = root.clientHeight;
    if (size !== `${cw}x${ch}`) {
      size = `${cw}x${ch}`;
      renderer.setSize(cw, ch, false);
      post.resize(cw, ch);
      w.camera.aspect = w.dice.camera.aspect = cw / ch;
      w.camera.updateProjectionMatrix();
      w.dice.camera.updateProjectionMatrix();
    }
    const t = now / 1000;
    const dt = Math.min(0.25, (now - (w.last ?? now)) / 1000);
    w.last = now;
    music(() => root.isConnected);
    const focus = w.follow ?? (w.party?.step === 'roll' ? w.party.active : null);
    const star = focus ? w.tokens.get(focus) : null;
    w.tickFx(t, star?.position);
    w.tokens.forEach((token, id) => token.userData.animate(t, token.userData.k ?? null, id === w.party?.active && !w.busy));

    let eye;
    let target;
    let ease = 0.05;
    const touring = w.tour && now - w.tour < 11000 && !w.party?.round;
    const zone = root.querySelector('.isle3d__zone');
    if (touring) {
      // Vuelo de presentación recorriendo las cinco zonas
      const k = Math.max(0, (now - w.tour) / 11000);
      const at = k * (w.path.length - 1);
      const a = w.path[Math.floor(at)];
      const b = w.path[Math.min(w.path.length - 1, Math.ceil(at))];
      target = a.clone().lerp(b, at % 1);
      eye = target.clone().add(new THREE.Vector3(Math.sin(k * 6) * 9, 17, 25));
      const name = zoneOf(Math.round(at)).name;
      if (zone.textContent !== name) zone.textContent = name;
      ease = 0.04;
    } else if (star) {
      target = star.position.clone().add(new THREE.Vector3(0, 1.8, 0));
      eye = star.position.clone().add(new THREE.Vector3(Math.sin(t * 0.3) * 2.5, 12, 17));
      ease = 0.06;
    } else {
      const sway = Math.sin(t * 0.1) * 0.35;
      eye = new THREE.Vector3(Math.sin(sway) * 100, 76, Math.cos(sway) * 100);
      target = new THREE.Vector3(0, -2, 0);
    }
    zone.hidden = !touring;
    // Suavizado por tiempo: igual de rápido en cualquier ordenador
    w.camera.position.lerp(eye, 1 - (1 - ease) ** (dt * 60));
    w.look.lerp(target, 1 - (1 - ease * 1.5) ** (dt * 60));
    w.camera.lookAt(w.look);
    w.dice.update(now);
    root.dataset.calls = renderer.info.render.calls;
    renderer.info.reset();
    renderer.clear();
    // Si el ordenador no puede con los efectos, se quitan y la isla sigue fluida
    w.frame = (w.frame ?? 0.016) * 0.97 + dt * 0.03;
    w.age = (w.age ?? 0) + dt;
    if (w.age > 6 && w.frame > 1 / 27) w.plain = true;
    if (w.plain) renderer.render(w.scene, w.camera);
    else post.render();
    if (w.dice.active) {
      renderer.clearDepth();
      renderer.render(w.dice.scene, w.dice.camera);
    }
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
  return w;
}

function spot(w, id, n) {
  const i = Math.max(0, w.players.findIndex((p) => p.id === id));
  const same = w.players.filter((p) => (w.pos[p.id] ?? 0) === n).length > 1;
  const p = w.path[n].clone();
  if (same) p.add(new THREE.Vector3(Math.cos(i * 2.4) * 1.2, 0, Math.sin(i * 2.4) * 1.2));
  return p;
}

const layout = (w) => w.tokens.forEach((t, id) => t.position.copy(spot(w, id, w.pos[id] ?? 0)));

async function hop(w, id, to) {
  const token = w.tokens.get(id);
  if (!token) return;
  const from = w.pos[id] ?? 0;
  const dir = Math.sign(to - from);
  if (!dir) return;
  w.tour = 0;
  const counter = w.root.querySelector('.isle3d__steps');
  for (let n = from + dir; dir > 0 ? n <= to : n >= to; n += dir) {
    const a = token.position.clone();
    w.pos[id] = n;
    const b = spot(w, id, n);
    token.userData.facing = Math.atan2(b.x - a.x, b.z - a.z);
    counter.hidden = false;
    counter.textContent = Math.abs(to - n) || '★';
    const start = performance.now();
    const ms = Math.abs(to - from) > 14 ? 150 : 330;
    await new Promise((done) => {
      const step = (now) => {
        const k = Math.max(0, Math.min(1, (now - start) / ms));
        token.position.lerpVectors(a, b, k);
        token.position.y += Math.sin(k * Math.PI) * 1.7;
        token.userData.k = k < 1 ? k : null;
        token.scale.set(1, 1 + Math.sin(k * Math.PI * 2) * 0.14, 1);
        if (k < 1) requestAnimationFrame(step);
        else done();
      };
      requestAnimationFrame(step);
    });
    sfx('hop', n);
  }
  token.userData.facing = 0;
  counter.hidden = true;
  w.fx('burst', token.position);
}

function banner(w, html, ms) {
  const el = w.root.querySelector('.isle3d__banner');
  el.innerHTML = html;
  el.hidden = false;
  return wait(ms).then(() => { el.hidden = true; });
}

function meme(w, good) {
  const el = document.createElement('div');
  el.className = 'isle3d__meme';
  el.textContent = pick(MEMES[good ? 'good' : 'bad']);
  w.root.append(el);
  setTimeout(() => el.remove(), 2300);
}

/** Suceso de la isla (erupción, cocos, piratas, marea) con su animación propia. */
async function disaster(w, ev) {
  w.busy = true;
  paint(w);
  const good = ev.kind === 'duelo' ? ev.good : ev.kind === 'marea' || ev.kind === 'aguila';
  const sound = { volcan: 'boom', cocos: 'bad', pirata: 'horn', marea: 'splash', aguila: 'boing', duelo: good ? 'win' : 'bad' }[ev.kind];
  if (ev.kind === 'duelo') w.fx(good ? 'fiesta' : 'pirata');
  else if (ev.kind === 'volcan') w.fx('volcan');
  sfx(sound);
  meme(w, good);
  w.host.say(ev.kind, ev.text, 'shake');
  await banner(w, `<div class="isle3d__card ${good ? 'is-good' : 'is-bad'}"><h2>${esc(ev.title)}</h2><p>${esc(ev.text)}</p></div>`, 2800);
  const victims = ev.moves.map((m) => w.tokens.get(m.id)).filter(Boolean);
  if (ev.kind !== 'duelo' && victims.length) {
    w.tour = 0;
    w.follow = ev.moves[0].id;
    await wait(900);
    await stageEvent(w.scene, ev.kind, victims, () => sfx(sound));
  }
  for (const m of ev.moves) { w.follow = m.id; await hop(w, m.id, m.to); }
  w.pos = { ...w.party.positions };
  layout(w);
  w.follow = null;
  w.busy = false;
  // Puede haber llegado una tirada mientras se animaba.
  if (w.root.parentNode) renderIsland(w.root.parentNode, w.party, w.players, w.socket);
}

async function animate(w, party) {
  const move = party.move;
  const p = w.players.find((x) => x.id === move.id);
  w.busy = true;
  paint(w);
  if (p) {
    w.follow = null;
    w.host.say(pick(LINES.throw), `¡Allá van los dados de ${p.name}!`);
    await w.dice.roll(move.dice, move.power, () => sfx('dice'));
    await banner(w, `<h2>${move.dice.map((d) => d.value).join(' + ')} = ${move.total}</h2>`, 1100);
    w.dice.clear();
    if (move.again) {
      sfx('win');
      w.fx('fiesta');
      await banner(w, '<h2>🎲🎲 ¡DOBLE! Vuelves a tirar</h2>', 1600);
    }
    w.follow = move.id;
    await wait(500);
    await hop(w, move.id, move.landed);
    if (move.to !== move.landed) {
      const up = move.to > move.landed;
      sfx(up ? 'boing' : 'slip');
      meme(w, up);
      w.host.say(up ? 'shortcut' : 'slip', null, up ? 'spin' : 'shake');
      await banner(w, `<h2>${up ? '🚀 ¡Atajo!' : '🍌 ¡Resbalón!'}</h2>`, 1200);
      await hop(w, move.id, move.to);
    }
    if (move.event) {
      const e = move.event;
      sfx(e.good ? 'good' : 'bad');
      meme(w, e.good);
      const rule = e.title.startsWith('📜');
      w.host.say(rule ? 'rule' : pick(LINES[e.good ? 'good' : 'bad']), e.text, e.good ? 'dance' : 'shake');
      await banner(w, `<div class="isle3d__card ${e.good ? 'is-good' : 'is-bad'}"><h2>${esc(e.title)}</h2><p>${esc(e.text)}</p></div>`, 3800);
      if (move.final != null) await hop(w, move.id, move.final);
      for (const o of move.others) { w.follow = o.id; await hop(w, o.id, o.to); }
    }
    await wait(600);
  }
  w.pos = { ...w.party.positions };
  layout(w);
  w.busy = false;
  w.follow = null;
  if (w.party.phase !== 'finished') w.socket.emit('host:party', { type: 'done', turn: party.turn });
  paint(w);
}

function paint(w) {
  const party = w.party;
  const order = [...w.players].sort((a, b) => (party.positions[b.id] ?? 0) - (party.positions[a.id] ?? 0));
  const shown = w.busy ? w.pos : party.positions;
  w.root.querySelector('.isle3d__rank').innerHTML = order.map((p, i) => `<div class="isle3d__chip ${party.active === p.id ? 'is-turn' : ''}">${i + 1}º ${avatarHtml(p, 'avatar--sm')}<span>${esc(p.name)}</span><b>${shown[p.id] ?? 0}</b><i>${party.step === 'roll' ? ({ 1: '🥇', 2: '🥈', 3: '🥉' }[party.ranks[p.id]] ?? '') : ''}</i></div>`).join('');
  w.root.querySelector('.isle3d__rules').innerHTML = party.rules.map((r) => `<div class="isle3d__rule">📜 <b>${esc(r.name)}</b> ${esc(r.text)} <button type="button" data-broke="${esc(r.id)}">¡Incumplió!</button></div>`).join('');

  const bar = w.root.querySelector('.isle3d__bar');
  const active = w.players.find((p) => p.id === party.active);
  const exit = '<button class="btn btn--ghost" type="button" data-host-action="lobby">Salir</button>';
  if (party.finished && !w.busy) {
    bar.innerHTML = `${exit}<button class="btn btn--pink btn--lg" type="button" data-host-action="repeat" data-mode="party">🔁 Repetir la fiesta</button>`;
  } else if (w.busy) bar.innerHTML = exit;
  else if (party.step === 'challenge') bar.innerHTML = `${exit}<button class="btn btn--lime btn--lg" type="button" data-host-action="roll">🎯 ${party.round ? 'Siguiente reto' : '¡Empezar el concurso!'}</button>`;
  else if (active) bar.innerHTML = `${exit}<span class="isle3d__turn">📱 <b>${esc(active.name)}</b>, ¡agita y lanza!</span><button class="btn btn--dark" type="button" data-isle="throw">Tirar por ${esc(active.name)}</button>`;
  else bar.innerHTML = `${exit}<button class="btn btn--lime btn--lg" type="button" data-host-action="roll">🎲 ¡A tirar los dados!</button>`;
}

function narrate(w) {
  const party = w.party;
  const active = w.players.find((p) => p.id === party.active);
  const leader = [...w.players].sort((a, b) => (party.positions[b.id] ?? 0) - (party.positions[a.id] ?? 0))[0];
  const key = `${party.step}:${party.round}:${party.active}:${party.phase}:${party.turn}`;
  if (key === w.said || w.busy || (party.active && party.move)) return;
  w.said = key;
  if (party.finished) {
    sfx('win');
    w.fx('fiesta');
    return w.host.say('winner', `¡${leader?.name} conquista la isla! 🏆`, 'spin');
  }
  if (active && party.again) return w.host.say('again', `¡Doble! ${active.name} vuelve a tirar.`, 'spin');
  if (active) {
    const die = DIE_NAME[party.ranks[active.id]];
    const line = pick(LINES.roll);
    return w.host.say(die ? [line, 'extra'] : line, `Turno de ${active.name}${die ? ` con dado de ${die.slice(3)}` : ''}. ${SAY[line]}`);
  }
  if (!party.round) return w.host.say('welcome');
  const fresh = party.rules.find((r) => r.round === party.round && !w.heard.has(r.id));
  if (fresh) {
    w.heard.add(fresh.id);
    const n = RULES.indexOf(fresh.text);
    return w.host.say(n >= 0 ? ['rule', `rule${n}`] : 'rule', `¡Norma nueva! ${fresh.name} ${fresh.text}.`, 'shake');
  }
  if (party.step === 'roll') return w.host.say('results');
  return w.host.say(pick(LINES.next));
}

/** El móvil del jugador activo se está agitando: los dados tiemblan en directo. */
export function shakeDice(power) {
  if (!world || world.busy) return;
  const id = world.party.active;
  const extra = { 1: 'gold', 2: 'silver', 3: 'bronze' }[world.party.ranks[id]];
  world.dice.shake(power, ['normal', extra ?? 'wood']);
  if (Math.random() < 0.4) sfx('dice');
}

export function renderIsland(container, party, players, socket) {
  if (!world || world.id !== party.id) {
    world?.renderer.dispose();
    world?.host.destroy();
    world = create(party, socket);
    socket.off('party:shake').on('party:shake', (d) => shakeDice(d.power));
  }
  const w = world;
  w.party = party;
  w.players = players;
  container.append(w.root);
  players.forEach((p, i) => {
    if (w.tokens.has(p.id)) return;
    const token = makeFigure(p, i);
    w.tokens.set(p.id, token);
    w.scene.add(token);
    w.pos[p.id] = party.positions[p.id] ?? 0;
    token.position.copy(spot(w, p.id, w.pos[p.id]));
  });
  if (w.busy) return paint(w);
  if (party.island && party.island.seq > w.seenEvent) {
    w.seenEvent = party.island.seq;
    w.pos = { ...party.positions };
    for (const m of party.island.moves) w.pos[m.id] = m.from;
    layout(w);
    disaster(w, party.island);
    return;
  }
  narrate(w);
  if (party.move && party.turn > w.doneTurn) {
    w.doneTurn = party.turn;
    w.pos = { ...party.positions, [party.move.id]: party.move.from };
    for (const o of party.move.others) w.pos[o.id] = o.from;
    layout(w);
    animate(w, party);
  } else {
    w.pos = { ...party.positions };
    layout(w);
    paint(w);
  }
}
