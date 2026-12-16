import { FRASES } from '../content.js';
import { shuffle, sample, cleanText, clampInt } from '../util.js';
import { connectedPlayers, everyoneDid } from './common.js';

// TERMINA LA FRASE: todos completan una frase sobre alguien y se vota la mejor.
const INTRO_MS = 4000;
const WRITE_MS = 60000;
const VOTE_MS = 40000;
const REVEAL_MS = 14000;
const POINTS = 150;

export default {
  id: 'frase',
  minPlayers: 2,

  create(room, opts = {}) {
    const total = clampInt(opts.rounds ?? Math.min(room.settings.rounds, 8), 1, 8, 5);
    return {
      mode: 'frase', phase: 'intro', round: 0, totalRounds: total,
      phrases: sample(FRASES, total), subjects: shuffle(connectedPlayers(room).map((p) => p.name)),
      prompt: '', texts: new Map(), entries: [], votes: new Map(), results: null, endsAt: null
    };
  },

  start(game, room, ctx) {
    ctx.setTimer(room, INTRO_MS, (r, c) => write(r, c));
  },

  hostAction(game, room, ctx, action) {
    if (action?.type !== 'next') return;
    if (game.phase === 'write') vote(room, ctx);
    else if (game.phase === 'vote') reveal(room, ctx);
    else if (game.phase === 'reveal') write(room, ctx);
  },

  playerAction(game, room, ctx, player, action) {
    if (action?.type === 'text' && game.phase === 'write') {
      const text = cleanText(action.text, 90);
      if (!text) return;
      game.texts.set(player.id, text);
      if (everyoneDid(room, game.texts)) return vote(room, ctx);
      ctx.broadcast(room);
    } else if (action?.type === 'vote' && game.phase === 'vote') {
      const entry = game.entries.find((e) => e.id === action.targetId);
      if (!entry || entry.author === player.id) return;
      game.votes.set(player.id, entry.id);
      const voters = connectedPlayers(room).filter((p) => game.entries.some((e) => e.author !== p.id));
      if (voters.every((p) => game.votes.has(p.id))) return reveal(room, ctx);
      ctx.broadcast(room);
    }
  },

  onPlayerLeave(game, room, ctx) {
    if (game.phase === 'write' && everyoneDid(room, game.texts)) vote(room, ctx);
    else if (game.phase === 'vote' && everyoneDid(room, game.votes)) reveal(room, ctx);
  },

  hostState(game, room) {
    return base(game, room);
  },

  playerState(game, room, player) {
    return {
      ...base(game, room),
      mine: game.texts.get(player.id) ?? null,
      myEntry: game.entries.find((e) => e.author === player.id)?.id ?? null,
      myVote: game.votes.get(player.id) ?? null
    };
  }
};

function base(game, room) {
  return {
    mode: 'frase', phase: game.phase, round: game.round, totalRounds: game.totalRounds, endsAt: game.endsAt,
    prompt: game.prompt, submittedCount: game.texts.size, connectedCount: connectedPlayers(room).length,
    entries: game.phase === 'vote' ? game.entries.map(({ id, text }) => ({ id, text })) : [],
    results: game.phase === 'reveal' ? game.results : null
  };
}

function write(room, ctx) {
  const game = room.game;
  if (!game || game.mode !== 'frase') return;
  if (game.round >= game.totalRounds) {
    game.phase = 'done';
    ctx.setTimer(room, 0);
    return ctx.broadcast(room);
  }
  game.round += 1;
  const who = game.subjects[(game.round - 1) % game.subjects.length] || 'alguien';
  game.prompt = game.phrases[game.round - 1].replaceAll('{x}', who);
  game.texts = new Map();
  game.votes = new Map();
  game.entries = [];
  game.phase = 'write';
  ctx.setTimer(room, WRITE_MS, (r, c) => vote(r, c));
  ctx.broadcast(room);
}

function vote(room, ctx) {
  const game = room.game;
  if (!game || game.mode !== 'frase' || game.phase !== 'write') return;
  game.entries = shuffle([...game.texts]).map(([author, text], i) => ({ id: `e${i}`, author, text }));
  if (game.entries.length < 2) return write(room, ctx);
  game.phase = 'vote';
  ctx.setTimer(room, VOTE_MS, (r, c) => reveal(r, c));
  ctx.broadcast(room);
}

function reveal(room, ctx) {
  const game = room.game;
  if (!game || game.mode !== 'frase' || game.phase !== 'vote') return;
  const counts = new Map();
  for (const id of game.votes.values()) counts.set(id, (counts.get(id) ?? 0) + 1);
  game.results = game.entries.map((e) => {
    const p = room.players.get(e.author);
    const votes = counts.get(e.id) ?? 0;
    if (p) p.score += votes * POINTS;
    return { text: e.text, name: p?.name ?? '?', avatar: p?.avatar ?? null, votes, points: votes * POINTS };
  }).sort((a, b) => b.votes - a.votes);
  game.phase = 'reveal';
  ctx.setTimer(room, REVEAL_MS, (r, c) => write(r, c));
  ctx.broadcast(room);
}
