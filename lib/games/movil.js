import { connectedPlayers } from './common.js';
import { sample, clampInt } from '../util.js';

// JUEGOS DE MÓVIL: agitar, mantener el equilibrio y quedarse quieto.
const KINDS = ['agitar', 'saltos', 'coches'];
// Solo salen dentro de la isla.
const ISLA = ['cocos', 'volcan', 'torre'];
const INTRO_MS = 4000;
const PLAY_MS = 20000;
const RESULT_MS = 7000;
const READY_MS = 4000;
const POINTS = [400, 250, 150];
const COOP_TARGET = 260; // puntos de media por jugador para superar el reto en equipo
// Minijuegos propios de cada reto especial.
const VERSUS = { '1v1': ['tira', 'globo', 'globo', 'torre'], '1vall': ['escondite', 'escondite', 'tira'], coop: [...KINDS, ...ISLA] };
const HIDE_TURNS = 3;
const PICK_MS = 10000;
const SHOW_MS = 4000;

export default {
  id: 'movil',
  minPlayers: 2,

  create(room, opts = {}) {
    const total = clampInt(opts.rounds ?? 3, 1, 3, 3);
    const kinds = opts.versus ? sample(VERSUS[opts.versus], total) : sample(opts.set === 'isla' ? ISLA : KINDS, total);
    return { versus: opts.versus ?? null, hero: opts.hero ?? null, duelists: opts.duelists ?? null, outcome: null, mode: 'movil', phase: 'intro', round: 0, totalRounds: total, kinds, kind: null, scores: new Map(), results: null, endsAt: null };
  },

  start(game, room, ctx) {
    ctx.setTimer(room, INTRO_MS, (r, c) => go(r, c));
  },

  hostAction(game, room, ctx, action) {
    if (action?.type !== 'next') return;
    if (game.phase === 'ready') play(room, ctx);
    else if (game.phase === 'play' && game.kind === 'escondite') (game.hide.stage === 'pick' ? reveal : afterReveal)(room, ctx);
    else if (game.phase === 'play') finish(room, ctx);
    else if (game.phase === 'result') go(room, ctx);
  },

  playerAction(game, room, ctx, player, action) {
    if (game.kind === 'escondite') return pick(game, room, ctx, player, action);
    if (action?.type !== 'score' || game.phase !== 'play') return;
    if (game.duelists && !game.duelists.includes(player.id)) return;
    const value = Math.max(0, Math.min(Math.round(Number(action.value) || 0), 1000));
    game.scores.set(player.id, value);
    if (action.final) game.finals.add(player.id);
    if (playing(game, room).every((p) => game.finals.has(p.id))) return finish(room, ctx);
    ctx.broadcast(room);
  },

  onPlayerLeave() {},

  hostState: (game, room) => state(game, room),
  playerState: (game, room, player) => {
    const s = state(game, room);
    if (s.hide) s.hide.mine = game.hide.picks.get(player.id) ?? null;
    return s;
  }
};

function state(game, room) {
  return {
    mode: 'movil', phase: game.phase, round: game.round, totalRounds: game.totalRounds, endsAt: game.endsAt, kind: game.kind,
    versus: versusInfo(game, room),
    live: playing(game, room).map((p) => ({ id: p.id, name: p.name, avatar: p.avatar, value: game.scores.get(p.id) ?? 0 })),
    results: game.results,
    hide: game.kind === 'escondite' && game.hide ? hideState(game, room) : null
  };
}

function go(room, ctx) {
  const game = room.game;
  if (!game || game.mode !== 'movil') return;
  if (game.round >= game.totalRounds) {
    game.phase = 'done';
    ctx.setTimer(room, 0);
    return ctx.broadcast(room);
  }
  game.kind = game.kinds[game.round];
  game.round += 1;
  game.scores = new Map();
  game.finals = new Set();
  game.results = null;
  game.phase = 'ready';
  ctx.setTimer(room, READY_MS, (r, c) => play(r, c));
  ctx.broadcast(room);
}

function play(room, ctx) {
  const game = room.game;
  if (!game || game.mode !== 'movil' || game.phase !== 'ready') return;
  game.phase = 'play';
  if (game.kind === 'escondite') {
    const hunters = playing(game, room).length - 1;
    game.hide = { turn: 0, survived: 0, finds: new Map(), spots: Math.max(3, Math.min(12, Math.round(hunters * 1.45) + 1)) };
    return hideTurn(room, ctx);
  }
  ctx.setTimer(room, PLAY_MS + 1500, (r, c) => finish(r, c));
  ctx.broadcast(room);
}

function finish(room, ctx) {
  const game = room.game;
  if (!game || game.mode !== 'movil' || game.phase !== 'play') return;
  const list = playing(game, room).map((p) => ({ p, value: game.scores.get(p.id) ?? 0 })).sort((a, b) => b.value - a.value);
  game.results = list.map(({ p, value }) => {
    const rank = 1 + list.filter((o) => o.value > value).length;
    const points = value > 0 ? POINTS[rank - 1] ?? 50 : 0;
    p.score += points;
    return { name: p.name, avatar: p.avatar, value, points };
  });
  if (game.versus) game.outcome = judge(game, room, list);
  game.phase = 'result';
  ctx.setTimer(room, RESULT_MS, (r, c) => go(r, c));
  ctx.broadcast(room);
}

