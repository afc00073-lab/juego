import { RULES, GRACIAS, GOOD, BAD, LUCK } from './lib/party-events.js';
import express from 'express';
import http from 'node:http';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import QRCode from 'qrcode';
import { Server } from 'socket.io';

import { genCode, cleanText, clampInt, normalizeSpicy, shuffle } from './lib/util.js';
import { putMedia, getMedia, deleteMedia, deleteRoomMedia } from './lib/media.js';
import games from './lib/games/index.js';
import { EMOJI_PALETTE } from './lib/content.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  maxHttpBufferSize: 2_500_000,
  pingInterval: 20000,
  pingTimeout: 25000
});

const PORT = Number(process.env.PORT) || 3000;
const PUBLIC_URL = (process.env.PUBLIC_URL || '').trim().replace(/\/+$/, '');
const MAX_PLAYERS = 16;
const MAX_ROOMS = 300;
const EMPTY_ROOM_TTL_MS = 2 * 60 * 60 * 1000; // 2 horas sin nadie conectado
const ALLOWED_EMOJI = new Set(EMOJI_PALETTE);

/** @type {Map<string, any>} */
const rooms = new Map();

// ---------------------------------------------------------------- HTTP

app.disable('x-powered-by');
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'same-origin');
  res.setHeader('Permissions-Policy', 'camera=(self), microphone=()');
  next();
});

app.get('/healthz', (_req, res) => {
  res.json({ ok: true, rooms: rooms.size, players: [...rooms.values()].reduce((n, r) => n + r.players.size, 0) });
});

// Imágenes en memoria: avatares, fotos y dibujos.
app.get('/m/:code/:id', (req, res) => {
  const code = String(req.params.code || '').toUpperCase();
  const id = String(req.params.id || '');
  if (!/^[A-Z0-9]{4}$/.test(code) || !/^[a-f0-9]{24}$/.test(id)) return res.status(404).end();
  const file = getMedia(id, code);
  if (!file) return res.status(404).end();
  res.setHeader('Content-Type', file.mime);
  res.setHeader('Cache-Control', 'public, max-age=86400, immutable');
  res.setHeader('Content-Length', file.buf.length);
  res.end(file.buf);
});

const pub = path.join(__dirname, 'public');
// Librerías 3D servidas desde node_modules (sin CDN: funciona sin internet).
for (const [url, dir] of [['/vendor/three', 'three/build'], ['/vendor/three-addons', 'three/examples/jsm'], ['/vendor/cannon', 'cannon-es/dist']]) {
  app.use(url, express.static(fileURLToPath(new URL(`./node_modules/${dir}`, import.meta.url))));
}
app.use(express.static(pub, { index: false, etag: true, maxAge: 0 }));

app.get('/', (_req, res) => res.sendFile(path.join(pub, 'index.html')));
app.get('/host', (_req, res) => res.sendFile(path.join(pub, 'host.html')));
app.get('/play', (_req, res) => res.sendFile(path.join(pub, 'play.html')));

// ---------------------------------------------------------------- Salas

function newRoom() {
  let code;
  do {
    code = genCode(4);
  } while (rooms.has(code));
  const room = {
    code,
    hostKey: crypto.randomBytes(20).toString('hex'),
    createdAt: Date.now(),
    lastActivity: Date.now(),
    hostSocketId: null,
    hostConnected: false,
    players: new Map(), // playerId -> player
    settings: { spicy: 'suave', rounds: 8 },
    game: null,
    party: null, // { plan: string[], step: number } mientras dura el Modo Fiesta
    timer: null,
    joinUrl: '',
    qr: ''
  };
  rooms.set(code, room);
  return room;
}

function destroyRoom(room) {
  if (!room) return;
  if (room.timer) clearTimeout(room.timer);
  room.timer = null;
  deleteRoomMedia(room.code);
  rooms.delete(room.code);
}

function publicPlayer(p) {
  return { id: p.id, name: p.name, avatar: p.avatar, score: p.score, connected: p.connected };
}

function hostState(room) {
  const mod = room.game ? games[room.game.mode] : null;
  return {
    code: room.code,
    joinUrl: room.joinUrl,
    qr: room.qr,
    hostConnected: room.hostConnected,
    settings: room.settings,
    serverNow: Date.now(),
    players: [...room.players.values()].map(publicPlayer),
    game: room.game && mod ? mod.hostState(room.game, room) : null,
    party: partyInfo(room)
  };
}

function playerState(room, player) {
  const mod = room.game ? games[room.game.mode] : null;
  return {
    code: room.code,
    settings: room.settings,
    hostConnected: room.hostConnected,
    serverNow: Date.now(),
    you: { id: player.id, name: player.name, avatar: player.avatar, score: player.score },
    players: [...room.players.values()].map(publicPlayer),
    game: room.game && mod ? mod.playerState(room.game, room, player) : null,
    party: partyInfo(room)
  };
}

