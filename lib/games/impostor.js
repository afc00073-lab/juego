import { IMPOSTOR_PALABRAS } from '../content.js';
import { sample, clampInt, cleanText } from '../util.js';
import { connectedPlayers, everyoneDid } from './common.js';

// EL IMPOSTOR — todos conocen la palabra secreta menos uno.
// 1) Cada ronda uno es impostor y no ve la palabra.
// 2) Todos escriben una pista corta; el impostor improvisa.
// 3) Se leen las pistas y el grupo vota a quién cree impostor.
// Aciertan: +250 cada uno. Si el impostor no es el más votado: +400 para él.

const INTRO_MS = 5500;
const CLUE_MS = 65000;
const VOTE_MS = 30000;
const REVEAL_MS = 14000;
const CORRECT_POINTS = 250;
const ESCAPE_POINTS = 400;

export default {
  id: 'impostor',
  minPlayers: 3,

  create(room, opts) {
    const rounds = clampInt(opts?.rounds ?? room.settings.rounds, 2, 12, 5);
    const pool = sample(IMPOSTOR_PALABRAS, rounds);
    return {
      mode: 'impostor',
      phase: 'intro',
      round: 0,
      totalRounds: pool.length,
      pool,
      word: null,
      cat: null,
      impostorId: null,
      usedImpostors: new Set(),
      submissions: new Map(),
      votes: new Map(),
      result: null,
      endsAt: null
    };
  },

  start(game, room, ctx) {
    ctx.setTimer(room, INTRO_MS, (r, c) => beginRound(r, c));
  },

  hostAction(game, room, ctx, action) {
    if (action?.type !== 'next') return;
    if (game.phase === 'clue') beginVote(room, ctx);
    else if (game.phase === 'vote') reveal(room, ctx);
    else if (game.phase === 'reveal') beginRound(room, ctx);
  },

  playerAction(game, room, ctx, player, action) {
    if (action?.type === 'clue' && game.phase === 'clue') {
      const text = cleanText(action.text, 80);
      if (text.length < 2) return;
      game.submissions.set(player.id, text);
      if (everyoneDid(room, game.submissions)) return beginVote(room, ctx);
      ctx.broadcast(room);
      return;
    }

    if (action?.type === 'vote' && game.phase === 'vote') {
      const target = room.players.get(String(action.targetId ?? ''));
      if (!target || target.id === player.id) return;
      game.votes.set(player.id, target.id); // se puede cambiar hasta revelar
      if (everyoneDid(room, game.votes)) return reveal(room, ctx);
      ctx.broadcast(room);
    }
  },

  onPlayerLeave(game, room, ctx) {
    if (game.phase === 'clue' && everyoneDid(room, game.submissions)) beginVote(room, ctx);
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

function activePhase(game) {
  return game.phase === 'clue' || game.phase === 'vote' || game.phase === 'reveal';
}

function clueEntries(game, room) {
  return connectedPlayers(room).map((p) => ({
    ...pub(p),
    text: game.submissions.get(p.id) ?? null,
    isImpostor: p.id === game.impostorId
  }));
}

function publicState(game, room, player) {
  const isPlayer = Boolean(player);
  const base = {
    mode: 'impostor',
    phase: game.phase,
    round: game.round,
    totalRounds: game.totalRounds,
    cat: activePhase(game) ? game.cat : null,
    endsAt: game.endsAt,
    submittedCount: game.submissions.size,
    connectedCount: connectedPlayers(room).length
  };

  if (activePhase(game)) {
    base.impostorId = game.phase === 'reveal' ? game.impostorId : null;
    if (game.phase === 'reveal') {
      const imp = game.impostorId ? room.players.get(game.impostorId) : null;
      base.impostor = imp ? pub(imp) : null;
      base.word = game.word;
    }
  }

  if (game.phase === 'vote' || game.phase === 'reveal') {
    base.entries = clueEntries(game, room).filter((e) => e.text || game.phase === 'reveal');
    base.votesCount = game.votes.size;
  }

  if (game.phase === 'reveal' && game.result) base.result = game.result;

  if (isPlayer) {
    base.isImpostor = player.id === game.impostorId;
    base.myWord = null;
    if (activePhase(game) && player.id !== game.impostorId) base.myWord = game.word;
    base.myClue = game.submissions.get(player.id) ?? null;
    base.mySubmitted = game.submissions.has(player.id);
    base.myVote = game.votes.get(player.id) ?? null;
    if (game.phase === 'reveal' && game.result) base.myGain = game.result.gains[player.id] ?? 0;
  }

  return base;
}

function beginRound(room, ctx) {
  const game = room.game;
  if (!game || game.mode !== 'impostor') return;
  if (game.round >= game.totalRounds) {
    game.phase = 'done';
    game.result = null;
    ctx.setTimer(room, 0);
    ctx.broadcast(room);
    return;
  }

  game.round += 1;
  const entry = game.pool[game.round - 1];
  game.word = entry?.word ?? 'Misterio';
  game.cat = entry?.cat ?? 'General';
  game.submissions = new Map();
  game.votes = new Map();
  game.result = null;

  const conn = connectedPlayers(room);
  let pool = conn.filter((p) => !game.usedImpostors.has(p.id));
  if (!pool.length) {
    game.usedImpostors.clear();
    pool = conn;
  }
  const impostor = pool[Math.floor(Math.random() * pool.length)] ?? conn[0] ?? null;
  game.impostorId = impostor?.id ?? null;
  if (impostor) game.usedImpostors.add(impostor.id);

  game.phase = 'clue';
  ctx.setTimer(room, CLUE_MS, (r, c) => beginVote(r, c));
  ctx.broadcast(room);
}

function beginVote(room, ctx) {
  const game = room.game;
  if (!game || game.mode !== 'impostor' || game.phase !== 'clue') return;
  game.phase = 'vote';
  game.votes = new Map();
  ctx.setTimer(room, VOTE_MS, (r, c) => reveal(r, c));
  ctx.broadcast(room);
}

function reveal(room, ctx) {
  const game = room.game;
  if (!game || game.mode !== 'impostor' || game.phase !== 'vote') return;

  const tally = new Map();
  for (const [pid, targetId] of game.votes) {
    if (!room.players.has(pid)) continue;
    tally.set(targetId, (tally.get(targetId) ?? 0) + 1);
  }

  let topId = null;
  let topVotes = 0;
  let tie = false;
  for (const [id, count] of tally) {
    if (count > topVotes) {
      topId = id;
      topVotes = count;
      tie = false;
    } else if (count === topVotes) {
      tie = true;
    }
  }

  const caught = Boolean(game.impostorId && topId === game.impostorId && !tie && topVotes > 0);
  const gains = {};
  if (caught) {
    for (const [pid, targetId] of game.votes) {
      if (targetId !== game.impostorId) continue;
      const p = room.players.get(pid);
      if (!p) continue;
      p.score += CORRECT_POINTS;
      gains[pid] = (gains[pid] ?? 0) + CORRECT_POINTS;
    }
  } else {
    const impostor = game.impostorId ? room.players.get(game.impostorId) : null;
    if (impostor) {
      impostor.score += ESCAPE_POINTS;
      gains[impostor.id] = ESCAPE_POINTS;
    }
  }

  const entries = clueEntries(game, room)
    .map((e) => ({ ...e, votes: tally.get(e.id) ?? 0 }))
    .sort((a, b) => b.votes - a.votes || (a.text ? 0 : 1) - (b.text ? 0 : 1));
  const impostor = game.impostorId ? room.players.get(game.impostorId) : null;

  game.result = {
    word: game.word,
    cat: game.cat,
    impostor: impostor ? pub(impostor) : null,
    caught,
    tie,
    topVotes,
    impostorVotes: game.impostorId ? tally.get(game.impostorId) ?? 0 : 0,
    entries,
    gains
  };
  game.phase = 'reveal';
  ctx.setTimer(room, REVEAL_MS, (r, c) => beginRound(r, c));
  ctx.broadcast(room);
}
