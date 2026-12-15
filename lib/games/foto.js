import { FOTO_RETOS } from '../content.js';
import { shuffle, sample } from '../util.js';
import { putMedia } from '../media.js';
import { connectedPlayers, everyoneDid } from './common.js';

// DIBUJA LA FOTO — selfie con reto + filtro, y luego otro te la interviene.
// 1) Cada uno se hace una foto con un reto secreto (cámara + filtros en el móvil).
// 2) Se reparten las fotos en círculo: nadie dibuja sobre la suya.
// 3) Cada uno dibuja encima de la foto que le toca.
// 4) El grupo vota el dibujo más gracioso.

const INTRO_MS = 4500;
const SELFIE_MS = 105000;
const DRAW_MS = 165000;
const VOTE_MS = 50000;
const WIN_POINTS = 300;
const PARTICIPATION_POINTS = 100;

export default {
  id: 'foto',
  minPlayers: 2,

  create(room) {
    const pool = FOTO_RETOS.filter((p) => room.settings.spicy === 'atrevido' || p.level === 'suave');
    const retos = new Map();
    const chosen = sample(pool, room.players.size);
    [...room.players.keys()].forEach((id, i) => retos.set(id, chosen[i]?.text ?? 'Haz tu mejor cara de póker.'));
    return {
      mode: 'foto',
      phase: 'intro',
      retos,
      photos: new Map(), // playerId -> url de su selfie
      assign: new Map(), // dibujante -> dueño de la foto
      drawings: new Map(), // dibujante -> url de su obra
      votes: new Map(), // votante -> dibujante favorito
      results: null,
      winners: [],
      gains: {},
      aborted: null,
      endsAt: null
    };
  },

  start(game, room, ctx) {
    ctx.setTimer(room, INTRO_MS, (r, c) => startSelfie(r, c));
  },

  hostAction(game, room, ctx, action) {
    if (action?.type !== 'next') return;
    if (game.phase === 'selfie') {
      if (game.photos.size >= 2) beginDraw(room, ctx);
    } else if (game.phase === 'draw') {
      if (game.drawings.size >= 1) beginVote(room, ctx);
    } else if (game.phase === 'vote') {
      revealVotes(room, ctx);
    }
  },

  playerAction(game, room, ctx, player, action) {
    if (!action || typeof action !== 'object') return;

    if (action.type === 'photo' && game.phase === 'selfie') {
      const saved = putMedia(room.code, action.data, 'photo');
      if (!saved.ok) return;
      game.photos.set(player.id, saved.path);
      if (everyoneDid(room, game.photos)) return beginDraw(room, ctx);
      ctx.broadcast(room);
      return;
    }

    if (action.type === 'drawing' && game.phase === 'draw') {
      if (!game.assign.has(player.id)) return;
      const saved = putMedia(room.code, action.data, 'drawing');
      if (!saved.ok) return;
      game.drawings.set(player.id, saved.path);
      if (allDrawersDone(room)) return beginVote(room, ctx);
      ctx.broadcast(room);
      return;
    }

    if (action.type === 'vote' && game.phase === 'vote') {
      const targetId = String(action.targetId ?? '');
      if (!game.drawings.has(targetId) || targetId === player.id) return;
      game.votes.set(player.id, targetId);
      if (everyoneDid(room, game.votes)) return revealVotes(room, ctx);
      ctx.broadcast(room);
    }
  },

  onPlayerLeave(game, room, ctx) {
    if (game.phase === 'selfie' && everyoneDid(room, game.photos)) {
      if (game.photos.size >= 2) beginDraw(room, ctx);
    } else if (game.phase === 'draw' && allDrawersDone(room)) {
      beginVote(room, ctx);
    } else if (game.phase === 'vote' && everyoneDid(room, game.votes)) {
      revealVotes(room, ctx);
    }
  },

  hostState(game, room) {
    const base = {
      mode: 'foto',
      phase: game.phase,
      endsAt: game.endsAt,
      connectedCount: connectedPlayers(room).length,
      aborted: game.aborted || null
    };

    if (game.phase === 'selfie') {
      base.photos = [...game.photos.entries()]
        .filter(([id]) => room.players.has(id))
        .map(([id, url]) => {
          const p = room.players.get(id);
          return { id, url, name: p.name, avatar: p.avatar };
        });
      base.submittedCount = game.photos.size;
    }

    if (game.phase === 'draw') {
      base.drawers = [...game.assign.keys()]
        .filter((id) => room.players.has(id))
        .map((id) => {
          const p = room.players.get(id);
          return { id, name: p.name, avatar: p.avatar, done: game.drawings.has(id) };
        });
      base.submittedCount = game.drawings.size;
      base.total = game.assign.size;
    }

    if (game.phase === 'vote') {
      base.drawings = [...game.drawings.entries()].map(([id, url], i) => ({ id, url, n: i + 1 }));
      base.votesCount = game.votes.size;
    }

    if (game.phase === 'reveal' && game.results) {
      base.results = game.results;
      base.winners = game.winners;
      base.gains = Object.entries(game.gains)
        .map(([id, points]) => {
          const p = room.players.get(id);
          return p ? { id, name: p.name, avatar: p.avatar, points } : null;
        })
        .filter(Boolean);
    }

    if (game.phase === 'done') {
      base.results = game.results || [];
      base.winners = game.winners;
    }

    return base;
  },

  playerState(game, room, player) {
    const base = {
      mode: 'foto',
      phase: game.phase,
      endsAt: game.endsAt,
      aborted: game.aborted || null
    };

    if (game.phase === 'intro' || game.phase === 'selfie') {
      base.myReto = game.retos.get(player.id) ?? null;
      base.myPhoto = game.photos.get(player.id) ?? null;
      base.submittedCount = game.photos.size;
      base.connectedCount = connectedPlayers(room).length;
    }

    if (game.phase === 'draw') {
      const targetId = game.assign.get(player.id) ?? null;
      const owner = targetId ? room.players.get(targetId) : null;
      base.assigned = Boolean(targetId);
      base.targetPhoto = targetId ? game.photos.get(targetId) ?? null : null;
      base.targetOwner = owner ? { id: owner.id, name: owner.name, avatar: owner.avatar } : null;
      base.myDrawing = game.drawings.get(player.id) ?? null;
    }

    if (game.phase === 'vote') {
      base.drawings = [...game.drawings.entries()].map(([id, url], i) => ({ id, url, n: i + 1 }));
      base.myVote = game.votes.get(player.id) ?? null;
      base.connectedCount = connectedPlayers(room).length;
      base.votesCount = game.votes.size;
    }

    if (game.phase === 'reveal' && game.results) {
      base.results = game.results;
      base.winners = game.winners;
      base.myGain = game.gains[player.id] ?? 0;
    }

    if (game.phase === 'done') {
      base.results = game.results || [];
      base.winners = game.winners;
    }

    return base;
  }
};