// EL ESCONDITE (1 contra todos): uno se esconde tras una palmera y el resto lanza cocos.
function hideTurn(room, ctx) {
  const hide = room.game.hide;
  hide.turn += 1;
  hide.stage = 'pick';
  hide.picks = new Map();
  ctx.setTimer(room, PICK_MS, (r, c) => reveal(r, c));
  ctx.broadcast(room);
}

function pick(game, room, ctx, player, action) {
  if (action?.type !== 'pick' || game.phase !== 'play' || game.hide?.stage !== 'pick') return;
  const spot = Math.round(Number(action.spot));
  if (!(spot >= 0 && spot < game.hide.spots)) return;
  game.hide.picks.set(player.id, spot);
  if (playing(game, room).every((p) => game.hide.picks.has(p.id))) return reveal(room, ctx);
  ctx.broadcast(room);
}

function reveal(room, ctx) {
  const game = room.game;
  if (!game || game.phase !== 'play' || game.hide?.stage !== 'pick') return;
  const hide = game.hide;
  if (!hide.picks.has(game.hero)) hide.picks.set(game.hero, Math.floor(Math.random() * hide.spots));
  const at = hide.picks.get(game.hero);
  const found = [...hide.picks].filter(([id, spot]) => id !== game.hero && spot === at).map(([id]) => id);
  if (!found.length) hide.survived += 1;
  for (const id of found) hide.finds.set(id, (hide.finds.get(id) ?? 0) + 1);
  hide.stage = 'show';
  ctx.setTimer(room, SHOW_MS, (r, c) => afterReveal(r, c));
  ctx.broadcast(room);
}

function afterReveal(room, ctx) {
  const game = room.game;
  if (!game || game.phase !== 'play' || game.hide?.stage !== 'show') return;
  if (game.hide.turn < HIDE_TURNS) return hideTurn(room, ctx);
  for (const p of playing(game, room)) game.scores.set(p.id, 333 * (p.id === game.hero ? game.hide.survived : game.hide.finds.get(p.id) ?? 0));
  finish(room, ctx);
}

function hideState(game, room) {
  const hide = game.hide;
  const show = hide.stage === 'show';
  return {
    stage: hide.stage, turn: hide.turn, turns: HIDE_TURNS, spots: hide.spots, survived: hide.survived, hero: game.hero,
    heroName: nameOf(room, game.hero),
    picked: hide.picks.size,
    // Hasta que se destapa, nadie ve dónde ha apuntado nadie.
    shots: show ? [...hide.picks].filter(([id]) => id !== game.hero).map(([id, spot]) => ({ name: nameOf(room, id), spot })) : [],
    at: show ? hide.picks.get(game.hero) : null
  };
}

const playing = (game, room) => connectedPlayers(room).filter((p) => !game.duelists || game.duelists.includes(p.id));
const nameOf = (room, id) => room.players.get(id)?.name ?? '?';

function versusInfo(game, room) {
  if (!game.versus) return null;
  const label = game.versus === '1v1' ? `⚔️ ${game.duelists.map((id) => nameOf(room, id)).join(' contra ')}`
    : game.versus === '1vall' ? `👊 ${nameOf(room, game.hero)} contra todos`
      : `🤝 Todos a una: sumad ${COOP_TARGET * playing(game, room).length} puntos`;
  return { type: game.versus, label, players: game.duelists, hero: game.hero, outcome: game.outcome };
}

/** Quién gana el reto especial y cuántas casillas se mueve cada uno. */
function judge(game, room, list) {
  const all = (ids, n) => Object.fromEntries(ids.map((id) => [id, n]));
  const ids = list.map((e) => e.p.id);
  if (game.versus === '1v1') {
    const [a, b] = list;
    if (!b || a.value === b.value) return { good: true, title: '🤝 Empate', text: 'Nadie se mueve. Qué sosos.', deltas: {} };
    return { good: true, title: `⚔️ Gana ${a.p.name}`, text: `${a.p.name} avanza 6 y ${b.p.name} retrocede 3`, deltas: { [a.p.id]: 6, [b.p.id]: -3 } };
  }
  if (game.versus === '1vall') {
    const hero = list.find((e) => e.p.id === game.hero);
    const rest = list.filter((e) => e !== hero);
    const average = rest.reduce((t, e) => t + e.value, 0) / Math.max(1, rest.length);
    if (hero && (game.kind === 'escondite' ? game.hide.survived >= 2 : hero.value > average)) return { good: true, title: `👑 ${hero.p.name} puede con todos`, text: `${hero.p.name} avanza 8 casillas`, deltas: { [hero.p.id]: 8 } };
    return { good: false, title: '👊 Gana el pueblo', text: 'Todos los demás avanzan 3 casillas', deltas: all(rest.map((e) => e.p.id), 3) };
  }
  const total = list.reduce((t, e) => t + e.value, 0);
  const goal = COOP_TARGET * list.length;
  return total >= goal
    ? { good: true, title: '🤝 ¡Equipazo!', text: `${total} de ${goal} puntos. Todos avanzan 5`, deltas: all(ids, 5) }
    : { good: false, title: '🙃 Qué desastre de equipo', text: `${total} de ${goal} puntos. Todos retroceden 3`, deltas: all(ids, -3) };
}