function broadcast(room) {
  if (!room) return;
  if (room.hostSocketId) io.to(room.hostSocketId).emit('host:state', hostState(room));
  for (const p of room.players.values()) {
    if (p.socketId) io.to(p.socketId).emit('player:state', playerState(room, p));
  }
}

function notice(socket, message, type = 'error') {
  socket?.emit('notice', { type, message });
}

/** ctx que se pasa a los motores de juego */
const ctx = {
  broadcast,
  setTimer(room, ms, fn) {
    if (room.timer) {
      clearTimeout(room.timer);
      room.timer = null;
    }
    if (room.game) room.game.endsAt = null;
    if (ms > 0 && typeof fn === 'function') {
      if (room.game) room.game.endsAt = Date.now() + ms;
      room.timer = setTimeout(() => {
        room.timer = null;
        try {
          fn(room, ctx);
        } catch (err) {
          console.error('[timer]', err);
        }
      }, ms);
    }
  }
};

function connectedPlayersOf(room) {
  return [...room.players.values()].filter((p) => p.connected);
}

/* ---------------------------------------------------------------- Modo Fiesta */
// La fiesta es un tablero ("La Isla de la Previa"): el anfitrión tira el dado, la ficha
// avanza 1-3 casillas y se juega el minijuego de la casilla. Al terminar se vuelve al
// tablero hasta llegar al final. El estado del minijuego vive en room.game; room.party
// guarda la posición y la fase (board | playing | finished).

// Las pruebas se turnan por tipos (hablar, ingenio, actuar y móvil) en un orden distinto cada fiesta.
const PARTY_GROUPS = {
  preguntas: [['quien', 4, '¿Quién es más...?'], ['saber', 4, 'El Saber es Poder'], ['nunca', 5, 'Yo nunca'], ['sido', null, '¿Has sido tú?'], ['parejas', 3, 'Pareja perfecta']],
  ingenio: [['frase', 3, 'Termina la frase'], ['mentira', 3, 'Mentira piadosa'], ['impostor', 2, 'El impostor']],
  actuar: [['mimica', null, 'Mímica, tabú y cine'], ['retos', 2, 'Retos en pareja'], ['foto', null, 'Dibuja la foto']],
  movil: [['movil', 3, 'Retos de la isla', { set: 'isla' }], ['reflejos', 3, 'Duelo de reflejos'], ['movil', 3, 'Juegos de móvil']]
};

function buildOrder() {
  const groups = [...shuffle(['preguntas', 'ingenio', 'actuar']), 'movil'];
  const decks = Object.fromEntries(groups.map((g) => [g, shuffle(PARTY_GROUPS[g])]));
  return Array.from({ length: 6 }, (_, i) => groups.map((g) => decks[g][i % decks[g].length])).flat();
}

// Atajos y resbalones repartidos por las 100 casillas.
const PARTY_JUMPS = { 7: 5, 16: -4, 24: 6, 33: -5, 42: 5, 51: -6, 60: 7, 69: -7, 78: 6, 88: -8, 96: -7 };
const PARTY_SIZE = 100;
const PARTY_TYPES = {
  evento: [3, 12, 26, 36, 49, 59, 71, 80, 90, 98],
  norma: [5, 19, 31, 44, 55, 63, 73, 86, 94],
  duelo: [9, 28, 47, 66, 84],
  todos: [14, 38, 57, 75, 91],
  coop: [21, 52, 81],
  gracia: [2, 6, 11, 15, 18, 23, 27, 30, 35, 40, 46, 50, 54, 62, 65, 68, 72, 77, 83, 87, 92, 95, 99]
};
const TYPE_LABEL = { evento: 'Sorpresa', norma: 'Norma', duelo: 'Duelo 1 contra 1', todos: '1 contra todos', coop: 'Todos a una' };
const SPECIAL = { duelo: '1v1', todos: '1vall', coop: 'coop' };

const PARTY_BOARD = Array.from({ length: PARTY_SIZE }, (_, i) => {
  const n = i + 1;
  const jump = PARTY_JUMPS[n];
  if (jump) return { mode: jump > 0 ? 'atajo' : 'resbalon', jump, label: jump > 0 ? `Atajo: +${jump}` : `Resbalón: ${jump}` };
  const type = Object.keys(PARTY_TYPES).find((t) => PARTY_TYPES[t].includes(n));
  if (type === 'gracia') {
    const g = PARTY_TYPES.gracia.indexOf(n) % GRACIAS.length;
    return { mode: 'gracia', gracia: g, icon: GRACIAS[g].icon, label: GRACIAS[g].title };
  }
  return type ? { mode: type, label: TYPE_LABEL[type] } : { mode: 'casilla', label: 'Casilla' };
});

