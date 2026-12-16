import { QUIEN } from '../content.js';
import { shuffle, sample, clampInt } from '../util.js';
import { connectedPlayers, everyoneDid } from './common.js';

// ¿QUIÉN ES MÁS...? — todos votan en secreto a quién encaja con la frase.
// El más señalado suma "puntos de infamia"; quien acierte la mayoría, también suma.

const VOTE_MS = 22000;
const REVEAL_MS = 8500;
const INTRO_MS = 3200;
const INFAMY_POINTS = 120;
const MATCH_POINTS = 80;

export default {
  id: 'quien',
  minPlayers: 2,

  create(room, opts) {
    const rounds = clampInt(opts?.rounds ?? room.settings.rounds, 3, 20, 8);
    const pool = QUIEN.filter((p) => room.settings.spicy === 'atrevido' || p.level === 'suave');
    const prompts = sample(pool, rounds);
    return {
      mode: 'quien',
      phase: 'intro',
      round: 0,
      totalRounds: prompts.length,
      prompts,
      votes: new Map(),
      jokers: new Map(), // playerId -> comodines gastados
      armed: new Set(),
      tally: null,
      topIds: null,
      gains: {},
      endsAt: null
    };
  },

  start(game, room, ctx) {
    ctx.setTimer(room, INTRO_MS, (r, c) => ask(r, c));
  },

  hostAction(game, room, ctx, action) {
    if (action?.type === 'next') {
      if (game.phase === 'vote') reveal(room, ctx);
      else if (game.phase === 'reveal') ask(room, ctx);
    }
  },

  playerAction(game, room, ctx, player, action) {
    if (game.phase !== 'vote') return;
    if (action?.type === 'joker') {
      if (game.armed.has(player.id)) game.armed.delete(player.id);
      else if ((game.jokers.get(player.id) ?? 0) < 2) game.armed.add(player.id);
      return ctx.broadcast(room);
    }
    if (action?.type !== 'vote') return;
    const target = room.players.get(String(action.targetId ?? ''));
    if (!target || target.id === player.id) return;
    game.votes.set(player.id, target.id); // se puede cambiar el voto hasta que se revele
    if (everyoneDid(room, game.votes)) return reveal(room, ctx);
    ctx.broadcast(room);
  },

  onPlayerLeave(game, room, ctx) {
    if (game.phase === 'vote' && everyoneDid(room, game.votes)) reveal(room, ctx);
  },

  hostState(game, room) {
    const prompt = currentPrompt(game);
    return {
      mode: 'quien',
      phase: game.phase,
      round: game.round,
      totalRounds: game.totalRounds,
      endsAt: game.endsAt,
      prompt: prompt ? `¿Quién tiene más papeletas para ${prompt.text}` : null,
      votesCount: game.votes.size,
      connectedCount: connectedPlayers(room).length,
      tally: game.tally ? tallyForHost(game, room) : null,
      topIds: game.topIds,
      gains: Object.entries(game.gains)
        .map(([id, points]) => {
          const p = room.players.get(id);
          return p ? { id, name: p.name, avatar: p.avatar, points } : null;
        })
        .filter(Boolean)
    };
  },

  playerState(game, room, player) {
    const prompt = currentPrompt(game);
    return {
      mode: 'quien',
      phase: game.phase,
      round: game.round,
      totalRounds: game.totalRounds,
      endsAt: game.endsAt,
      prompt: prompt ? `¿Quién tiene más papeletas para ${prompt.text}` : null,
      myVote: game.votes.get(player.id) ?? null,
      jokersLeft: 2 - (game.jokers.get(player.id) ?? 0),
      jokerOn: game.armed.has(player.id),
      votesCount: game.votes.size,
      connectedCount: connectedPlayers(room).length,
      topIds: game.topIds,
      iWasTop: game.topIds ? game.topIds.includes(player.id) : false,
      myGain: game.gains[player.id] ?? null,
      // En el reveal cada jugador ve el reparto completo con avatares.
      tally: game.tally ? game.tally.map((t) => ({ id: t.id, votes: t.votes })) : null
    };
  }
};

function currentPrompt(game) {
  if (game.phase === 'vote' || game.phase === 'reveal') return game.prompts[game.round - 1] ?? null;
  return null;
}

function tallyForHost(game, room) {
  return game.tally.map((t) => {
    const p = room.players.get(t.id);
    return { id: t.id, votes: t.votes, name: p?.name ?? '?', avatar: p?.avatar ?? null };
  });
}

function ask(room, ctx) {
  const game = room.game;
  if (!game || game.mode !== 'quien') return;
  if (game.round >= game.totalRounds) {
    game.phase = 'done';
    game.tally = null;
    game.topIds = null;
    game.gains = {};
    ctx.setTimer(room, 0);
    ctx.broadcast(room);
    return;
  }
  game.round += 1;
  game.votes = new Map();
  game.armed = new Set();
  game.tally = null;
  game.topIds = null;
  game.gains = {};
  game.phase = 'vote';
  ctx.setTimer(room, VOTE_MS, (r, c) => reveal(r, c));
  ctx.broadcast(room);
}

function reveal(room, ctx) {
  const game = room.game;
  if (!game || game.mode !== 'quien' || game.phase !== 'vote') return;

  const counts = new Map();
  const tallyIds = new Set();
  for (const targetId of game.votes.values()) {
    counts.set(targetId, (counts.get(targetId) ?? 0) + 1);
    tallyIds.add(targetId);
  }
  const tally = [...tallyIds]
    .map((id) => ({ id, votes: counts.get(id) }))
    .sort((a, b) => b.votes - a.votes || a.id.localeCompare(b.id));
  const maxVotes = tally[0]?.votes ?? 0;
  const topIds = maxVotes > 0 ? tally.filter((t) => t.votes === maxVotes).map((t) => t.id) : [];
  const topSet = new Set(topIds);

  const gains = {};
  for (const id of topIds) {
    const p = room.players.get(id);
    if (!p) continue;
    p.score += INFAMY_POINTS;
    gains[id] = (gains[id] ?? 0) + INFAMY_POINTS;
  }
  for (const voterId of game.armed) game.jokers.set(voterId, (game.jokers.get(voterId) ?? 0) + 1);
  for (const [voterId, targetId] of game.votes) {
    if (!topSet.has(targetId)) continue;
    const p = room.players.get(voterId);
    if (!p) continue;
    const pts = MATCH_POINTS * (game.armed.has(voterId) ? 2 : 1);
    p.score += pts;
    gains[voterId] = (gains[voterId] ?? 0) + pts;
  }

  game.tally = tally;
  game.topIds = topIds;
  game.gains = gains;
  game.phase = 'reveal';
  ctx.setTimer(room, REVEAL_MS, (r, c) => ask(r, c));
  ctx.broadcast(room);
}
