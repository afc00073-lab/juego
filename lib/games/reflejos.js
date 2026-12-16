import { clampInt } from '../util.js';
import { connectedPlayers } from './common.js';

// DUELO DE REFLEJOS — espera la señal y toca el más rápido.
// La pantalla se pone en rojo y luego aparece la señal. Quien toque antes se queda
// sin puntos en esa ronda. Podio: +400 / +250 / +150, y +60 por participar.

const INTRO_MS = 4500;
const GO_MS = 7000;
const REVEAL_MS = 10000;
const PLACES = [400, 250, 150];
const PARTICIPATION_POINTS = 60;

export default {
  id: 'reflejos',
  minPlayers: 2,

  create(room, opts) {
    const rounds = clampInt(opts?.rounds ?? room.settings.rounds, 2, 10, 4);
    return {
      mode: 'reflejos',
      phase: 'intro',
      round: 0,
      totalRounds: rounds,
      taps: new Map(),
      goAt: null,
      result: null,
      endsAt: null
    };
  },

  start(game, room, ctx) {
    ctx.setTimer(room, INTRO_MS, (r, c) => beginWait(r, c));
  },

  hostAction(game, room, ctx, action) {
    if (action?.type !== 'next') return;
    if (game.phase === 'wait') go(room, ctx);
    else if (game.phase === 'go') reveal(room, ctx);
    else if (game.phase === 'reveal') beginWait(room, ctx);
  },

  playerAction(game, room, ctx, player, action) {
    if (action?.type !== 'tap') return;

    if (game.phase === 'wait') {
      if (!game.taps.has(player.id)) {
        game.taps.set(player.id, { ms: null, falseStart: true });
        ctx.broadcast(room);
      }
      return;
    }

    if (game.phase !== 'go' || !game.goAt) return;
    const previous = game.taps.get(player.id);
    if (previous?.falseStart) return;
    if (previous) return; // ya ha tocado; vale el primer toque
    game.taps.set(player.id, { ms: Math.max(0, Date.now() - game.goAt), falseStart: false });
    if (connectedPlayers(room).every((p) => game.taps.has(p.id))) return reveal(room, ctx);
    ctx.broadcast(room);
  },

  onPlayerLeave(game, room, ctx) {
    if (game.phase === 'go' && connectedPlayers(room).every((p) => game.taps.has(p.id))) reveal(room, ctx);
  },

  hostState(game, room) {
    return publicState(game, room, null);
  },

  playerState(game, room, player) {
    return publicState(game, room, player);
  }
};

function pub(p) {
  return { id: p.id, name: p.name, avatar: p.avatar };
}

function publicState(game, room, player) {
  const connected = connectedPlayers(room);
  const base = {
    mode: 'reflejos',
    phase: game.phase,
    round: game.round,
    totalRounds: game.totalRounds,
    endsAt: game.endsAt,
    connectedCount: connected.length,
    tapsCount: [...game.taps.values()].filter((t) => !t.falseStart).length,
    falseStarts: [...game.taps.values()].filter((t) => t.falseStart).length
  };

  if (game.phase === 'go') base.goAt = game.goAt;
  if (game.phase === 'reveal' && game.result) base.result = game.result;

  if (player) {
    const mine = game.taps.get(player.id) ?? null;
    base.myTap = mine;
    base.myFalseStart = Boolean(mine?.falseStart);
    if (game.phase === 'reveal' && game.result) {
      const row = game.result.ranking.find((r) => r.id === player.id);
      base.myPlace = row?.place ?? null;
      base.myMs = row?.ms ?? mine?.ms ?? null;
      base.myGain = game.result.gains[player.id] ?? 0;
    }
  }

  return base;
}

function beginWait(room, ctx) {
  const game = room.game;
  if (!game || game.mode !== 'reflejos') return;
  if (game.round >= game.totalRounds) {
    game.phase = 'done';
    game.result = null;
    game.goAt = null;
    ctx.setTimer(room, 0);
    ctx.broadcast(room);
    return;
  }

  game.round += 1;
  game.taps = new Map();
  game.goAt = null;
  game.result = null;
  game.phase = 'wait';
  const delay = 1500 + Math.random() * 7500; // muy imprevisible
  ctx.setTimer(room, delay, (r, c) => go(r, c));
  // No enseñamos la cuenta atrás: la gracia es no saber cuándo llega la señal.
  game.endsAt = null;
  ctx.broadcast(room);
}

function go(room, ctx) {
  const game = room.game;
  if (!game || game.mode !== 'reflejos' || game.phase !== 'wait') return;
  game.phase = 'go';
  game.goAt = Date.now();
  ctx.setTimer(room, GO_MS, (r, c) => reveal(r, c));
  game.endsAt = game.goAt + GO_MS;
  ctx.broadcast(room);
}

function reveal(room, ctx) {
  const game = room.game;
  if (!game || game.mode !== 'reflejos' || (game.phase !== 'go' && game.phase !== 'wait')) return;

  const rows = connectedPlayers(room).map((p) => {
    const tap = game.taps.get(p.id);
    return {
      ...pub(p),
      ms: tap && !tap.falseStart ? tap.ms : null,
      falseStart: Boolean(tap?.falseStart),
      place: null,
      gain: 0
    };
  });

  const ranked = rows
    .filter((r) => typeof r.ms === 'number')
    .sort((a, b) => a.ms - b.ms);

  ranked.forEach((row, i) => {
    row.place = i + 1;
    const points = PLACES[i] ?? PARTICIPATION_POINTS;
    row.gain = points;
    const p = room.players.get(row.id);
    if (p) p.score += points;
  });

  const gains = {};
  for (const row of ranked) gains[row.id] = row.gain;

  const ranking = [...ranked, ...rows.filter((r) => typeof r.ms !== 'number')];

  game.result = {
    ranking,
    gains,
    noTaps: rows.filter((r) => typeof r.ms !== 'number' && !r.falseStart).length,
    falseStarts: rows.filter((r) => r.falseStart).length
  };
  game.phase = 'reveal';
  ctx.setTimer(room, REVEAL_MS, (r, c) => beginWait(r, c));
  ctx.broadcast(room);
}