// Dado extra según el puesto en el último reto (todos tiran además el normal).
const BONUS_DICE = { 1: ['gold', 4, 6], 2: ['silver', 2, 4], 3: ['bronze', 1, 3] };
const rnd = (min, max) => min + Math.floor(Math.random() * (max - min + 1));

function newParty() {
  return { id: `${Date.now()}-${rnd(0, 9999)}`, phase: 'board', step: 'challenge', round: 0, turn: 0, order: buildOrder(), specials: 0, positions: {}, ranks: {}, moves: [], move: null, queue: [], active: null, bonus: {}, skip: {}, rules: [], current: null, before: {}, fx: 0, special: null };
}

function partyInfo(room) {
  const party = room.party;
  if (!party) return null;
  const position = Math.max(0, ...Object.values(party.positions));
  return {
    id: party.id,
    phase: party.phase, // 'board' | 'playing' | 'finished'
    step: party.step, // 'challenge' | 'roll'
    round: party.round,
    turn: party.turn,
    positions: party.positions,
    ranks: party.ranks,
    move: party.move,
    again: party.again,
    active: party.active,
    rules: party.rules,
    island: party.island ?? null,
    position,
    total: PARTY_SIZE,
    board: PARTY_BOARD.map((t, i) => ({ index: i + 1, mode: t.mode, label: t.label, icon: t.icon })),
    currentTile: party.phase === 'playing' && party.current ? { index: position, ...party.current } : null,
    finished: party.phase === 'finished'
  };
}

function launchGame(room, mode, opts) {
  const mod = games[mode];
  if (!mod) throw new Error(`Modo desconocido: ${mode}`);
  ctx.setTimer(room, 0);
  const game = mod.create(room, opts || {});
  room.game = game;
  mod.start(game, room, ctx);
  broadcast(room);
}

/** Un paso del tablero: primero el reto (reparte dados) y después la tirada de todos. */
function rollParty(room) {
  const party = room.party;
  if (!party || party.phase !== 'board' || room.game) return;
  const here = [...room.players.values()].filter((p) => p.connected);

  if (party.step === 'challenge') {
    let entry;
    do {
      entry = party.order[party.round++ % party.order.length];
    } while (here.length < games[entry[0]].minPlayers && party.round < party.order.length * 3);
    const [mode, rounds, label, extra] = entry;
    party.before = Object.fromEntries(here.map((p) => [p.id, p.score]));
    party.current = { mode, label };
    party.moves = [];
    party.phase = 'playing';
    // Norma sorpresa: casi la mitad de las rondas le cae una a alguien.
    if (party.round > 1 && here.length && Math.random() < 0.45) {
      const p = here[rnd(0, here.length - 1)];
      party.rules.push({ id: `r${party.round}-${p.id}`, player: p.id, name: p.name, text: RULES[rnd(0, RULES.length - 1)], round: party.round });
    }
    // En mímica actúa cada jugador al menos una vez (entre 3 y 6 turnos).
    const turns = mode === 'mimica' ? Math.max(3, Math.min(here.length, 6)) : rounds;
    launchGame(room, mode, { ...(turns ? { rounds: turns } : {}), ...extra });
    return;
  }

  // Paso "tirada": cada jugador lanza desde su móvil, uno detrás de otro.
  if (party.active) return;
  party.rules = party.rules.filter((r) => r.round >= party.round - 1);
  party.queue = here.sort((a, b) => (party.ranks[a.id] ?? 99) - (party.ranks[b.id] ?? 99)).map((p) => p.id);
  nextThrower(room);
}

const clampPos = (n) => Math.max(0, Math.min(n, PARTY_SIZE));

function nextThrower(room) {
  const party = room.party;
  party.move = null;
  party.active = null;
  if (party.special && startSpecial(room)) return;
  while (party.queue.length && !party.active) {
    const id = party.queue.shift();
    if (party.skip[id]) delete party.skip[id];
    else if (room.players.get(id)) party.active = id;
  }
  if (party.active) {
    party.again = party.redo === party.active;
    if (party.again) party.redo = null;
  }
  if (!party.active) {
    party.step = 'challenge';
    const here = [...room.players.values()].filter((p) => p.connected);
    // Al acabar cada ronda se alterna: un reto especial y un suceso en el mapa.
    if (here.length > 1 && party.round % 2 === 1) {
      const types = here.length > 2 ? ['1vall', '1v1', 'coop'] : ['1v1', 'coop'];
      const n = party.specials++;
      party.special = { type: types[n % types.length], player: here[n % here.length].id };
      if (startSpecial(room)) return;
    } else islandEvent(room);
  }
  broadcast(room);
}

