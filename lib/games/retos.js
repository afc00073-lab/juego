import { RETOS_PAREJAS } from '../content.js';
import { shuffle, sample, clampInt } from '../util.js';
import { connectedPlayers } from './common.js';

// RETOS EN PAREJA — se forman parejas al azar (trío si sobra alguien).
// Cada ronda una pareja hace un reto en directo; el resto vota 🔥 Épico o 😐 Meh.
// Si el reto convence: +200 para cada miembro de la pareja. Si no: +80 por el esfuerzo.
// Si no queda nadie para votar, el reto se da por épico.

const INTRO_MS = 5500;
const PERFORM_MS = 90000;
const VOTE_MS = 20000;
const REVEAL_MS = 9000;
const EPIC_POINTS = 200;
const MEH_POINTS = 80;

export default {
  id: 'retos',
  minPlayers: 2,

  create(room, opts) {
    const ids = shuffle([...room.players.keys()]);
    const groups = [];
    for (let i = 0; i < ids.length; i += 2) groups.push(ids.slice(i, i + 2));
    const pool = RETOS_PAREJAS.filter((p) => room.settings.spicy === 'atrevido' || p.level === 'suave');
    const limit = clampInt(opts?.rounds ?? groups.length, 1, 12, groups.length);
    const rounds = Math.max(1, Math.min(groups.length, limit));
    const prompts = sample(pool, rounds);
    return {
      mode: 'retos',
      phase: 'intro',
      round: 0,
      totalRounds: rounds,
      groups,
      prompts,
      votes: new Map(),
      result: null,
      endsAt: null
    };
  },

  start(game, room, ctx) {
    ctx.setTimer(room, INTRO_MS, (r, c) => beginPerform(r, c));
  },

  hostAction(game, room, ctx, action) {
    if (action?.type !== 'next') return;
    if (game.phase === 'perform') beginVote(room, ctx);
    else if (game.phase === 'vote') reveal(room, ctx);
    else if (game.phase === 'reveal') beginPerform(room, ctx);
  },

  playerAction(game, room, ctx, player, action) {
    if (action?.type !== 'vote' || game.phase !== 'vote') return;
    const group = currentGroup(game);
    if (!group || group.includes(player.id)) return; // quien actúa no vota su propio reto
    const choice = action.choice === 'epic' ? 'epic' : action.choice === 'meh' ? 'meh' : null;
    if (!choice) return;
    game.votes.set(player.id, choice); // se puede cambiar hasta que se revele
    if (allVoted(room, game)) return reveal(room, ctx);
    ctx.broadcast(room);
  },

  onPlayerLeave(game, room, ctx) {
    if (game.phase === 'vote' && allVoted(room, game)) reveal(room, ctx);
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

function currentGroup(game) {
  return game.groups[game.round - 1] ?? null;
}

function eligibleVoters(room, game) {
  const group = currentGroup(game) || [];
  return connectedPlayers(room).filter((p) => !group.includes(p.id));
}

function allVoted(room, game) {
  const voters = eligibleVoters(room, game);
  return voters.length > 0 && voters.every((p) => game.votes.has(p.id));
}

function publicState(game, room, player) {
  const groupIds = currentGroup(game) || [];
  const active = game.phase === 'perform' || game.phase === 'vote' || game.phase === 'reveal';
  const groupPlayers = active ? groupIds.map((id) => room.players.get(id)).filter(Boolean).map(pub) : [];
  const prompt = active ? game.prompts[game.round - 1] ?? null : null;
  const eligible = active ? eligibleVoters(room, game) : [];

  const base = {
    mode: 'retos',
    phase: game.phase,
    round: game.round,
    totalRounds: game.totalRounds,
    endsAt: game.endsAt,
    groups: game.groups.map((g) => g.map((id) => room.players.get(id)).filter(Boolean).map(pub)),
    challenge: prompt?.text ?? null,
    challengeLevel: prompt?.level ?? null,
    group: groupPlayers,
    votesCount: game.votes.size,
    eligibleCount: eligible.length,
    connectedCount: connectedPlayers(room).length
  };

  if (game.phase === 'reveal' && game.result) base.result = game.result;

  if (player) {
    base.isPerformer = groupIds.includes(player.id);
    base.canVote = game.phase === 'vote' && !base.isPerformer;
    base.myVote = game.votes.get(player.id) ?? null;
    if (game.phase === 'reveal' && game.result) {
      base.myGain = game.result.members.find((m) => m.id === player.id)?.gain ?? 0;
    }
  }
  return base;
}

function beginPerform(room, ctx) {
  const game = room.game;
  if (!game || game.mode !== 'retos') return;
  if (game.round >= game.totalRounds) {
    game.phase = 'done';
    game.result = null;
    ctx.setTimer(room, 0);
    ctx.broadcast(room);
    return;
  }
  game.round += 1;
  game.votes = new Map();
  game.result = null;
  game.phase = 'perform';
  ctx.setTimer(room, PERFORM_MS, (r, c) => {
    if (r.game?.mode === 'retos' && r.game.phase === 'perform') beginVote(r, c);
  });
  ctx.broadcast(room);
}

function beginVote(room, ctx) {
  const game = room.game;
  if (!game || game.mode !== 'retos' || game.phase !== 'perform') return;
  if (eligibleVoters(room, game).length === 0) return reveal(room, ctx, true);
  game.votes = new Map();
  game.phase = 'vote';
  ctx.setTimer(room, VOTE_MS, (r, c) => reveal(r, c));
  ctx.broadcast(room);
}

function reveal(room, ctx, forced = false) {
  const game = room.game;
  if (!game || game.mode !== 'retos') return;
  if (game.phase !== 'vote' && game.phase !== 'perform') return;

  const group = currentGroup(game) || [];
  let epicVotes = 0;
  let mehVotes = 0;
  for (const [pid, vote] of game.votes) {
    if (!room.players.has(pid)) continue;
    if (vote === 'epic') epicVotes += 1;
    else if (vote === 'meh') mehVotes += 1;
  }
  const voters = eligibleVoters(room, game);
  const epic = forced || voters.length === 0 || epicVotes >= mehVotes;
  const points = epic ? EPIC_POINTS : MEH_POINTS;

  const gains = {};
  for (const id of group) {
    const p = room.players.get(id);
    if (!p) continue;
    p.score += points;
    gains[id] = points;
  }
  const members = group
    .map((id) => room.players.get(id))
    .filter(Boolean)
    .map((p) => ({ id: p.id, name: p.name, avatar: p.avatar, gain: gains[p.id] ?? 0 }));

  game.result = {
    epic,
    points,
    epicVotes,
    mehVotes,
    forced: Boolean(forced),
    members
  };
  game.phase = 'reveal';
  ctx.setTimer(room, REVEAL_MS, (r, c) => beginPerform(r, c));
  ctx.broadcast(room);
}
