import { ACTUAR } from '../content.js';
import { shuffle, sample, clampInt } from '../util.js';
import { connectedPlayers } from './common.js';

// MÍMICA, TABÚ Y CINE: por turnos, uno recibe la carta secreta y los demás adivinan.
const INTRO_MS = 4000;
const ACT_MS = { mimica: 45000, tabu: 45000, cine: 45000 };
const RESULT_MS = 8000;

export default {
  id: 'mimica',
  minPlayers: 2,

  create(room, opts = {}) {
    const order = shuffle(connectedPlayers(room).map((p) => p.id));
    const total = clampInt(opts.rounds ?? Math.min(room.settings.rounds, 12), 1, 12, 6);
    // Se van turnando mímica, tabú y cine, para que no toque siempre lo mismo.
    const kinds = shuffle(['mimica', 'tabu', 'cine']);
    const decks = Object.fromEntries(kinds.map((k) => [k, sample(ACTUAR.filter((c) => c.kind === k), total)]));
    const cards = Array.from({ length: total }, (_, i) => decks[kinds[i % 3]][Math.floor(i / 3)]);
    return {
      mode: 'mimica', phase: 'intro', round: 0, totalRounds: total, order,
      cards, card: null, actor: null, ok: null, endsAt: null
    };
  },

  start(game, room, ctx) {
    ctx.setTimer(room, INTRO_MS, (r, c) => next(r, c));
  },

  hostAction(game, room, ctx, action) {
    if (action?.type !== 'next') return;
    if (game.phase === 'ready' || game.phase === 'act') resolve(room, ctx, false);
    else if (game.phase === 'result') next(room, ctx);
  },

  playerAction(game, room, ctx, player, action) {
    const isActor = player.id === game.actor;
    if (action?.type === 'go' && game.phase === 'ready' && isActor) {
      game.phase = 'act';
      ctx.setTimer(room, ACT_MS[game.card.kind], (r, c) => resolve(r, c, false));
      ctx.broadcast(room);
    } else if (action?.type === 'ok' && game.phase === 'act' && isActor) {
      resolve(room, ctx, true);
    } else if (action?.type === 'fail' && game.phase === 'act' && (isActor || game.card.kind === 'tabu')) {
      resolve(room, ctx, false);
    }
  },

  onPlayerLeave(game, room, ctx, player) {
    if (player.id === game.actor && (game.phase === 'ready' || game.phase === 'act')) resolve(room, ctx, false);
  },

  hostState(game, room) {
    return base(game, room);
  },

  playerState(game, room, player) {
    const mine = player.id === game.actor;
    // La carta solo viaja al móvil de quien actúa.
    return { ...base(game, room), isActor: mine, card: mine && game.card ? game.card : null };
  }
};

function base(game, room) {
  const p = room.players.get(game.actor);
  return {
    mode: 'mimica', phase: game.phase, round: game.round, totalRounds: game.totalRounds, endsAt: game.endsAt,
    kind: game.card?.kind ?? null, ok: game.ok,
    actor: p ? { id: p.id, name: p.name, avatar: p.avatar } : null,
    answer: game.phase === 'result' ? game.card?.text : null
  };
}

function next(room, ctx) {
  const game = room.game;
  if (!game || game.mode !== 'mimica') return;
  const here = game.order.filter((id) => room.players.get(id)?.connected);
  if (game.round >= game.totalRounds || !here.length) {
    game.phase = 'done';
    ctx.setTimer(room, 0);
    return ctx.broadcast(room);
  }
  game.card = game.cards[game.round];
  game.actor = here[game.round % here.length];
  game.round += 1;
  game.ok = null;
  game.phase = 'ready';
  ctx.setTimer(room, 0);
  ctx.broadcast(room);
}

function resolve(room, ctx, ok) {
  const game = room.game;
  if (!game || game.mode !== 'mimica' || !['ready', 'act'].includes(game.phase)) return;
  game.ok = ok;
  if (ok) {
    for (const p of connectedPlayers(room)) p.score += p.id === game.actor ? 200 : 50;
  }
  game.phase = 'result';
  ctx.setTimer(room, RESULT_MS, (r, c) => next(r, c));
  ctx.broadcast(room);
}