/** Minijuego extra: duelo, uno contra todos o cooperativo. */
function startSpecial(room) {
  const party = room.party;
  const { type, player } = party.special;
  const here = [...room.players.values()].filter((p) => p.connected);
  if (here.length < 2 || !here.some((p) => p.id === player)) {
    party.special = null;
    return false;
  }
  const rivals = here.filter((p) => p.id !== player);
  const duelists = type === '1v1' ? [player, rivals[rnd(0, rivals.length - 1)].id] : null;
  party.phase = 'playing';
  party.current = { mode: 'movil', label: { '1v1': 'Duelo 1 contra 1', '1vall': '1 contra todos', coop: 'Todos a una' }[type] };
  launchGame(room, 'movil', { rounds: 1, versus: type, hero: player, duelists });
  return true;
}

/** Sucesos propios de la isla: afectan a varios a la vez al acabar la ronda de tiradas. */
function islandEvent(room) {
  const party = room.party;
  const ids = [...room.players.keys()];
  const at = (id) => party.positions[id] ?? 0;
  const lead = Math.max(0, ...ids.map(at));
  const last = Math.min(...ids.map(at));
  const list = [
    { kind: 'volcan', title: '🌋 ¡Erupción!', text: 'Caen bolas de lava sobre los que están arriba: bajan 6', hit: ids.filter((id) => at(id) > 45), n: -6 },
    { kind: 'cocos', title: '🥥 ¡Cocotazo!', text: 'Un coco en la cabeza: retroceden 3 mareados', hit: shuffle(ids.filter((id) => at(id) > 0)).slice(0, 2), n: -3 },
    { kind: 'pirata', title: '🏴‍☠️ Ataque pirata', text: 'El barco cañonea a quien va primero: retrocede 8', hit: ids.filter((id) => lead > 0 && at(id) === lead), n: -8 },
    { kind: 'marea', title: '🌊 La gran ola', text: 'Una ola arrastra 7 casillas adelante a los últimos', hit: ids.filter((id) => at(id) === last), n: 7 },
    { kind: 'aguila', title: '🦅 El águila gigante', text: 'Agarra a alguien y lo suelta 6 casillas más allá', hit: shuffle(ids.filter((id) => at(id) !== lead)).slice(0, 1), n: 6 }
  ].filter((e) => e.hit.length && e.kind !== party.island?.kind);
  if (!list.length) return;
  const ev = list[rnd(0, list.length - 1)];
  const moves = ev.hit.map((id) => ({ id, from: at(id), to: clampPos(at(id) + ev.n) }));
  for (const m of moves) party.positions[m.id] = m.to;
  party.island = { seq: ++party.fx, kind: ev.kind, title: ev.title, text: ev.text, moves };
  if (moves.some((m) => m.to >= PARTY_SIZE)) party.phase = 'finished';
}

