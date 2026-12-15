import { CONOCER } from '../content.js';
import { shuffle, sample } from '../util.js';

// PREGUNTAS PARA CONOCERSE — ronda de preguntas en voz alta, una por persona.
// Nivel suave: mezcla preguntas ligeras y profundas. Nivel atrevido: incluye las picantes.
// Sin puntos y sin prisa: el anfitrión o el jugador al que le toca pasan a la siguiente.

const INTRO_MS = 3200;
const TURNS_PER_PLAYER = 2;

export default {
  id: 'conocer',
  minPlayers: 2,

  create(room) {
    const pool = CONOCER.filter(
      (p) => room.settings.spicy === 'atrevido' || p.level === 'suave' || p.level === 'profundo'
    );
    const ids = [...room.players.keys()];
    const order = [];
    for (let lap = 0; lap < TURNS_PER_PLAYER; lap++) order.push(...shuffle(ids));
    const prompts = sample(pool, order.length);
    return {
      mode: 'conocer',
      phase: 'intro',
      order,
      prompts,
      turnIndex: 0,
      totalTurns: order.length,
      currentPlayerId: null,
      prompt: null,
      promptLevel: null,
      endsAt: null
    };
  },

  start(game, room, ctx) {
    ctx.setTimer(room, INTRO_MS, (r, c) => nextTurn(r, c));
  },

  hostAction(game, room, ctx, action) {
    if (action?.type === 'next' && game.phase === 'turn') nextTurn(room, ctx);
  },

  playerAction(game, room, ctx, player, action) {
    if (action?.type !== 'done' || game.phase !== 'turn') return;
    if (game.currentPlayerId !== player.id) return;
    nextTurn(room, ctx);
  },

  // Si el jugador al que le toca se va, no bloqueamos la ronda: el anfitrión puede pasar.
  onPlayerLeave() {},

  hostState(game, room) {
    const cur = game.currentPlayerId ? room.players.get(game.currentPlayerId) : null;
    return {
      mode: 'conocer',
      phase: game.phase,
      endsAt: game.endsAt,
      prompt: game.prompt,
      promptLevel: game.promptLevel,
      turn: game.turnIndex + 1,
      totalTurns: game.totalTurns,
      currentPlayer: cur ? { id: cur.id, name: cur.name, avatar: cur.avatar, connected: cur.connected } : null,
      remaining: Math.max(0, game.totalTurns - game.turnIndex - 1)
    };
  },

  playerState(game, room, player) {
    const cur = game.currentPlayerId ? room.players.get(game.currentPlayerId) : null;
    return {
      mode: 'conocer',
      phase: game.phase,
      endsAt: game.endsAt,
      prompt: game.prompt,
      promptLevel: game.promptLevel,
      turn: game.turnIndex + 1,
      totalTurns: game.totalTurns,
      isMyTurn: game.currentPlayerId === player.id,
      currentPlayer: cur ? { id: cur.id, name: cur.name, avatar: cur.avatar } : null
    };
  }
};

function nextTurn(room, ctx) {
  const game = room.game;
  if (!game || game.mode !== 'conocer') return;
  ctx.setTimer(room, 0);
  game.turnIndex += 1;
  if (game.turnIndex >= game.totalTurns) {
    game.phase = 'done';
    game.currentPlayerId = null;
    game.prompt = null;
    game.endsAt = null;
    ctx.broadcast(room);
    return;
  }
  const pid = game.order[game.turnIndex];
  const prompt = game.prompts[game.turnIndex];
  game.currentPlayerId = pid;
  game.prompt = prompt?.text ?? null;
  game.promptLevel = prompt?.level ?? 'suave';
  game.phase = 'turn';
  game.endsAt = null;
  ctx.broadcast(room);
}
