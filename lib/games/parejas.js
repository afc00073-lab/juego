import { PAREJA_PREGUNTAS } from '../content.js';
import { shuffle, sample, clampInt } from '../util.js';
import { connectedPlayers, everyoneDid } from './common.js';

// PAREJA PERFECTA — se forman parejas al azar (trío si sobra alguien).
// Cada ronda sale una pregunta con dos opciones. En cada pareja, uno responde lo que
// él mismo elegiría y el otro intenta adivinar qué elegirá su pareja. Ambos a la vez.
// Si coinciden: +150 para cada uno. Los roles se van turnando entre rondas.

const INTRO_MS = 4500;
const ANSWER_MS = 24000;
const REVEAL_MS = 9500;
const MATCH_POINTS = 150;

export default {
  id: 'parejas',
  minPlayers: 2,

  create(room, opts) {
    const ids = shuffle([...room.players.keys()]);
    const groups = [];
    for (let i = 0; i < ids.length; i += 2) groups.push(ids.slice(i, i + 2));
    const pool = PAREJA_PREGUNTAS.filter((p) => room.settings.spicy === 'atrevido' || p.level === 'suave');
    const rounds = clampInt(opts?.rounds ?? room.settings.rounds, 3, 12, 6);
    const prompts = sample(pool, rounds);
    return {
      mode: 'parejas',
      phase: 'intro',
      round: 0,
      totalRounds: prompts.length,
      groups,
      prompts,
      answers: new Map(),
      result: null,
      endsAt: null
    };
  },

  start(game, room, ctx) {
    ctx.setTimer(room, INTRO_MS, (r, c) => ask(r, c));
  },

  hostAction(game, room, ctx, action) {
    if (action?.type !== 'next') return;
    if (game.phase === 'answer') reveal(room, ctx);
    else if (game.phase === 'reveal') ask(room, ctx);
  },

  playerAction(game, room, ctx, player, action) {
    if (action?.type !== 'answer' || game.phase !== 'answer') return;
    const choice = action.choice === 'a' ? 'a' : action.choice === 'b' ? 'b' : null;
    if (!choice) return;
    game.answers.set(player.id, choice);
    if (everyoneDid(room, game.answers)) return reveal(room, ctx);
    ctx.broadcast(room);
  },

  onPlayerLeave(game, room, ctx) {
    if (game.phase === 'answer' && everyoneDid(room, game.answers)) reveal(room, ctx);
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

function subjectOf(game, group, round) {
  return group[(round - 1) % group.length];
}

function lineupFor(game, room) {
  return game.groups.map((group) => {
    const subjectId = subjectOf(game, group, game.round);
    const subject = room.players.get(subjectId);
    const guessers = group
      .filter((id) => id !== subjectId)
      .map((id) => room.players.get(id))
      .filter(Boolean)
      .map(pub);
    return { subject: subject ? pub(subject) : null, guessers };
  });
}

function publicState(game, room, player) {
  const active = game.phase === 'answer' || game.phase === 'reveal';
  const prompt = active ? game.prompts[game.round - 1] ?? null : null;

  const base = {
    mode: 'parejas',
    phase: game.phase,
    round: game.round,
    totalRounds: game.totalRounds,
    endsAt: game.endsAt,
    groups: game.groups.map((g) => g.map((id) => room.players.get(id)).filter(Boolean).map(pub)),
    text: prompt?.text ?? null,
    a: prompt?.a ?? null,
    b: prompt?.b ?? null,
    promptLevel: prompt?.level ?? null,
    lineup: active ? lineupFor(game, room) : [],
    answeredCount: game.answers.size,
    connectedCount: connectedPlayers(room).length
  };

  if (game.phase === 'reveal' && game.result) base.result = game.result;

  if (player) {
    base.myAnswer = active ? game.answers.get(player.id) ?? null : null;
    if (active) {
      const myLine = base.lineup.find(
        (l) => l.subject?.id === player.id || l.guessers.some((g) => g.id === player.id)
      );
      base.isSubject = Boolean(myLine && myLine.subject?.id === player.id);
      base.mySubject = myLine && !base.isSubject ? myLine.subject : null;
      base.myPartners = myLine && base.isSubject ? myLine.guessers : [];
    }
    if (game.phase === 'reveal' && game.result) {
      const mine = game.result.results.find((r) => r.group.some((m) => m.id === player.id));
      if (mine) {
        if (mine.subjectId === player.id) base.myGain = mine.subjectGain;
        else base.myGain = mine.guessers.find((g) => g.id === player.id)?.gain ?? 0;
      } else {
        base.myGain = 0;
      }
    }
  }
  return base;
}

function ask(room, ctx) {
  const game = room.game;
  if (!game || game.mode !== 'parejas') return;
  if (game.round >= game.totalRounds) {
    game.phase = 'done';
    game.result = null;
    ctx.setTimer(room, 0);
    ctx.broadcast(room);
    return;
  }
  game.round += 1;
  game.answers = new Map();
  game.result = null;
  game.phase = 'answer';
  ctx.setTimer(room, ANSWER_MS, (r, c) => reveal(r, c));
  ctx.broadcast(room);
}

function reveal(room, ctx) {
  const game = room.game;
  if (!game || game.mode !== 'parejas' || game.phase !== 'answer') return;

  const prompt = game.prompts[game.round - 1];
  const results = [];
  let matches = 0;
  let totalGuessers = 0;

  const addGain = (id, pts) => {
    const p = room.players.get(id);
    if (!p) return;
    p.score += pts;
  };

  for (const group of game.groups) {
    const subjectId = subjectOf(game, group, game.round);
    const subject = room.players.get(subjectId);
    const subjectAnswer = game.answers.get(subjectId) ?? null;
    let subjectGain = 0;
    const guessers = [];

    for (const id of group) {
      if (id === subjectId) continue;
      const p = room.players.get(id);
      const answer = game.answers.get(id) ?? null;
      const match = Boolean(subjectAnswer && answer === subjectAnswer);
      totalGuessers += 1;
      if (match) {
        matches += 1;
        addGain(id, MATCH_POINTS);
        addGain(subjectId, MATCH_POINTS);
        subjectGain += MATCH_POINTS;
      }
      guessers.push({
        id,
        name: p?.name ?? '?',
        avatar: p?.avatar ?? null,
        answer,
        match,
        gain: match ? MATCH_POINTS : 0
      });
    }

    results.push({
      group: group
        .map((id) => room.players.get(id))
        .filter(Boolean)
        .map(pub),
      subjectId,
      subjectName: subject?.name ?? '?',
      subjectAvatar: subject?.avatar ?? null,
      subjectAnswer,
      subjectGain,
      guessers
    });
  }

  game.result = {
    text: prompt.text,
    a: prompt.a,
    b: prompt.b,
    results,
    matches,
    totalGuessers
  };
  game.phase = 'reveal';
  ctx.setTimer(room, REVEAL_MS, (r, c) => ask(r, c));
  ctx.broadcast(room);
}