/** Lanza los dados del jugador activo. Los valores los decide el servidor. */
function throwDice(room, power) {
  const party = room.party;
  if (!party || party.phase !== 'board' || party.step !== 'roll' || !party.active || party.move) return;
  const id = party.active;
  const dice = [{ type: 'normal', value: rnd(1, 6) }];
  for (const type of [BONUS_DICE[party.ranks[id]]?.[0], party.bonus[id]]) {
    if (!type) continue;
    const [, min, max] = Object.values(BONUS_DICE).find((b) => b[0] === type);
    dice.push({ type, value: rnd(min, max) });
  }
  delete party.bonus[id];
  // Sin premio, un dado de madera: así todos tiran dos y pueden sacar dobles.
  if (dice.length < 2) dice.push({ type: 'wood', value: rnd(1, 2) });
  const total = dice.reduce((a, d) => a + d.value, 0);
  const from = party.positions[id] ?? 0;
  const landed = clampPos(from + total);
  const tile = PARTY_BOARD[landed - 1];
  const to = clampPos(landed + (tile?.jump ?? 0));
  party.positions[id] = to;
  const move = { id, dice, total, from, landed, to, power: Math.max(0.2, Math.min(Number(power) || 0.6, 1)), event: null, others: [] };
  const name = room.players.get(id)?.name ?? '?';
  const best = dice.map((d) => d.type).sort((a, b) => LUCK[b] - LUCK[a])[0];

  if (SPECIAL[tile?.mode] && room.players.size > 1) {
    party.special = { type: SPECIAL[tile.mode], player: id };
    const what = { duelo: 'reta a otro en un duelo', todos: 'se enfrenta a todos los demás', coop: 'convoca un reto en equipo' }[tile.mode];
    move.event = { title: `${{ duelo: '⚔️', todos: '👊', coop: '🤝' }[tile.mode]} ${tile.label}`, text: `${name} ${what}. ¡A los móviles!`, good: true };
  } else if (tile?.mode === 'gracia') {
    const g = GRACIAS[tile.gracia];
    move.event = { title: `${g.icon} ${g.title}`, text: `${name} ${g.text}`, good: true };
    party.rules.push({ id: `g${party.turn}-${id}`, player: id, name, text: g.text, round: party.round - 1 });
  } else if (tile?.mode === 'norma') {
    const text = RULES[rnd(0, RULES.length - 1)];
    party.rules.push({ id: `${party.turn}-${id}`, player: id, name, text, round: party.round });
    move.event = { title: '📜 Nueva norma', text: `${name} ${text} hasta la próxima tirada`, good: false };
  } else if (tile?.mode === 'evento') {
    const good = Math.random() < LUCK[best];
    const list = good ? GOOD : BAD;
    const ev = list[rnd(0, list.length - 1)];
    move.event = { title: ev.title, text: `${name} ${ev.text}`, good };
    const others = Object.keys(party.positions).concat([...room.players.keys()]).filter((o, i, all) => o !== id && all.indexOf(o) === i);
    const set = (who, pos) => {
      move.others.push({ id: who, from: party.positions[who] ?? 0, to: pos });
      party.positions[who] = pos;
    };
    if (ev.id === 'advance') move.final = clampPos(to + ev.n);
    else if (ev.id === 'gold') party.bonus[id] = 'gold';
    else if (ev.id === 'skip') party.skip[id] = true;
    else if (ev.id === 'quake') for (const o of others) set(o, clampPos((party.positions[o] ?? 0) - ev.n));
    else if (others.length) {
      const sorted = others.sort((a, b) => (party.positions[b] ?? 0) - (party.positions[a] ?? 0));
      const other = ev.id === 'swap' ? sorted[0] : sorted[sorted.length - 1];
      move.final = party.positions[other] ?? 0;
      set(other, to);
    }
    if (move.final != null) party.positions[id] = move.final;
  }

  move.again = new Set(dice.map((d) => d.value)).size < dice.length && (party.positions[id] ?? 0) < PARTY_SIZE;
  if (move.again) {
    party.queue.unshift(id);
    party.redo = id;
  }
  party.move = move;
  party.turn += 1;
  if ((party.positions[id] ?? 0) >= PARTY_SIZE) {
    party.phase = 'finished';
    party.active = null;
    party.queue = [];
  }
  broadcast(room);
}

/** Vuelve al tablero y ordena a los jugadores según lo ganado en el reto. */
function advanceParty(room) {
  const party = room.party;
  if (!party) return;
  ctx.setTimer(room, 0);
  if (party.special) {
    const outcome = room.game?.outcome;
    room.game = null;
    party.special = null;
    party.phase = 'board';
    if (outcome) {
      const moves = Object.entries(outcome.deltas).filter(([pid]) => room.players.has(pid)).map(([pid, n]) => {
        const from = party.positions[pid] ?? 0;
        party.positions[pid] = clampPos(from + n);
        return { id: pid, from, to: party.positions[pid] };
      });
      party.island = { seq: ++party.fx, kind: 'duelo', good: outcome.good, title: outcome.title, text: outcome.text, moves };
      if (moves.some((m) => m.to >= PARTY_SIZE)) party.phase = 'finished';
    }
    // Si fue a mitad de la ronda de tiradas, sigue el siguiente jugador.
    if (party.phase === 'board' && party.step === 'roll') return nextThrower(room);
    return broadcast(room);
  }
  room.game = null;
  const gains = [...room.players.values()].map((p) => [p.id, p.score - (party.before[p.id] ?? p.score)]).filter(([, g]) => g > 0);
  party.ranks = Object.fromEntries(gains.map(([id, g]) => [id, 1 + gains.filter(([, other]) => other > g).length]));
  party.step = 'roll';
  party.phase = 'board';
  broadcast(room);
}

function validOrigin(origin) {
  return typeof origin === 'string' && /^https?:\/\/[a-z0-9.\-:[\]_]+$/i.test(origin) && origin.length < 200;
}

function resolveBaseUrl(origin) {
  if (PUBLIC_URL) return PUBLIC_URL;
  if (validOrigin(origin)) return origin.replace(/\/+$/, '');
  return `http://localhost:${PORT}`;
}

async function makeQr(url) {
  return QRCode.toDataURL(url, {
    width: 720,
    margin: 1,
    errorCorrectionLevel: 'M',
    color: { dark: '#0A0618', light: '#FFFFFF' }
  });
}

