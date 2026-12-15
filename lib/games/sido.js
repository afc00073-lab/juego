import { SIDO } from '../content.js';
import { shuffle, sample, cleanParagraph } from '../util.js';
import { connectedPlayers, everyoneDid } from './common.js';

// ¿HAS SIDO TÚ? — confesiones anónimas.
// 1) Todos escriben una confesión sobre el tema elegido.
// 2) Se leen una a una (sin autor) y cada uno vota quién cree que la escribió.
// 3) Aciertas: +150. Nadie te pilla: +100 de premio al mejor mentiroso.

const INTRO_MS = 4000;
const WRITE_MS = 80000;
const GUESS_MS = 28000;
const REVEAL_MS = 9000;
const CORRECT_POINTS = 150;
const STEALTH_POINTS = 100;

export default {
  id: 'sido',
  minPlayers: 2,

  create(room) {
    const pool = SIDO.filter((p) => room.settings.spicy === 'atrevido' || p.level === 'suave');
    const prompt = sample(pool, 1)[0];
    return {
      mode: 'sido',
      phase: 'intro',
      prompt: prompt.text,
      promptLevel: prompt.level,
      submissions: new Map(),
      entries: [],
      current: -1,
      votes: new Map(),
      lastReveal: null,
      history: [],
      text: null,
      aborted: null,
      endsAt: null
    };
  },

  start(game, room, ctx) {
    ctx.setTimer(room, INTRO_MS, (r, c) => beginWrite(r, c));
  },

  hostAction(game, room, ctx, action) {
    if (action?.type !== 'next') return;
    if (game.phase === 'write') {
      if (game.submissions.size >= 2) beginGuess(room, ctx);
    } else if (game.phase === 'guess') {
      revealEntry(room, ctx);
    } else if (game.phase === 'reveal') {
      nextEntry(room, ctx);
    }
  },

  playerAction(game, room, ctx, player, action) {
    if (action?.type === 'submit' && game.phase === 'write') {
      const text = cleanParagraph(action.text, 240);
      if (text.length < 2) return;
      game.submissions.set(player.id, text);
      if (everyoneDid(room, game.submissions)) return beginGuess(room, ctx);
      ctx.broadcast(room);
      return;
    }
    if (action?.type === 'guess' && game.phase === 'guess') {
      const target = room.players.get(String(action.targetId ?? ''));
      if (!target || target.id === player.id) return;
      game.votes.set(player.id, target.id); // se puede cambiar hasta revelar
      if (everyoneDid(room, game.votes)) return revealEntry(room, ctx);
      ctx.broadcast(room);
    }
  },

  playerState(game, room, player) {
    const base = {
      mode: 'sido',
      phase: game.phase,
      endsAt: game.endsAt,
      prompt: game.prompt,
      submittedCount: game.submissions.size,
      connectedCount: connectedPlayers(room).length
    };
    if (game.phase === 'guess' || game.phase === 'reveal') {
      const entry = game.entries[game.current];
      base.index = game.current;
      base.total = game.entries.length;
      base.entryText = entry?.text ?? null;
      base.votesCount = game.votes.size;
    }
    if (game.phase === 'reveal' && game.lastReveal) {
      base.reveal = game.lastReveal;
    }
    if (game.phase === 'done') {
      base.aborted = game.aborted;
      base.results = resultsFor(room, game);
    }
    return base;
  },

  onPlayerLeave(game, room, ctx) {
    if (game.phase === 'write' && everyoneDid(room, game.submissions)) {
      if (game.submissions.size >= 2) beginGuess(room, ctx);
    } else if (game.phase === 'guess' && everyoneDid(room, game.votes)) {
      revealEntry(room, ctx);
    }
  },

  hostState(game, room) {
    const base = {
      mode: 'sido',
      phase: game.phase,
      endsAt: game.endsAt,
      prompt: game.prompt,
      submittedCount: game.submissions.size,
      connectedCount: connectedPlayers(room).length
    };
    if (game.phase === 'guess' || game.phase === 'reveal') {
      const entry = game.entries[game.current];
      base.index = game.current;
      base.total = game.entries.length;
      base.entryText = entry?.text ?? null;
      base.votesCount = game.votes.size;
    }
    if (game.phase === 'reveal' && game.lastReveal) {
      base.reveal = game.lastReveal;
    }
    if (game.phase === 'done') {
      base.aborted = game.aborted;
      base.results = resultsFor(room, game);
    }
    return base;
  },

  playerState(game, room, player) {
    const base = {
      mode: 'sido',
      phase: game.phase,
      endsAt: game.endsAt,
      prompt: game.prompt,
      mySubmitted: game.submissions.has(player.id),
      myText: game.submissions.get(player.id) ?? null,
      submittedCount: game.submissions.size,
      connectedCount: connectedPlayers(room).length
    };
    if (game.phase === 'guess' || game.phase === 'reveal') {
      const entry = game.entries[game.current];
      base.index = game.current;
      base.total = game.entries.length;
      base.entryText = entry?.text ?? null;
      base.myVote = game.votes.get(player.id) ?? null;
      base.votesCount = game.votes.size;
    }
    if (game.phase === 'reveal' && game.lastReveal) {
      const r = game.lastReveal;
      base.reveal = {
        authorId: r.authorId,
        authorName: r.authorName,
        authorAvatar: r.authorAvatar,
        correctIds: r.correctIds,
        tally: r.tally,
        authorBonus: r.authorBonus
      };
      base.iWasCaught = r.authorId === player.id && r.correctIds.length > 0;
      base.iEscaped = r.authorId === player.id && r.correctIds.length === 0;
      base.myGuessRight = r.correctIds.includes(player.id);
      base.myGain = r.gains[player.id] ?? 0;
    }
    if (game.phase === 'done') {
      base.aborted = game.aborted;
      base.results = resultsFor(room, game);
    }
    return base;
  }
};

