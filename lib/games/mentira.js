import { MENTIRA_PREGUNTAS } from '../content.js';
import { sample, clampInt, cleanText, shuffle } from '../util.js';
import { connectedPlayers, everyoneDid } from './common.js';

// MENTIRA PIADOSA — el clásico de inventar la respuesta falsa.
// 1) Sale una pregunta con un dato curioso.
// 2) Cada uno escribe una mentira que suene creíble.
// 3) Se mezclan con la verdad y todos votan cuál es la real.
// Aciertas la verdad: +300. Cada voto que se cree tu mentira: +150.

const INTRO_MS = 5500;
const WRITE_MS = 65000;
const VOTE_MS = 30000;
const REVEAL_MS = 14000;
const TRUTH_POINTS = 300;
const LIE_POINTS = 150;

export default {
  id: 'mentira',
  minPlayers: 2,

  create(room, opts) {
    const rounds = clampInt(opts?.rounds ?? room.settings.rounds, 2, 12, 5);
    const prompts = sample(MENTIRA_PREGUNTAS, rounds);
    return {
      mode: 'mentira',
      phase: 'intro',
      round: 0,
      totalRounds: prompts.length,
      prompts,
      question: null,
      truth: null,
      lies: new Map(),
      votes: new Map(),
      options: [],
      result: null,
      endsAt: null
    };
  },

  start(game, room, ctx) {
    ctx.setTimer(room, INTRO_MS, (r, c) => beginWrite(r, c));
  },

  hostAction(game, room, ctx, action) {
    if (action?.type !== 'next') return;
    if (game.phase === 'write') beginVote(room, ctx);
    else if (game.phase === 'vote') reveal(room, ctx);
    else if (game.phase === 'reveal') beginWrite(room, ctx);
  },

  playerAction(game, room, ctx, player, action) {
    if (action?.type === 'lie' && game.phase === 'write') {
      const text = cleanText(action.text, 70);
      if (text.length < 2) return;
      game.lies.set(player.id, text);
      if (everyoneDid(room, game.lies)) return beginVote(room, ctx);
      ctx.broadcast(room);
      return;
    }

    if (action?.type === 'vote' && game.phase === 'vote') {
      const option = game.options.find((o) => o.id === String(action.choice ?? ''));
      if (!option) return;
      if (option.authorId === player.id) return; // no vale votar tu propia mentira
      game.votes.set(player.id, option.id); // se puede cambiar hasta revelar
      if (everyoneDid(room, game.votes)) return reveal(room, ctx);
      ctx.broadcast(room);
    }
  },

  onPlayerLeave(game, room, ctx) {
    if (game.phase === 'write' && everyoneDid(room, game.lies)) beginVote(room, ctx);
    else if (game.phase === 'vote' && everyoneDid(room, game.votes)) reveal(room, ctx);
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
  const base = {
    mode: 'mentira',
    phase: game.phase,
    round: game.round,
    totalRounds: game.totalRounds,
    endsAt: game.endsAt,
    question: game.phase === 'intro' ? null : game.question,
    submittedCount: game.lies.size,
    connectedCount: connectedPlayers(room).length
  };

  if (game.phase === 'vote') {
    base.options = game.options.map((o) => ({ id: o.id, text: o.text }));
    base.votesCount = game.votes.size;
  }

  if (game.phase === 'reveal' && game.result) base.result = game.result;

  if (player) {
    base.myLie = game.lies.get(player.id) ?? null;
    base.mySubmitted = game.lies.has(player.id);
    base.myVote = game.votes.get(player.id) ?? null;
    if (game.phase === 'vote') {
      base.canVote = game.options.some((o) => o.authorId !== player.id);
    }
    if (game.phase === 'reveal' && game.result) base.myGain = game.result.gains[player.id] ?? 0;
  }

  return base;
}

function beginWrite(room, ctx) {
  const game = room.game;
  if (!game || game.mode !== 'mentira') return;
  if (game.round >= game.totalRounds) {
    game.phase = 'done';
    game.result = null;
    ctx.setTimer(room, 0);
    ctx.broadcast(room);
    return;
  }

  game.round += 1;
  const prompt = game.prompts[game.round - 1] ?? { q: '¿Pregunta sorpresa?', answer: 'Nadie lo sabe' };
  game.question = prompt.q;
  game.truth = prompt.answer;
  game.lies = new Map();
  game.votes = new Map();
  game.options = [];
  game.result = null;
  game.phase = 'write';
  ctx.setTimer(room, WRITE_MS, (r, c) => beginVote(r, c));
  ctx.broadcast(room);
}

function beginVote(room, ctx) {
  const game = room.game;
  if (!game || game.mode !== 'mentira' || game.phase !== 'write') return;

  const options = [{ id: 'verdad', text: game.truth, authorId: null }];
  for (const [pid, text] of game.lies) {
    if (!room.players.has(pid)) continue;
    options.push({ id: `lie:${pid}`, text, authorId: pid });
  }
  game.options = shuffle(options);
  game.votes = new Map();
  game.phase = 'vote';
  ctx.setTimer(room, VOTE_MS, (r, c) => reveal(r, c));
  ctx.broadcast(room);
}

function reveal(room, ctx) {
  const game = room.game;
  if (!game || game.mode !== 'mentira' || game.phase !== 'vote') return;

  const tally = new Map();
  for (const [pid, optionId] of game.votes) {
    if (!room.players.has(pid)) continue;
    tally.set(optionId, (tally.get(optionId) ?? 0) + 1);
  }

  const gains = {};
  const add = (id, pts) => {
    const p = room.players.get(id);
    if (!p) return;
    p.score += pts;
    gains[id] = (gains[id] ?? 0) + pts;
  };

  const options = game.options.map((o) => {
    const votes = tally.get(o.id) ?? 0;
    const voters = [...game.votes.entries()]
      .filter(([, id]) => id === o.id)
      .map(([pid]) => room.players.get(pid))
      .filter(Boolean)
      .map(pub);
    if (o.authorId) {
      for (let i = 0; i < votes; i++) add(o.authorId, LIE_POINTS);
    } else {
      for (const voter of voters) add(voter.id, TRUTH_POINTS);
    }
    const author = o.authorId ? room.players.get(o.authorId) : null;
    return {
      text: o.text,
      truth: !o.authorId,
      votes,
      voters,
      author: author ? pub(author) : null,
      authorGain: o.authorId ? votes * LIE_POINTS : 0
    };
  }).sort((a, b) => Number(b.truth) - Number(a.truth) || b.votes - a.votes);

  game.result = {
    question: game.question,
    truth: game.truth,
    options,
    gains
  };
  game.phase = 'reveal';
  ctx.setTimer(room, REVEAL_MS, (r, c) => beginWrite(r, c));
  ctx.broadcast(room);
}