function attachHost(socket, room) {
  if (room.hostSocketId && room.hostSocketId !== socket.id) {
    const old = io.sockets.sockets.get(room.hostSocketId);
    if (old) {
      old.emit('host:replaced');
      old.data = {};
    }
  }
  room.hostSocketId = socket.id;
  room.hostConnected = true;
  room.lastActivity = Date.now();
  socket.data = { role: 'host', code: room.code };
}

/** Saca al socket de la sala en la que estuviera (al desconectar o cambiar de rol). */
function detachSocket(socket) {
  const d = socket.data || {};
  if (!d.role) return;
  socket.data = {};
  const room = rooms.get(d.code);
  if (!room) return;

  if (d.role === 'host') {
    if (room.hostSocketId === socket.id) {
      room.hostSocketId = null;
      room.hostConnected = false;
      room.lastActivity = Date.now();
      broadcast(room);
    }
    return;
  }

  if (d.role === 'player') {
    const p = room.players.get(d.playerId);
    if (!p || p.socketId !== socket.id) return;
    p.socketId = null;
    p.connected = false;
    room.lastActivity = Date.now();
    const mod = room.game ? games[room.game.mode] : null;
    if (mod?.onPlayerLeave) {
      try {
        mod.onPlayerLeave(room.game, room, ctx, p);
      } catch (err) {
        console.error('[onPlayerLeave]', err);
      }
    }
    broadcast(room);
  }
}

function clearAvatar(room, player) {
  if (player.avatarId) {
    deleteMedia(room.code, player.avatarId);
    player.avatarId = null;
    player.avatar = null;
  }
}

// ---------------------------------------------------------------- Socket.IO

