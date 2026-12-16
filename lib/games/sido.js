import { SIDO } from '../content.js';
import { shuffle, sample, cleanParagraph } from '../util.js';
import { connectedPlayers, everyoneDid } from './common.js';

// ¿HAS SIDO TÚ? — confesiones anónimas.
// 1) Todos escriben una confesión sobre el tema elegido.
// 2) Se leen una a una y cada uno vota quién cree que la escribió.
// 3) Solo se enseñan las sospechas: el autor NUNCA se revela ni sale del servidor.

const INTRO_MS = 4000;
const WRITE_MS = 90000;
const GUESS_MS = 28000;
const REVEAL_MS = 9000;
const VOTE_POINTS = 50; // igual para todos: el marcador no puede delatar a nadie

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
      history: [],
      votes: new Map(),
      lastReveal: null,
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
      base.results = game.history;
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
      base.results = game.history;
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
      base.reveal = game.lastReveal;
      base.myGain = game.votes.has(player.id) ? VOTE_POINTS : 0;
    }
    if (game.phase === 'done') {
      base.aborted = game.aborted;
      base.results = game.history;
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

  const counts = new Map();
  for (const [voterId, targetId] of game.votes) {
    const voter = room.players.get(voterId);
    if (!voter) continue;
    voter.score += VOTE_POINTS;
    counts.set(targetId, (counts.get(targetId) ?? 0) + 1);
  }

  const tally = [...room.players.values()]
    .map((p) => ({ id: p.id, name: p.name, avatar: p.avatar, votes: counts.get(p.id) ?? 0 }))
    .sort((a, b) => b.votes - a.votes);
  const top = tally[0]?.votes ? tally.filter((t) => t.votes === tally[0].votes) : [];

  game.lastReveal = { text: entry.text, tally, suspects: top.map((t) => t.name), guessers: game.votes.size };
  game.history.push({ text: entry.text, suspects: top.map((t) => t.name), votes: tally[0]?.votes ?? 0 });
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
