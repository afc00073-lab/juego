import { TRIVIA } from '../content.js';
import { shuffle, clampInt } from '../util.js';
import { connectedPlayers, everyoneDid } from './common.js';

// EL SABER ES PODER — trivial en directo.
// El portátil muestra la pregunta; los móviles responden. Puntos por acierto + bonus de velocidad.

const QUESTION_MS = 22000;
const REVEAL_MS = 8000;
const INTRO_MS = 3500;
const BASE_POINTS = 600;
const SPEED_POINTS = 400;

export default {
  id: 'saber',
  minPlayers: 2,

  create(room, opts) {
    const rounds = clampInt(opts?.rounds ?? room.settings.rounds, 3, 12, 8);
    const order = shuffle(TRIVIA).slice(0, rounds);
    return {
      mode: 'saber',
      phase: 'intro',
      round: 0,
      totalRounds: order.length,
      order,
      askedAt: 0,
      answers: new Map(),
      correct: null,
      why: null,
      counts: null,
      gains: {},
      endsAt: null
    };
  },

  start(game, room, ctx) {
    ctx.setTimer(room, INTRO_MS, (r, c) => ask(r, c));
  },

  hostAction(game, room, ctx, action) {
    if (action?.type === 'next') {
      if (game.phase === 'question') reveal(room, ctx);
      else if (game.phase === 'reveal') ask(room, ctx);
    }
  },

  playerAction(game, room, ctx, player, action) {
    if (action?.type !== 'answer') return;
    if (game.phase !== 'question') return;
    if (game.answers.has(player.id)) return;
    const idx = Number(action.index);
    if (!Number.isInteger(idx) || idx < 0 || idx > 3) return;
    game.answers.set(player.id, { index: idx, at: Date.now() });
    if (everyoneDid(room, game.answers)) return reveal(room, ctx);
    ctx.broadcast(room);
  },

  onPlayerLeave(game, room, ctx) {
    if (game.phase === 'question' && everyoneDid(room, game.answers)) reveal(room, ctx);
  },

  hostState(game, room) {
    const q = currentQuestion(game);
    const gains = Object.entries(game.gains)
      .map(([id, points]) => {
        const p = room.players.get(id);
        return p ? { id, name: p.name, avatar: p.avatar, points } : null;
      })
      .filter(Boolean)
      .sort((a, b) => b.points - a.points);
    return {
      mode: 'saber',
      phase: game.phase,
      round: game.round,
      totalRounds: game.totalRounds,
      endsAt: game.endsAt,
      question: q ? { cat: q.cat, q: q.q, options: q.options } : null,
      answeredCount: game.answers.size,
      connectedCount: connectedPlayers(room).length,
      correct: game.correct,
      why: game.why,
      counts: game.counts,
      gains
    };
  },

  playerState(game, room, player) {
    const q = currentQuestion(game);
    const myAnswer = game.answers.get(player.id)?.index ?? null;
    return {
      mode: 'saber',
      phase: game.phase,
      round: game.round,
      totalRounds: game.totalRounds,
      endsAt: game.endsAt,
      question: q ? { cat: q.cat, q: q.q, options: q.options } : null,
      myAnswer,
      answeredCount: game.answers.size,
      connectedCount: connectedPlayers(room).length,
      correct: game.correct,
      why: game.why,
      counts: game.counts,
      myGain: game.gains[player.id] ?? null
    };
  }
};

function currentQuestion(game) {
  if (game.phase === 'question' || game.phase === 'reveal') return game.order[game.round - 1] ?? null;
  return null;
}

function ask(room, ctx) {
  const game = room.game;
  if (!game || game.mode !== 'saber') return;
  if (game.round >= game.totalRounds) {
    game.phase = 'done';
    game.correct = null;
    game.why = null;
    game.counts = null;
    game.gains = {};
    ctx.setTimer(room, 0);
    ctx.broadcast(room);
    return;
  }
  game.round += 1;
  game.answers = new Map();
  game.correct = null;
  game.why = null;
  game.counts = null;
  game.gains = {};
  game.askedAt = Date.now();
  game.phase = 'question';
  ctx.setTimer(room, QUESTION_MS, (r, c) => reveal(r, c));
  ctx.broadcast(room);
}

function reveal(room, ctx) {
  const game = room.game;
  if (!game || game.mode !== 'saber' || game.phase !== 'question') return;
  const q = game.order[game.round - 1];
  const counts = [0, 0, 0, 0];
  const gains = {};
  for (const [pid, ans] of game.answers) {
    counts[ans.index] += 1;
    const p = room.players.get(pid);
    if (!p) continue;
    if (ans.index === q.a) {
      const remaining = Math.max(0, QUESTION_MS - (ans.at - game.askedAt));
      const speedBonus = Math.round(SPEED_POINTS * Math.min(1, remaining / QUESTION_MS));
      const gain = BASE_POINTS + speedBonus;
      p.score += gain;
      gains[pid] = gain;
    } else {
      gains[pid] = 0;
    }
  }
  game.counts = counts;
  game.correct = q.a;
  game.why = q.why;
  game.gains = gains;
  game.phase = 'reveal';
  ctx.setTimer(room, REVEAL_MS, (r, c) => ask(r, c));
  ctx.broadcast(room);
}