io.on('connection', (socket) => {
  // --- Anfitrión ---
  socket.on('host:create', async (payload = {}) => {
    try {
      if (rooms.size >= MAX_ROOMS) return notice(socket, 'Hay demasiadas salas abiertas. Inténtalo en un rato.');
      detachSocket(socket);
      const room = newRoom();
      const base = resolveBaseUrl(payload.origin);
      room.joinUrl = `${base}/play?room=${room.code}`;
      room.qr = await makeQr(room.joinUrl);
      attachHost(socket, room);
      socket.emit('host:joined', { hostKey: room.hostKey, ...hostState(room) });
    } catch (err) {
      console.error('[host:create]', err);
      notice(socket, 'No se pudo crear la sala. Recarga e inténtalo de nuevo.');
    }
  });

  socket.on('host:rejoin', (payload = {}) => {
    const code = String(payload.code || '').toUpperCase();
    const room = rooms.get(code);
    if (!room || typeof payload.hostKey !== 'string' || payload.hostKey !== room.hostKey) {
      socket.emit('host:missing', { message: 'Esa sala ya no existe o se cerró.' });
      return;
    }
    detachSocket(socket);
    attachHost(socket, room);
    socket.emit('host:joined', { hostKey: room.hostKey, ...hostState(room) });
    broadcast(room);
  });

  socket.on('host:settings', (payload = {}) => {
    if (socket.data.role !== 'host') return;
    const room = rooms.get(socket.data.code);
    if (!room) return;
    if (room.game) return;
    if (payload.spicy !== undefined) room.settings.spicy = normalizeSpicy(payload.spicy);
    if (payload.rounds !== undefined) room.settings.rounds = clampInt(payload.rounds, 3, 20, room.settings.rounds);
    room.lastActivity = Date.now();
    broadcast(room);
  });

  socket.on('host:start', (payload = {}) => {
    if (socket.data.role !== 'host') return;
    const room = rooms.get(socket.data.code);
    if (!room) return;
    const isParty = payload.mode === 'party';
    const mod = isParty ? null : games[payload.mode];
    if (!isParty && !mod) return notice(socket, 'Ese modo no existe.');
    if (connectedPlayersOf(room).length < (mod?.minPlayers ?? 2)) {
      return notice(socket, 'Hacen falta al menos 2 jugadores conectados para empezar.');
    }
    try {
      if (isParty) {
        room.party = newParty();
        room.game = null;
        broadcast(room);
      } else {
        room.party = null;
        launchGame(room, payload.mode, {});
      }
      room.lastActivity = Date.now();
      broadcast(room);
    } catch (err) {
      console.error('[host:start]', err);
      room.game = null;
      room.party = null;
      notice(socket, 'No se pudo empezar la partida. Inténtalo otra vez.');
    }
  });

  socket.on('host:action', (payload = {}) => {
    if (socket.data.role !== 'host') return;
    const room = rooms.get(socket.data.code);
    if (!room) return;
    room.lastActivity = Date.now();
    try {
      // Tablero del Modo Fiesta: tirar el dado no necesita ningún minijuego activo.
      if (payload.type === 'roll') {
        rollParty(room);
        return;
      }
      if (!room.game) return;
      const mod = games[room.game.mode];
      // En Modo Fiesta, "next" sobre una prueba terminada vuelve al tablero.
      const partyTurn = payload.type === 'next' && room.party && (
        room.game.phase === 'done' ||
        (room.game.mode === 'foto' && room.game.phase === 'reveal')
      );
      if (partyTurn) return advanceParty(room);
      if (!mod?.hostAction) return;
      mod.hostAction(room.game, room, ctx, payload);
    } catch (err) {
      console.error('[host:action]', err);
    }
  });

  socket.on('host:lobby', () => {
    if (socket.data.role !== 'host') return;
    const room = rooms.get(socket.data.code);
    if (!room) return;
    ctx.setTimer(room, 0);
    room.game = null;
    room.party = null;
    room.lastActivity = Date.now();
    broadcast(room);
  });

  socket.on('host:resetScores', () => {
    if (socket.data.role !== 'host') return;
    const room = rooms.get(socket.data.code);
    if (!room || room.game) return;
    for (const p of room.players.values()) p.score = 0;
    broadcast(room);
  });

  socket.on('host:kick', (payload = {}) => {
    if (socket.data.role !== 'host') return;
    const room = rooms.get(socket.data.code);
    if (!room || room.game) return;
    const p = room.players.get(String(payload.playerId || ''));
    if (!p) return;
    if (p.socketId) {
      io.to(p.socketId).emit('player:kicked');
      const s = io.sockets.sockets.get(p.socketId);
      if (s) s.data = {};
    }
    clearAvatar(room, p);
    room.players.delete(p.id);
    room.lastActivity = Date.now();
    broadcast(room);
  });

  socket.on('host:close', () => {
    if (socket.data.role !== 'host') return;
    const room = rooms.get(socket.data.code);
    if (!room) return;
    for (const p of room.players.values()) {
      if (p.socketId) {
        io.to(p.socketId).emit('room:closed');
        const s = io.sockets.sockets.get(p.socketId);
        if (s) s.data = {};
      }
    }
    socket.data = {};
    socket.emit('room:closed');
    destroyRoom(room);
  });

  // --- Jugadores ---
  socket.on('lobby:join', (payload = {}, ack) => {
    const reply = typeof ack === 'function' ? ack : () => {};
    const code = String(payload.code || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4);
    const room = rooms.get(code);
    if (!room) return reply({ ok: false, error: 'No existe ninguna sala con ese código. Míralo otra vez.' });

    const pid = String(payload.playerId || '');
    if (!/^[A-Za-z0-9_-]{8,64}$/.test(pid)) return reply({ ok: false, error: 'Sesión no válida. Recarga la página.' });

    const name = cleanText(payload.name, 16);
    const existing = room.players.get(pid);

    if (!existing) {
      if (room.game) return reply({ ok: false, error: 'La partida ya ha empezado. Espera a que vuelvan al lobby.' });
      if (room.players.size >= MAX_PLAYERS) return reply({ ok: false, error: 'La sala está llena (máximo 16).' });
      if (!name) return reply({ ok: false, error: 'Pon un nombre para entrar.' });

      let avatar = null;
      if (typeof payload.avatar === 'string' && payload.avatar.length) {
        const saved = putMedia(room.code, payload.avatar, 'avatar');
        if (!saved.ok) return reply({ ok: false, error: saved.error });
        avatar = saved;
      }

      const player = {
        id: pid,
        name,
        score: 0,
        connected: true,
        socketId: socket.id,
        avatar: avatar?.path ?? null,
        avatarId: avatar?.id ?? null,
        joinedAt: Date.now()
      };
      room.players.set(pid, player);
      socket.data = { role: 'player', code: room.code, playerId: pid };
      room.lastActivity = Date.now();
      reply({ ok: true, ...playerState(room, player) });
      broadcast(room);
      return;
    }

    // Reconexión (o actualización desde el lobby)
    let newAvatar = null;
    if (typeof payload.avatar === 'string' && payload.avatar.length) {
      const saved = putMedia(room.code, payload.avatar, 'avatar');
      if (saved.ok) newAvatar = saved;
      else if (!room.game) {
        // En el lobby avisamos; en partida simplemente ignoramos la imagen inválida.
        return reply({ ok: false, error: saved.error });
      }
    }

    if (!room.game) {
      if (name) existing.name = name;
      if (newAvatar) {
        clearAvatar(room, existing);
        existing.avatar = newAvatar.path;
        existing.avatarId = newAvatar.id;
      }
    } else if (newAvatar) {
      deleteMedia(room.code, newAvatar.id); // no se cambia el avatar a mitad de partida
    }

    if (existing.socketId && existing.socketId !== socket.id) {
      const old = io.sockets.sockets.get(existing.socketId);
      if (old) {
        old.emit('player:replaced');
        old.data = {};
      }
    }
    existing.socketId = socket.id;
    existing.connected = true;
    socket.data = { role: 'player', code: room.code, playerId: pid };
    room.lastActivity = Date.now();
    reply({ ok: true, ...playerState(room, existing) });
    broadcast(room);
  });

  socket.on('lobby:update', (payload = {}) => {
    if (socket.data.role !== 'player') return;
    const room = rooms.get(socket.data.code);
    const p = room?.players.get(socket.data.playerId);
    if (!room || !p || room.game) return;

    const name = cleanText(payload.name, 16);
    if (name) p.name = name;
    if (typeof payload.avatar === 'string' && payload.avatar.length) {
      const saved = putMedia(room.code, payload.avatar, 'avatar');
      if (saved.ok) {
        clearAvatar(room, p);
        p.avatar = saved.path;
        p.avatarId = saved.id;
      }
    }
    room.lastActivity = Date.now();
    broadcast(room);
  });

  // El móvil del jugador al que le toca: agitar (se ve en directo) y lanzar.
  socket.on('party:shake', (payload = {}) => {
    if (socket.data.role !== 'player') return;
    const room = rooms.get(socket.data.code);
    if (room?.party?.active !== socket.data.playerId || room.party.move || !room.hostSocketId) return;
    io.to(room.hostSocketId).volatile.emit('party:shake', { power: Math.max(0, Math.min(Number(payload.power) || 0, 1)) });
  });

  socket.on('party:throw', (payload = {}) => {
    if (socket.data.role !== 'player') return;
    const room = rooms.get(socket.data.code);
    if (room?.party?.active === socket.data.playerId) throwDice(room, payload.power);
  });

  socket.on('host:party', (payload = {}) => {
    if (socket.data.role !== 'host') return;
    const room = rooms.get(socket.data.code);
    const party = room?.party;
    if (!party) return;
    if (payload.type === 'throw') throwDice(room, 0.6);
    else if (payload.type === 'done' && party.move && payload.turn === party.turn && party.phase === 'board') nextThrower(room);
    else if (payload.type === 'broke') {
      const rule = party.rules.find((r) => r.id === payload.id);
      if (!rule) return;
      party.rules = party.rules.filter((r) => r !== rule);
      party.positions[rule.player] = clampPos((party.positions[rule.player] ?? 0) - 4);
      broadcast(room);
    }
  });

  socket.on('game:action', (payload = {}) => {
    if (socket.data.role !== 'player') return;
    const room = rooms.get(socket.data.code);
    const player = room?.players.get(socket.data.playerId);
    if (!room?.game || !player) return;
    const mod = games[room.game.mode];
    if (!mod?.playerAction) return;
    room.lastActivity = Date.now();
    try {
      mod.playerAction(room.game, room, ctx, player, payload);
    } catch (err) {
      console.error('[game:action]', err);
    }
  });

  socket.on('reaction', (payload = {}) => {
    if (socket.data.role !== 'player') return;
    const room = rooms.get(socket.data.code);
    const player = room?.players.get(socket.data.playerId);
    if (!room || !player) return;
    const emoji = String(payload.emoji || '');
    if (!ALLOWED_EMOJI.has(emoji)) return;
    const now = Date.now();
    if (socket._lastReaction && now - socket._lastReaction < 280) return;
    socket._lastReaction = now;
    if (room.hostSocketId) {
      io.to(room.hostSocketId).emit('reaction', { emoji, name: player.name });
    }
  });

  socket.on('disconnect', () => {
    detachSocket(socket);
  });
});

// ---------------------------------------------------------------- Limpieza

setInterval(() => {
  const now = Date.now();
  for (const room of rooms.values()) {
    const nobody = !room.hostConnected && connectedPlayersOf(room).length === 0;
    if (nobody && now - room.lastActivity > EMPTY_ROOM_TTL_MS) {
      destroyRoom(room);
    }
  }
}, 10 * 60 * 1000).unref();

// ---------------------------------------------------------------- Arranque

server.listen(PORT, '0.0.0.0', () => {
  console.log('');
  console.log('  🎉  LA PREVIA — servidor listo');
  console.log(`      Local:      http://localhost:${PORT}`);
  if (PUBLIC_URL) console.log(`      Público:    ${PUBLIC_URL}`);
  console.log('');
});