function beginWrite(room, ctx) {
  const game = room.game;
  if (!game || game.mode !== 'sido') return;
  game.phase = 'write';
  ctx.setTimer(room, WRITE_MS, (r, c) => {
    if (r.game?.mode === 'sido' && r.game.phase === 'write') {
      if (r.game.submissions.size >= 2) beginGuess(r, c);
      else abort(r, c, 'No hubo suficientes confesiones. ¡La próxima vez mojaros más!');
    }
  });
  ctx.broadcast(room);
}

function beginGuess(room, ctx) {
  const game = room.game;
  if (!game || game.mode !== 'sido' || game.phase !== 'write') return;
  if (game.submissions.size < 2) {
    return abort(room, ctx, 'No hubo suficientes confesiones. ¡La próxima vez mojaros más!');
  }
  game.entries = shuffle(
    [...game.submissions.entries()].map(([authorId, text]) => ({ authorId, text }))
  );
  game.current = 0;
  game.votes = new Map();
  game.lastReveal = null;
  game.submissions = new Map(); // ya no se necesita el texto original
  game.phase = 'guess';
  ctx.setTimer(room, GUESS_MS, (r, c) => revealEntry(r, c));
  ctx.broadcast(room);
}

function revealEntry(room, ctx) {
  const game = room.game;
  if (!game || game.mode !== 'sido' || game.phase !== 'guess') return;
  const entry = game.entries[game.current];
  if (!entry) return nextEntry(room, ctx);

  const author = room.players.get(entry.authorId);
  const correctIds = [];
  const counts = new Map();
  for (const [voterId, targetId] of game.votes) {
    if (!room.players.has(voterId)) continue;
    counts.set(targetId, (counts.get(targetId) ?? 0) + 1);
    if (targetId === entry.authorId) correctIds.push(voterId);
  }

  const gains = {};
  for (const id of correctIds) {
    const p = room.players.get(id);
    if (!p) continue;
    p.score += CORRECT_POINTS;
    gains[id] = (gains[id] ?? 0) + CORRECT_POINTS;
  }
  let authorBonus = 0;
  if (correctIds.length === 0 && author) {
    author.score += STEALTH_POINTS;
    gains[author.id] = (gains[author.id] ?? 0) + STEALTH_POINTS;
    authorBonus = STEALTH_POINTS;
  }

  const tally = [...room.players.values()]
    .map((p) => ({ id: p.id, name: p.name, avatar: p.avatar, votes: counts.get(p.id) ?? 0 }))
    .sort((a, b) => b.votes - a.votes);

  game.lastReveal = {
    text: entry.text,
    authorId: entry.authorId,
    authorName: author?.name ?? 'Alguien',
    authorAvatar: author?.avatar ?? null,
    correctIds,
    tally,
    authorBonus,
    gains,
    guessers: game.votes.size
  };
  game.history.push({ authorId: entry.authorId, caught: correctIds.length, guessers: game.votes.size });
  game.phase = 'reveal';
  ctx.setTimer(room, REVEAL_MS, (r, c) => nextEntry(r, c));
  ctx.broadcast(room);
}

function nextEntry(room, ctx) {
  const game = room.game;
  if (!game || game.mode !== 'sido' || game.phase !== 'reveal') return;
  game.current += 1;
  if (game.current >= game.entries.length) {
    return finish(room, ctx);
  }
  game.votes = new Map();
  game.lastReveal = null;
  game.phase = 'guess';
  ctx.setTimer(room, GUESS_MS, (r, c) => revealEntry(r, c));
  ctx.broadcast(room);
}

function abort(room, ctx, message) {
  const game = room.game;
  if (!game) return;
  game.phase = 'done';
  game.aborted = message;
  game.entries = [];
  ctx.setTimer(room, 0);
  ctx.broadcast(room);
}

function finish(room, ctx) {
  const game = room.game;
  if (!game) return;
  game.phase = 'done';
  game.lastReveal = null;
  game.endsAt = null;
  ctx.setTimer(room, 0);
  ctx.broadcast(room);
}

function resultsFor(room, game) {
  const caughtBy = new Map();
  for (const h of game.history) caughtBy.set(h.authorId, h.caught);
  return [...room.players.values()]
    .filter((p) => caughtBy.has(p.id))
    .map((p) => ({
      id: p.id,
      name: p.name,
      avatar: p.avatar,
      caught: caughtBy.get(p.id),
      escaped: caughtBy.get(p.id) === 0
    }))
    .sort((a, b) => a.caught - b.caught);
}
