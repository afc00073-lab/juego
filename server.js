import express from 'express';
import http from 'node:http';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import QRCode from 'qrcode';
import { Server } from 'socket.io';

import { genCode, cleanText, clampInt, normalizeSpicy } from './lib/util.js';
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

const PARTY_BOARD = [
  { mode: 'reflejos', opts: { rounds: 2 }, label: 'Duelo de reflejos' },
  { mode: 'saber', opts: { rounds: 4 }, label: 'El Saber es Poder' },
  { mode: 'mentira', opts: { rounds: 3 }, label: 'Mentira piadosa' },
  { mode: 'quien', opts: { rounds: 4 }, label: '¿Quién es más...?' },
  { mode: 'impostor', opts: { rounds: 3 }, label: 'El impostor' },
  { mode: 'nunca', opts: { rounds: 5 }, label: 'Yo nunca' },
  { mode: 'reflejos', opts: { rounds: 3 }, label: 'Duelo de reflejos' },
  { mode: 'sido', opts: {}, label: '¿Has sido tú?' },
  { mode: 'parejas', opts: { rounds: 4 }, label: 'Pareja perfecta' },
  { mode: 'mentira', opts: { rounds: 3 }, label: 'Mentira piadosa' },
  { mode: 'retos', opts: { rounds: 2 }, label: 'Retos en pareja' },
  { mode: 'impostor', opts: { rounds: 3 }, label: 'El impostor' },
  { mode: 'saber', opts: { rounds: 4 }, label: 'El Saber es Poder' },
  { mode: 'nunca', opts: { rounds: 4 }, label: 'Yo nunca' },
  { mode: 'foto', opts: {}, label: 'Dibuja la foto' }
];

const PARTY_DICE_MAX = 3;

function partyInfo(room) {
  const party = room.party;
  if (!party) return null;
  const total = PARTY_BOARD.length;
  const position = Math.min(party.position ?? 0, total);
  const tile = party.phase === 'playing' && position > 0 ? PARTY_BOARD[position - 1] : null;
  return {
    phase: party.phase, // 'board' | 'playing' | 'finished'
    position,
    total,
    lastRoll: party.lastRoll ?? null,
    board: PARTY_BOARD.map((t, i) => ({ index: i + 1, mode: t.mode, label: t.label })),
    currentTile: tile ? { index: position, mode: tile.mode, label: tile.label } : null,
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

/** Tira el dado del tablero y lanza el minijuego de la casilla. */
function rollParty(room) {
  const party = room.party;
  if (!party || party.phase !== 'board' || room.game) return;
  const roll = 1 + Math.floor(Math.random() * PARTY_DICE_MAX);
  party.lastRoll = roll;
  party.position = Math.min((party.position ?? 0) + roll, PARTY_BOARD.length);
  const tile = PARTY_BOARD[party.position - 1];
  party.phase = 'playing';
  launchGame(room, tile.mode, tile.opts || {});
}

/** Vuelve al tablero (o marca la fiesta como terminada si ya estaba en la última casilla). */
function advanceParty(room) {
  const party = room.party;
  if (!party) return;
  ctx.setTimer(room, 0);
  room.game = null;
  party.phase = (party.position ?? 0) >= PARTY_BOARD.length ? 'finished' : 'board';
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
        room.party = { phase: 'board', position: 0, lastRoll: null };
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
