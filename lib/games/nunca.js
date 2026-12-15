import { NUNCA } from '../content.js';
import { sample, clampInt } from '../util.js';
import { connectedPlayers, everyoneDid } from './common.js';

// YO NUNCA... — cada ronda sale una frase "Yo nunca he...".
// Todos eligen en secreto "Yo sí" o "Yo nunca".
// Quien coincide con la mayoría suma +120. Si gana el "Yo nunca", los valientes que
// sí lo han hecho suman +80 extra. Empate: +100 para todos.

const INTRO_MS = 3500;
const VOTE_MS = 20000;
const REVEAL_MS = 9000;
const MAJORITY_POINTS = 120;
const BRAVE_POINTS = 80;
const TIE_POINTS = 100;

export default {
  id: 'nunca',
  minPlayers: 2,

  create(room, opts) {
    const rounds = clampInt(opts?.rounds ?? room.settings.rounds, 3, 20, 8);
    const pool = NUNCA.filter((p) => room.settings.spicy === 'atrevido' || p.level === 'suave');
    const prompts = sample(pool, rounds);
    return {
      mode: 'nunca',
      phase: 'intro',
      round: 0,
      totalRounds: prompts.length,
      prompts,
      votes: new Map(),
      result: null,
      endsAt: null
    };
  },

  start(game, room, ctx) {
    ctx.setTimer(room, INTRO_MS, (r, c) => ask(r, c));
  },

  hostAction(game, room, ctx, action) {
    if (action?.type !== 'next') return;
    if (game.phase === 'vote') reveal(room, ctx);
    else if (game.phase === 'reveal') ask(room, ctx);
  },

  playerAction(game, room, ctx, player, action) {
    if (action?.type !== 'vote' || game.phase !== 'vote') return;
    const choice = action.choice === 'si' ? 'si' : action.choice === 'nunca' ? 'nunca' : null;
    if (!choice) return;
    game.votes.set(player.id, choice); // se puede cambiar hasta que se revele
    if (everyoneDid(room, game.votes)) return reveal(room, ctx);
    ctx.broadcast(room);
  },

  onPlayerLeave(game, room, ctx) {
    if (game.phase === 'vote' && everyoneDid(room, game.votes)) reveal(room, ctx);
  },

  hostState(game, room) {
    return publicState(game, room, null);
  },

  playerState(game, room, player) {
    return publicState(game, room, player);
  }
};

function publicState(game, room, player) {
  const active = game.phase === 'vote' || game.phase === 'reveal';
  const prompt = active ? game.prompts[game.round - 1] ?? null : null;
  const base = {
    mode: 'nunca',
    phase: game.phase,
    round: game.round,
    totalRounds: game.totalRounds,
    endsAt: game.endsAt,
    prompt: prompt?.text ?? null,
    promptLevel: prompt?.level ?? null
  };

  if (active) {
    base.votesCount = game.votes.size;
    base.connectedCount = connectedPlayers(room).length;
  }

  if (game.phase === 'reveal' && game.result) base.result = game.result;

  if (player) {
    base.myVote = active ? game.votes.get(player.id) ?? null : null;
    if (game.phase === 'reveal' && game.result) {
      const mine = [...game.result.si, ...game.result.nunca].find((x) => x.id === player.id);
      base.myGain = mine?.gain ?? 0;
    }
  }
  return base;
}

function ask(room, ctx) {
  const game = room.game;
  if (!game || game.mode !== 'nunca') return;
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
  game.phase = 'vote';
  ctx.setTimer(room, VOTE_MS, (r, c) => reveal(r, c));
  ctx.broadcast(room);
}

function reveal(room, ctx) {
  const game = room.game;
  if (!game || game.mode !== 'nunca' || game.phase !== 'vote') return;

  const si = [];
  const nunca = [];
  for (const [pid, choice] of game.votes) {
    const p = room.players.get(pid);
    if (!p) continue;
    (choice === 'si' ? si : nunca).push(p);
  }
  const siCount = si.length;
  const nuncaCount = nunca.length;

  let majority = 'tie';
  if (siCount > nuncaCount) majority = 'si';
  else if (nuncaCount > siCount) majority = 'nunca';

  const gains = {};
  const add = (p, pts) => {
    if (!p) return;
    p.score += pts;
    gains[p.id] = (gains[p.id] ?? 0) + pts;
  };

  if (majority === 'tie') {
    for (const p of [...si, ...nunca]) add(p, TIE_POINTS);
  } else {
    const majList = majority === 'si' ? si : nunca;
    for (const p of majList) add(p, MAJORITY_POINTS);
    if (majority === 'nunca') {
      // Los que sí lo han hecho son minoría valiente: premio extra.
      for (const p of si) add(p, BRAVE_POINTS);
    }
  }

  const mk = (p) => ({ id: p.id, name: p.name, avatar: p.avatar, gain: gains[p.id] ?? 0 });
  game.result = {
    majority,
    siCount,
    nuncaCount,
    si: si.map(mk),
    nunca: nunca.map(mk),
    siGain: majority === 'tie' ? TIE_POINTS : majority === 'si' ? MAJORITY_POINTS : BRAVE_POINTS,
    nuncaGain: majority === 'tie' ? TIE_POINTS : majority === 'nunca' ? MAJORITY_POINTS : 0
  };
  game.phase = 'reveal';
  ctx.setTimer(room, REVEAL_MS, (r, c) => ask(r, c));
  ctx.broadcast(room);
}