function allDrawersDone(room) {
  const game = room.game;
  if (!game) return false;
  const activeDrawers = connectedPlayers(room).filter((p) => game.assign.has(p.id));
  return activeDrawers.length > 0 && activeDrawers.every((p) => game.drawings.has(p.id));
}

function startSelfie(room, ctx) {
  const game = room.game;
  if (!game || game.mode !== 'foto') return;
  game.phase = 'selfie';
  ctx.setTimer(room, SELFIE_MS, (r, c) => {
    if (r.game?.mode === 'foto' && r.game.phase === 'selfie') beginDraw(r, c);
  });
  ctx.broadcast(room);
}

function beginDraw(room, ctx) {
  const game = room.game;
  if (!game || game.mode !== 'foto' || game.phase !== 'selfie') return;
  const active = connectedPlayers(room)
    .filter((p) => game.photos.has(p.id))
    .map((p) => p.id);
  if (active.length < 2) {
    return abort(room, ctx, 'No hubo fotos suficientes para repartir. ¡La próxima vez, todos a la cámara!');
  }
  // Reparto en círculo: nadie dibuja sobre su propia foto y cada foto recibe exactamente un dibujo.
  const ring = shuffle(active);
  game.assign = new Map();
  ring.forEach((drawerId, i) => {
    game.assign.set(drawerId, ring[(i + 1) % ring.length]);
  });
  game.drawings = new Map();
  game.votes = new Map();
  game.results = null;
  game.winners = [];
  game.gains = {};
  game.phase = 'draw';
  ctx.setTimer(room, DRAW_MS, (r, c) => {
    if (r.game?.mode === 'foto' && r.game.phase === 'draw') beginVote(r, c);
  });
  ctx.broadcast(room);
}

function beginVote(room, ctx) {
  const game = room.game;
  if (!game || game.mode !== 'foto' || game.phase !== 'draw') return;
  const drawerIds = [...game.drawings.keys()].filter((id) => room.players.has(id));
  if (!drawerIds.length) {
    return abort(room, ctx, 'Nadie llegó a dibujar nada. ¡Se acabó el tiempo!');
  }
  game.votes = new Map();
  game.phase = 'vote';
  ctx.setTimer(room, VOTE_MS, (r, c) => revealVotes(r, c));
  ctx.broadcast(room);
}

function revealVotes(room, ctx) {
  const game = room.game;
  if (!game || game.mode !== 'foto' || game.phase !== 'vote') return;

  const counts = new Map();
  for (const [voterId, targetId] of game.votes) {
    if (!room.players.has(voterId)) continue;
    if (!game.drawings.has(targetId)) continue;
    counts.set(targetId, (counts.get(targetId) ?? 0) + 1);
  }
  const results = [...game.drawings.entries()]
    .map(([id, url]) => {
      const p = room.players.get(id);
      return {
        id,
        url,
        name: p?.name ?? '?',
        avatar: p?.avatar ?? null,
        votes: counts.get(id) ?? 0
      };
    })
    .sort((a, b) => b.votes - a.votes);
  const maxVotes = results[0]?.votes ?? 0;
  const winners = maxVotes > 0 ? results.filter((r) => r.votes === maxVotes).map((r) => r.id) : [];
  const winnerSet = new Set(winners);

  const gains = {};
  for (const r of results) {
    const p = room.players.get(r.id);
    if (!p) continue;
    const gain = winnerSet.has(r.id) ? WIN_POINTS : PARTICIPATION_POINTS;
    p.score += gain;
    gains[r.id] = gain;
  }

  game.results = results;
  game.winners = winners;
  game.gains = gains;
  game.phase = 'reveal';
  game.endsAt = null;
  ctx.setTimer(room, 0);
  ctx.broadcast(room);
}

function abort(room, ctx, message) {
  const game = room.game;
  if (!game) return;
  game.phase = 'done';
  game.aborted = message;
  game.endsAt = null;
  game.results = [];
  game.winners = [];
  ctx.setTimer(room, 0);
  ctx.broadcast(room);
}
