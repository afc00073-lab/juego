import { splash } from './splash.js';
import { mimBanner } from './mim.js';
import { mountThrow, stopSensors } from './phone-party.js';
import { mountGame, stopGame, updateStandings, myChar, saveChar } from './minijuego.js';
import { howtoHtml } from './juegos/howto.js';
import { CHARS, drawChar } from './juegos/chars.js';
import { enableMotion } from './motion.js';
import { phoneMusic } from './phone-music.js';
import {
  socket, $, $$, esc, avatarHtml, toast, startTimer, mountReactionBar, loadProfile,
  saveProfile, saveRoom, loadRoom, makePlayerId, sortByScore, plural
} from './shared.js';
import { PhotoLab, randomEmojiAvatar } from './photo-lab.js';
import { DrawPad } from './draw-pad.js';

const MODE = {
  saber: { name: 'El Saber es Poder', emoji: '🧠', color: 'cyan' },
  quien: { name: '¿Quién es más...?', emoji: '👉', color: 'pink' },
  sido: { name: '¿Has sido tú?', emoji: '🕵️', color: 'lime' },
  conocer: { name: 'Preguntas para conocerse', emoji: '💬', color: 'violet' },
  foto: { name: 'Dibuja la foto', emoji: '🎨', color: 'orange' },
  nunca: { name: 'Yo nunca', emoji: '🙈', color: 'lime' },
  parejas: { name: 'Pareja perfecta', emoji: '💘', color: 'violet' },
  retos: { name: 'Retos en pareja', emoji: '🎭', color: 'pink' },
  impostor: { name: 'El impostor', emoji: '🕵️‍♂️', color: 'violet' },
  mentira: { name: 'Mentira piadosa', emoji: '🤥', color: 'cyan' },
  reflejos: { name: 'Duelo de reflejos', emoji: '⚡', color: 'lime' },
  frase: { name: 'Termina la frase', emoji: '✍️', color: 'pink' },
  mimica: { name: 'Mímica, tabú y cine', emoji: '🤐', color: 'orange' },
  movil: { name: 'Juegos de móvil', emoji: '📳', color: 'cyan' },
  atajo: { name: 'Atajo', emoji: '🚀', color: 'lime' },
  resbalon: { name: 'Resbalón', emoji: '🍌', color: 'pink' }
};
const PARTY_NAMES = {
  saber: 'El Saber es Poder',
  quien: '¿Quién es más...?',
  nunca: 'Yo nunca',
  sido: '¿Has sido tú?',
  parejas: 'Pareja perfecta',
  retos: 'Retos en pareja',
  foto: 'Dibuja la foto',
  impostor: 'El impostor',
  mentira: 'Mentira piadosa',
  reflejos: 'Duelo de reflejos'
};
const LETTERS = ['A', 'B', 'C', 'D'];
const LEVEL = { suave: 'Ligera', profundo: 'Profunda', picante: 'Picante 🔥' };

/* ---------------------------------------------------------------- Estado local */

const params = new URLSearchParams(window.location.search);
const roomFromUrl = (params.get('room') || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4);
let roomCode = roomFromUrl || loadRoom() || '';
let profile = loadProfile();

const draft = {
  playerId: profile?.id || makePlayerId(),
  name: profile?.name || '',
  avatar: profile?.avatarLocal || randomEmojiAvatar().dataUrl
};

let joined = false;
let state = null;
let joining = false;
let pendingJoin = false;
let firstConnectDone = false;
let lastViewKey = '';
let liveUpdate = () => {};
let timerStop = () => {};
let lab = null;
let pad = null;
let editorLab = null;
let editorOpen = false;

const screenEl = $('#screen');
const reactionBar = $('#reaction-bar');

/* ---------------------------------------------------------------- Arranque */

mountReactionBar(reactionBar);
bindScreen();
bindDocument();
bindSocket();
updateChrome();

if (socket.connected) {
  firstConnectDone = true;
  if (profile?.name && roomCode) attemptJoin({ silent: true });
  else renderJoin();
} else {
  renderBoot();
}

function renderBoot() {
  joined = false;
  if (!screenEl.querySelector('.wait-screen')) {
    screenEl.innerHTML = waitCard('🎉', 'LA PREVIA', 'Conectando con la fiesta…');
  }
}

/* ---------------------------------------------------------------- Socket */

function bindSocket() {
  socket.on('connect', () => {
    updateConn(true);
    if (!firstConnectDone) {
      firstConnectDone = true;
      if (profile?.name && roomCode) attemptJoin({ silent: true });
      else renderJoin();
      return;
    }
    if (joined && profile) {
      attemptJoin({ silent: true });
    } else if (pendingJoin) {
      pendingJoin = false;
      attemptJoin();
    }
  });

  socket.on('disconnect', () => {
    updateConn(false);
  });

  socket.on('player:state', (next) => {
    if (!joined) return;
    state = next;
    render();
  });

  socket.on('notice', (n) => {
    if (n?.message) toast(n.message, n.type === 'error' ? 'error' : '');
  });

  socket.on('player:kicked', () => {
    cleanupRoom();
    renderJoin('Te han sacado de la sala.');
  });

  socket.on('room:closed', () => {
    cleanupRoom();
    renderJoin('El anfitrión ha cerrado la sala. Entra en otra con un código nuevo.');
  });

  socket.on('player:replaced', () => {
    cleanupRoom();
    screenEl.innerHTML = `
      <div class="wait-screen">
        <span class="big-emoji">🪟</span>
        <h1 class="wait-title">Estás jugando en otra pestaña</h1>
        <p class="wait-sub">Este móvil ha abierto la previa en otro sitio. Deja solo una pestaña para no liaros.</p>
        <button class="btn btn--pink" type="button" data-reload>Recargar esta pestaña</button>
      </div>`;
  });
}

function updateConn(ok) {
  const dot = $('#conn-dot');
  if (dot) dot.classList.toggle('is-off', !ok);
}

/* ---------------------------------------------------------------- Entrar */

function attemptJoin({ silent = false } = {}) {
  if (joining) return;
  if (!socket.connected) {
    pendingJoin = true;
    if (!silent) toast('Conectando con el servidor…');
    renderBoot();
    return;
  }
  joining = true;
  if (!draft.avatar) draft.avatar = randomEmojiAvatar().dataUrl;
  if (silent && !joined) renderBoot();

  const btn = $('#join-btn');
  if (btn && !silent) {
    btn.disabled = true;
    btn.textContent = 'Entrando…';
  }

  const payload = { code: roomCode, playerId: draft.playerId, name: draft.name };
  // Solo mandamos la imagen cuando es una foto nueva; si es una URL del servidor,
  // el avatar ya está guardado y reenviarla lo duplicaría.
  if (typeof draft.avatar === 'string' && draft.avatar.startsWith('data:image/')) payload.avatar = draft.avatar;

  socket.timeout(9000).emit('lobby:join', payload, (err, res) => {
    joining = false;
    if (err) {
      if (silent) renderJoin('El servidor no responde. Mira la conexión y vuelve a intentarlo.');
      else failJoin('El servidor no responde. Mira la conexión y vuelve a intentarlo.');
      return;
    }
    if (!res?.ok) {
      if (silent) renderJoin(res?.error || 'No se pudo entrar en la sala.');
      else failJoin(res?.error || 'No se pudo entrar en la sala.');
      return;
    }
    onJoined(res);
  });
}

function onJoined(res) {
  joined = true;
  state = res;
  roomCode = res.code;
  profile = {
    id: res.you.id,
    name: res.you.name,
    // La foto vive en el servidor; guardamos la copia local solo para volver a editar.
    avatarLocal: typeof draft.avatar === 'string' && draft.avatar.startsWith('data:image/') ? draft.avatar : profile?.avatarLocal || null
  };
  draft.name = res.you.name;
  saveProfile(profile);
  saveRoom(roomCode);
  lastViewKey = '';
  updateChrome();
  render();
}

function failJoin(message) {
  const btn = $('#join-btn');
  if (btn) {
    btn.disabled = false;
    btn.textContent = 'Entrar en la fiesta →';
  }
  const err = $('#join-error');
  if (err) err.textContent = message;
  else renderJoin(message);
}

/* ---------------------------------------------------------------- Pantallas base */

function renderJoin(message = '') {
  joined = false;
  state = null;
  cleanupLab();
  cleanupPad();
  timerStop();
  timerStop = () => {};
  lastViewKey = '';

  if (!screenEl.querySelector('.join-screen')) {
    screenEl.innerHTML = `
      <div class="join-screen">
        <div class="join-logo">★</div>
        <p class="eyebrow">${roomCode ? `Sala ${esc(roomCode)}` : 'Juego de fiesta'}</p>
        <h1>Entra en<br><span class="accent">la previa</span></h1>
        <p class="join-lead">Pon tu nombre, monta tu personaje y ya estás dentro. Sin instalar nada.</p>
        <button class="avatar-picker" type="button" id="avatar-pick">
          <span class="avatar-picker__img"><img src="${esc(draft.avatar)}" alt="Tu avatar"></span>
          <span class="avatar-picker__badge">🎭 Editar</span>
        </button>
        <div class="field">
          <label for="nick-input">Tu nombre</label>
          <input class="input" id="nick-input" maxlength="16" autocomplete="nickname" placeholder="Ej. Marta" value="${esc(draft.name)}">
        </div>
        <div class="field">
          <label for="code-input">Código de la sala</label>
          <input class="input input--code" id="code-input" maxlength="4" inputmode="text" autocomplete="off" spellcheck="false" placeholder="····" value="${esc(roomCode)}">
        </div>
        <button class="btn btn--pink btn--lg btn--block" type="button" id="join-btn">Entrar en la fiesta →</button>
        <p class="error-text" id="join-error">${esc(message)}</p>
        <p class="fineprint">La cámara solo se activa si tú la abres. Fotos y confesiones viven en memoria y se borran al cerrar la sala.</p>
      </div>`;
    const nick = $('#nick-input');
    if (!draft.name) setTimeout(() => nick?.focus(), 50);
  }
  const err = $('#join-error');
  if (err && message) err.textContent = message;
  const btn = $('#join-btn');
  if (btn) {
    btn.disabled = false;
    btn.textContent = 'Entrar en la fiesta →';
  }
  updateChrome();
}

function cleanupRoom() {
  joined = false;
  state = null;
  joined = false;
  cleanupLab();
  cleanupPad();
  timerStop();
  timerStop = () => {};
  lastViewKey = '';
  saveRoom('');
  updateChrome();
}

function render() {
  updateChrome();
  if (!joined || !state) return;

  if (!state.game) {
    if (state.party) {
      renderPartyBoardPhone();
      return;
    }
    renderLobby();
    return;
  }

  const g = state.game;
  const key = `${g.mode}:${g.phase}:${g.round ?? ''}:${g.index ?? ''}:${g.turn ?? ''}:${state.party ? state.party.position : ''}`;
  if (key === lastViewKey) {
    liveUpdate(g);
    return;
  }

  lastViewKey = key;
  cleanupLab();
  cleanupPad();
  timerStop();
  timerStop = () => {};

  const view = buildGameView(state);
  if (!view) {
    renderLobby();
    return;
  }
  splash(state.game);
  screenEl.innerHTML = `<div class="game-view fade-in">${state.party ? partyBarHtml(state.party) : ''}${view.html}</div>`;
  window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
  if (g.endsAt) timerStop = startTimer($('#play-timer'), g.endsAt, state.serverNow);
  view.after?.(g);
  liveUpdate = view.live || (() => {});
  updateChrome();
}

function renderLobby() {
  lastViewKey = 'lobby';
  cleanupLab();
  cleanupPad();
  timerStop();
  timerStop = () => {};
  const s = state;
  const players = s.players;
  screenEl.innerHTML = `
    <div class="lobby-player fade-in">
      <div class="player-hero card">
        <p class="eyebrow">Estás dentro</p>
        <div class="player-hero__avatar">${avatarHtml(s.you, 'avatar--xl')}</div>
        <h1>${esc(s.you.name)}</h1>
        <p class="hint">Esperando a que el anfitrión elija juego en la pantalla grande.</p>
        <button class="btn btn--ghost btn--sm" type="button" data-edit-avatar>🎭 Cambiar personaje</button>
      </div>

      <div class="lobby-tips card">
        <p class="eyebrow">Cómo va esto</p>
        <ul>
          <li><span>👀</span><p>Las preguntas y los resultados salen en la pantalla del portátil.</p></li>
          <li><span>📱</span><p>Tu móvil es el mando: responde, vota y confiesa.</p></li>
          <li><span>🤫</span><p>Las confesiones de “¿Has sido tú?” son anónimas hasta que se revela.</p></li>
        </ul>
      </div>

      <div class="lobby-roster card">
        <div class="row row--between">
          <p class="eyebrow">En la sala</p>
          <span class="tag">${players.length} ${plural(players.length, 'jugador', 'jugadores')}</span>
        </div>
        <div class="roster">
          ${players.map((p) => `<div class="roster__item ${p.connected ? '' : 'is-off'}">${avatarHtml(p, 'avatar--sm')}<span>${esc(p.name)}</span></div>`).join('')}
        </div>
      </div>

      <p class="host-note ${s.hostConnected ? '' : 'is-off'}">${s.hostConnected ? '🟢 El anfitrión está conectado.' : '🔴 El anfitrión se ha desconectado. Espera un momento…'}</p>
    </div>`;
  updateChrome();
}

function updateChrome() {
  const inApp = joined && state;
  const scoreChip = $('#score-chip');
  const roomChip = $('#room-chip');
  if (scoreChip) scoreChip.hidden = !inApp;
  if (roomChip) roomChip.hidden = !inApp;
  if (inApp) {
    const score = $('#score-value');
    if (score) score.textContent = state.you?.score ?? 0;
    roomChip.innerHTML = `SALA <b>${esc(state.code)}</b>`;
  }
  const hideForFocus = inApp && state.game && (
    (state.game.mode === 'foto' && ['selfie', 'draw'].includes(state.game.phase)) ||
    (state.game.mode === 'sido' && state.game.phase === 'write')
  );
  reactionBar.hidden = !inApp || hideForFocus || state.game?.mode === 'movil';
}

/* ---------------------------------------------------------------- Constructores de vista */

function buildGameView(s) {
  const g = s.game;
  if (g.phase === 'done') return buildDone(s);
  switch (g.mode) {
    case 'frase': return buildFrase(s);
    case 'mimica': return buildMimica(s);
    case 'movil': return buildMovil(s);
    case 'saber': return buildSaber(s);
    case 'quien': return buildQuien(s);
    case 'sido': return buildSido(s);
    case 'conocer': return buildConocer(s);
    case 'foto': return buildFoto(s);
    case 'nunca': return buildNunca(s);
    case 'parejas': return buildParejas(s);
    case 'retos': return buildRetos(s);
    case 'impostor': return buildImpostor(s);
    case 'mentira': return buildMentira(s);
    case 'reflejos': return buildReflejos(s);
    default: return null;
  }
}

function partyBarHtml(party) {
  if (party.finished) {
    return `<div class="party-bar party-bar--done"><b>🎉 Modo Fiesta</b><span>¡Fiesta completada!</span></div>`;
  }
  const tile = party.currentTile;
  const meta = tile ? MODE[tile.mode] : null;
  return `<div class="party-bar">
    <b>🎉 Isla · ${party.positions[state.you.id] ?? 0}/${party.total}</b>
    <span>${tile ? `Reto: ${esc(meta?.name || tile.label)}` : 'Esperando al anfitrión'}</span>
  </div>`;
}

/** Tablero en el móvil: los jugadores esperan la tirada del anfitrión o ven el final. */
function renderPartyBoardPhone() {
  splash(null);
  const s = state;
  const party = s.party;
  const key = `party:${party.phase}:${Boolean(party.move)}:${party.turn}:${party.step}:${party.active}:${party.positions[s.you.id]}`;
  if (key === lastViewKey) return;
  lastViewKey = key;
  stopSensors();
  cleanupLab();
  cleanupPad();
  timerStop();
  timerStop = () => {};

  const mine = party.positions[s.you.id] ?? 0;
  const rank = 1 + Object.values(party.positions).filter((n) => n > mine).length;
  const move = party.move?.id === s.you.id ? party.move : null;
  const myTurn = party.step === 'roll' && party.active === s.you.id && !party.move;
  const rules = party.rules.filter((r) => r.player === s.you.id).map((r) => `📜 Tu norma: ${r.text}`).join(' · ');
  const extra = { 1: '🥇 Dado de oro extra', 2: '🥈 Dado de plata extra', 3: '🥉 Dado de bronce extra' }[party.ranks[s.you.id]] || '🪵 Dado de madera extra';
  const title = party.finished ? '¡Isla completada!' : move ? `Has sacado ${move.total}${move.again ? ' · ¡Doble!' : ''}` : myTurn ? `¡Te toca! ${extra}` : party.step === 'roll' ? 'Atento a la pantalla' : 'Prepárate para el reto';
  screenEl.innerHTML = `
    <div class="game-view fade-in">
      <div class="party-bar"><b>🎉 Isla · casilla ${mine}/${party.total}</b><span>${rank}º en la isla</span></div>
      <div class="phone-card pop">
        <span class="big-emoji">${party.finished ? '🏆' : '🎲'}</span>
        <h1 class="phone-q phone-q--sm">${esc(title)}</h1>
        <p class="phone-hint">${move ? move.dice.map((d) => d.value).join(' + ') + ' · ' : ''}${move?.event ? esc(move.event.title + ': ' + move.event.text) : 'Mira la pantalla grande.'}</p>
        ${rules ? `<p class="phone-hint"><b>${esc(rules)}</b></p>` : ''}
        <div id="throw-box"></div>
      </div>
    </div>`;
  if (myTurn) mountThrow($('#throw-box'), socket);
}

function gameHead(g, progress) {
  const meta = MODE[g.mode] || { name: g.mode, emoji: '🎲', color: 'violet' };
  return `
    <div class="game-head">
      <div class="game-head__left">
        <span class="mode-pill mode-pill--${meta.color}">${meta.emoji} ${esc(meta.name)}</span>
        <span class="game-progress" id="head-progress">${esc(progress)}</span>
      </div>
      ${g.endsAt ? `<span class="timer" id="play-timer"><span class="timer-value">0:00</span></span>` : ''}
    </div>`;
}

function waitCard(emoji, title, text) {
  return `
    <div class="wait-screen pop">
      <span class="big-emoji">${emoji}</span>
      <h1 class="wait-title">${esc(title)}</h1>
      <p class="wait-sub">${esc(text)}</p>
    </div>`;
}

/* ---------------------------------------------------------------- EL SABER ES PODER */

function buildSaber(s) {
  const g = s.game;
  if (g.phase === 'intro') {
    return { html: gameHead(g, `${g.totalRounds} preguntas`) + waitCard('🧠', 'El Saber es Poder', 'Mira la pantalla grande. La primera pregunta sale en nada.') };
  }

  if (g.phase === 'question' && g.question) {
    const q = g.question;
    const html = gameHead(g, `Pregunta ${g.round} de ${g.totalRounds}`) + `
      <div class="phone-card pop">
        <p class="eyebrow">${esc(q.cat)} · velocidad cuenta</p>
        <h1 class="phone-q">${esc(q.q)}</h1>
        <div class="answers">
          ${q.options.map((o, i) => `<button class="answer answer--${i}" type="button" data-answer="${i}"><span class="answer__letter">${LETTERS[i]}</span><span>${esc(o)}</span></button>`).join('')}
        </div>
        <p class="phone-hint" id="saber-hint">${g.myAnswer === null ? 'Elige una respuesta. No hay vuelta atrás.' : '✅ Respuesta enviada. Mira la pantalla.'}</p>
      </div>`;
    return {
      html,
      live: (gg) => {
        $$('.answer').forEach((btn) => {
          const i = Number(btn.dataset.answer);
          btn.classList.toggle('is-picked', i === gg.myAnswer);
          btn.disabled = gg.myAnswer !== null;
        });
        const hint = $('#saber-hint');
        if (hint) hint.textContent = gg.myAnswer === null ? 'Elige una respuesta. No hay vuelta atrás.' : '✅ Respuesta enviada. Mira la pantalla.';
      }
    };
  }

  if (g.phase === 'reveal' && g.question) {
    const q = g.question;
    const good = g.myAnswer !== null && g.myAnswer === g.correct;
    const none = g.myAnswer === null;
    const html = gameHead(g, `Pregunta ${g.round} de ${g.totalRounds}`) + `
      <div class="phone-card pop">
        <p class="eyebrow">${esc(q.cat)} · resultado</p>
        <h1 class="phone-q phone-q--sm">${esc(q.q)}</h1>
        <div class="reveal-answers">
          ${q.options.map((o, i) => `<div class="reveal-answer ${i === g.correct ? 'is-right' : ''} ${i === g.myAnswer && i !== g.correct ? 'is-wrong' : ''}"><span class="reveal-answer__letter">${i === g.correct ? '✓' : LETTERS[i]}</span><span>${esc(o)}</span></div>`).join('')}
        </div>
        <div class="feedback ${none ? 'is-neutral' : good ? 'is-good' : 'is-bad'}">
          <p class="feedback__title">${none ? 'Sin respuesta 😴' : good ? '¡Correcto! 🎉' : 'Casi… 🙃'}</p>
          <p class="feedback__text">${none ? 'Se acabó el tiempo.' : good ? `Has ganado <b>+${g.myGain ?? 0}</b> puntos.` : 'La respuesta correcta está marcada en verde.'}</p>
          ${g.why ? `<p class="feedback__why">💡 ${esc(g.why)}</p>` : ''}
        </div>
      </div>`;
    return { html };
  }

  return { html: gameHead(g, '') + waitCard('🧠', 'El Saber es Poder', 'Mira la pantalla grande.') };
}

/* ---------------------------------------------------------------- ¿QUIÉN ES MÁS...? */

function buildQuien(s) {
  const g = s.game;
  if (g.phase === 'intro') {
    return { html: gameHead(g, `${g.totalRounds} rondas`) + waitCard('👉', '¿Quién es más...?', 'En nada sale la frase en la pantalla. Vota en secreto y sin miedo.') };
  }

  if (g.phase === 'vote') {
    const html = gameHead(g, `Ronda ${g.round} de ${g.totalRounds}`) + `
      <div class="phone-card pop">
        <p class="eyebrow">Votación secreta</p>
        <h1 class="phone-q phone-q--sm">${esc(g.prompt || '')}</h1>
        <div class="people-grid" id="vote-grid">${voteGrid(s, g)}</div>
        <button class="btn btn--ghost btn--block" type="button" id="joker-btn">${jokerLabel(g)}</button>
        <p class="phone-hint">Nadie puede votarse a sí mismo. Tu voto es secreto y puedes cambiarlo hasta que acabe el tiempo.</p>
      </div>`;
    return {
      html,
      after: () => $('#joker-btn')?.addEventListener('click', () => socket.emit('game:action', { type: 'joker' })),
      live: (gg) => {
        const grid = $('#vote-grid');
        if (grid) grid.innerHTML = voteGrid(s, gg);
        const joker = $('#joker-btn');
        if (joker) joker.textContent = jokerLabel(gg);
      }
    };
  }

  if (g.phase === 'reveal') {
    const topNames = (g.topIds || []).map((id) => s.players.find((p) => p.id === id)?.name).filter(Boolean);
    const html = gameHead(g, `Ronda ${g.round} de ${g.totalRounds}`) + `
      <div class="phone-card pop">
        <p class="eyebrow">El grupo ha hablado</p>
        <h1 class="phone-q phone-q--sm">${esc(g.prompt || '')}</h1>
        <div class="verdict ${g.iWasTop ? 'is-me' : ''}">
          ${g.iWasTop ? '<span class="verdict__badge">🫵 Te han señalado</span>' : ''}
          <p class="verdict__title">${esc(topNames.join(' y ') || 'Nadie')}</p>
          <p class="verdict__sub">${topNames.length === 1 ? 'se lleva la fama de esta ronda' : 'se llevan la fama de esta ronda'}</p>
        </div>
        ${g.tally ? miniTally(g.tally, s.players) : ''}
        ${g.myGain > 0 ? `<p class="gain-note">+${g.myGain} pts para ti</p>` : ''}
      </div>`;
    return { html };
  }

  return { html: gameHead(g, '') + waitCard('👉', '¿Quién es más...?', 'Mira la pantalla grande.') };
}

function jokerLabel(g) {
  return g.jokerOn ? '🃏 Comodín puesto: aciertas y dobla' : `🃏 Usar comodín (quedan ${g.jokersLeft})`;
}

function voteGrid(s, g) {
  const others = s.players.filter((p) => p.id !== s.you.id);
  return others.map((p) => `
    <button class="person-btn ${g.myVote === p.id ? 'is-picked' : ''}" type="button" data-vote="${esc(p.id)}">
      ${avatarHtml(p, 'avatar--lg')}
      <span>${esc(p.name)}</span>
      ${g.myVote === p.id ? '<b class="person-btn__check">✓</b>' : ''}
    </button>`).join('');
}

/* ---------------------------------------------------------------- ¿HAS SIDO TÚ? */

function buildSido(s) {
  const g = s.game;
  if (g.phase === 'intro') {
    return {
      html: gameHead(g, 'Confesiones anónimas') + `
        <div class="phone-card pop">
          <span class="big-emoji">🕵️</span>
          <p class="eyebrow">El tema de esta ronda</p>
          <h1 class="phone-q phone-q--sm">${esc(g.prompt || '')}</h1>
          <p class="phone-hint">Prepara tu confesión. Se leerá sin tu nombre y jamás se revelará que fuiste tú.</p>
        </div>`
    };
  }

  if (g.phase === 'write') {
    const html = gameHead(g, 'Fase de escribir') + `
      <div class="phone-card pop">
        <p class="eyebrow">Confesión anónima</p>
        <h1 class="phone-q phone-q--sm">${esc(g.prompt || '')}</h1>
        <form id="sido-form" autocomplete="off">
          <textarea class="input sido-textarea" id="sido-text" maxlength="240" placeholder="Escribe aquí. Nadie sabrá que eres tú.">${esc(g.myText || '')}</textarea>
          <div class="char-row">
            <span id="sido-count">${(g.myText || '').length}/240</span>
            <span id="sido-state" class="${g.mySubmitted ? 'is-ok' : ''}">${g.mySubmitted ? '✅ Enviada' : 'Sin enviar'}</span>
          </div>
          <button class="btn btn--lime btn--block" type="submit" id="sido-submit">${g.mySubmitted ? 'Reenviar confesión' : 'Enviar en anónimo 🤫'}</button>
        </form>
        <p class="phone-hint">El anfitrión no ve tu texto hasta que se lee en voz alta. Cuidado: el grupo cotillea.</p>
      </div>`;
    return {
      html,
      live: (gg) => {
        const stateEl = $('#sido-state');
        if (stateEl) {
          stateEl.textContent = gg.mySubmitted ? '✅ Enviada' : 'Sin enviar';
          stateEl.classList.toggle('is-ok', gg.mySubmitted);
        }
        const btn = $('#sido-submit');
        if (btn) {
          btn.disabled = false;
          btn.textContent = gg.mySubmitted ? 'Reenviar confesión' : 'Enviar en anónimo 🤫';
        }
        const count = $('#sido-count');
        const text = $('#sido-text');
        if (count && text) count.textContent = `${text.value.length}/240`;
      }
    };
  }

  if (g.phase === 'guess') {
    const html = gameHead(g, `Confesión ${g.index + 1} de ${g.total}`) + `
      <div class="phone-card pop">
        <p class="eyebrow">Anónimo · ¿quién fue?</p>
        <blockquote class="confession-phone">«${esc(g.entryText || '')}»</blockquote>
        <div class="people-grid" id="accuse-grid">${accuseGrid(s, g)}</div>
        <p class="phone-hint">Vota a quien creas que la escribió. Tu voto es secreto y puedes cambiarlo hasta que acabe el tiempo.</p>
      </div>`;
    return {
      html,
      live: (gg) => {
        const grid = $('#accuse-grid');
        if (grid) grid.innerHTML = accuseGrid(s, gg);
      }
    };
  }

  if (g.phase === 'reveal' && g.reveal) {
    const r = g.reveal;
    const html = gameHead(g, `Confesión ${g.index + 1} de ${g.total}`) + `
      <div class="phone-card pop">
        <blockquote class="confession-phone confession-phone--small">«${esc(g.entryText || '')}»</blockquote>
        <div class="feedback is-neutral">
          <p class="feedback__title">${r.suspects.length ? `Sospechan de ${esc(r.suspects.join(' y '))}` : 'Nadie se ha mojado'}</p>
          <p class="feedback__text">${g.myGain ? `+${g.myGain} por votar. ` : ''}El autor no se revela nunca 🤫</p>
        </div>
        ${r.tally ? miniTally(r.tally, s.players) : ''}
      </div>`;
    return { html };
  }

  return { html: gameHead(g, '') + waitCard('🕵️', '¿Has sido tú?', 'Mira la pantalla grande.') };
}

function accuseGrid(s, g) {
  return s.players.filter((p) => p.id !== s.you.id).map((p) => `
    <button class="person-btn ${g.myVote === p.id ? 'is-picked' : ''}" type="button" data-accuse="${esc(p.id)}">
      ${avatarHtml(p, 'avatar--lg')}
      <span>${esc(p.name)}</span>
      ${g.myVote === p.id ? '<b class="person-btn__check">✓</b>' : ''}
    </button>`).join('');
}

/* ---------------------------------------------------------------- PREGUNTAS PARA CONOCERSE */

function buildConocer(s) {
  const g = s.game;
  if (g.phase === 'intro') {
    return { html: gameHead(g, 'Charla en voz alta') + waitCard('💬', 'Preguntas para conocerse', 'Se juega hablando, no escribiendo. La pantalla marca de quién es el turno.') };
  }

  if (g.phase === 'turn') {
    const level = LEVEL[g.promptLevel] || 'Pregunta';
    if (g.isMyTurn) {
      const html = gameHead(g, `Turno ${g.turn} de ${g.totalTurns}`) + `
        <div class="phone-card turn-me pop">
          <span class="tag tag--violet">${esc(level)} · te toca</span>
          <h1 class="phone-q">${esc(g.prompt || '')}</h1>
          <p class="phone-hint">Responde en voz alta. Tómate tu tiempo; aquí nadie corre.</p>
          <button class="btn btn--lime btn--block btn--lg" type="button" data-next-turn>Ya he respondido →</button>
        </div>`;
      return { html };
    }
    const html = gameHead(g, `Turno ${g.turn} de ${g.totalTurns}`) + `
      <div class="phone-card pop">
        <div class="author-badge">
          ${avatarHtml(g.currentPlayer, 'avatar--lg')}
          <div>
            <p class="eyebrow">Le toca a</p>
            <div class="author-badge__name">${esc(g.currentPlayer?.name || '—')}</div>
          </div>
        </div>
        <p class="eyebrow">${esc(level)}</p>
        <h1 class="phone-q phone-q--sm">${esc(g.prompt || '')}</h1>
        <p class="phone-hint">Escucha 👂. Cuando termine, el anfitrión pasa a la siguiente.</p>
      </div>`;
    return { html };
  }

  return { html: gameHead(g, '') + waitCard('💬', 'Preguntas para conocerse', 'Mira la pantalla grande.') };
}

/* ---------------------------------------------------------------- DIBUJA LA FOTO */

function buildMovil(s) {
  const g = s.game;
  const head = gameHead(g, g.round ? `Juego ${g.round} de ${g.totalRounds}` : 'Preparados');
  const out = g.versus?.players && !g.versus.players.includes(s.you.id);
  if (g.phase !== 'play' || out) stopGame();
  if (out && g.phase !== 'done') {
    stopSensors();
    return { html: head + waitCard('🍿', g.versus.label, 'Te toca mirar y meter presión.') };
  }
  const mine = g.phase === 'result' && g.results?.find((r) => r.id === s.you.id);
  if (mine) {
    stopSensors();
    const medal = ['🥇', '🥈', '🥉'][mine.rank - 1] ?? '🐢';
    const moved = g.versus?.outcome?.deltas?.[s.you.id];
    return { html: head + waitCard(medal, `${mine.rank}º puesto`, `${mine.value} puntos${moved ? ` · ${moved > 0 ? 'avanzas' : 'retrocedes'} ${Math.abs(moved)} casillas` : ''}`) };
  }
  if (g.phase === 'ready') {
    return {
      html: head + howtoHtml(g.kind) + `${g.kind === 'escondite' ? '' : `<p class="phone-hint">Elige tu personaje</p><div class="char-pick">${CHARS.map((c) => `<button type="button" data-char="${c.id}" class="${c.id === myChar() ? 'is-mine' : ''}"><canvas width="96" height="112"></canvas><span>${c.name}</span></button>`).join('')}</div>`}
        <button class="btn btn--lime btn--lg btn--block" type="button" id="ready-btn" ${g.ready ? 'disabled' : ''}>${g.ready ? '✅ Esperando a los demás' : '✅ ¡Listo!'}</button>`,
      after: () => {
        const paint = () => document.querySelectorAll('.char-pick button').forEach((b) => {
          const c = b.querySelector('canvas').getContext('2d');
          c.clearRect(0, 0, 96, 112);
          drawChar(c, b.dataset.char, 48, 108, 84, 1, { avatar: s.you.avatar });
          b.classList.toggle('is-mine', b.dataset.char === myChar());
        });
        paint();
        setTimeout(paint, 400); // cuando ya ha cargado tu foto
        socket.emit('game:action', { type: 'char', char: myChar() });
        $('.char-pick')?.addEventListener('click', (e) => {
          const b = e.target.closest('[data-char]');
          if (!b) return;
          saveChar(b.dataset.char);
          paint();
          socket.emit('game:action', { type: 'char', char: b.dataset.char });
        });
        $('#ready-btn').addEventListener('click', async () => {
          if (g.kind === 'agitar') await enableMotion();
          socket.emit('game:action', { type: 'listo' });
          $('#ready-btn').textContent = '✅ Esperando a los demás';
          $('#ready-btn').disabled = true;
        });
      }
    };
  }
  if (g.phase === 'play' && g.kind === 'escondite') {
    stopSensors();
    const view = (gg) => {
      const h = gg.hide;
      const hidden = h.hero === s.you.id;
      if (h.stage === 'show') {
        const found = h.shots.some((x) => x.spot === h.at);
        return `<h1 class="phone-q phone-q--sm">${found ? '💥 ¡Cocotazo!' : '😎 ¡Se ha librado!'}</h1><p class="phone-hint">${esc(h.heroName)} estaba en la palmera ${h.at + 1}.</p>`;
      }
      return `<h1 class="phone-q phone-q--sm">${hidden ? '🙈 ¿Dónde te escondes?' : `🥥 ¿Dónde está ${esc(h.heroName)}?`}</h1>
        <p class="phone-hint">Ronda ${h.turn} de ${h.turns}. ${h.mine === null || h.mine === undefined ? 'Toca una palmera.' : 'Elegido. Puedes cambiarlo hasta que se destape.'}</p>
        <div class="hide-pick">${Array.from({ length: h.spots }, (_, i) => `<button type="button" data-spot="${i}" class="${h.mine === i ? 'is-mine' : ''}">🌴 ${i + 1}</button>`).join('')}</div>`;
    };
    return {
      html: head + `<div class="phone-card pop" id="hide-box">${view(g)}</div>`,
      after: () => $('#hide-box').addEventListener('click', (e) => {
        const b = e.target.closest('[data-spot]');
        if (b) socket.emit('game:action', { type: 'pick', spot: Number(b.dataset.spot) });
      }),
      live: (gg) => { const box = $('#hide-box'); if (box && gg.hide) box.innerHTML = view(gg); }
    };
  }
  if (g.phase === 'play') {
    return {
      html: head + (g.versus ? `<p class="phone-hint">${esc(g.versus.label)}</p>` : '') + '<div class="phone-card pop" id="mv-box"></div>',
      after: () => mountGame($('#mv-box'), g, s.you, socket),
      live: (gg) => updateStandings(gg.live)
    };
  }
  stopSensors();
  return { html: head + waitCard('📳', 'Juegos de móvil', g.phase === 'intro' || g.phase === 'ready' ? 'Agarra bien el móvil...' : 'Mira la pantalla grande.') };
}

function buildFrase(s) {
  const g = s.game;
  const head = gameHead(g, g.round ? `Frase ${g.round} de ${g.totalRounds}` : 'Preparados');
  if (g.phase === 'write') {
    return {
      html: head + `<div class="phone-card pop"><h1 class="phone-q phone-q--sm">${esc(g.prompt)}</h1>
        <input class="input" id="frase-text" maxlength="90" autocomplete="off" placeholder="Termínala...">
        <button class="btn btn--pink btn--block" type="button" id="frase-send">Enviar</button>
        <p class="phone-hint" id="frase-state">${g.mine ? '✅ Enviada. Puedes cambiarla.' : 'Cuanto más bestia el ingenio, mejor.'}</p></div>`,
      after: () => {
        $('#frase-send').addEventListener('click', () => {
          const text = $('#frase-text').value.trim();
          if (!text) return toast('Escribe algo.', 'error');
          socket.emit('game:action', { type: 'text', text });
          $('#frase-state').textContent = '✅ Enviada. Puedes cambiarla.';
        });
      }
    };
  }
  if (g.phase === 'vote') {
    const list = (gg) => gg.entries.filter((e) => e.id !== gg.myEntry).map((e) =>
      `<button class="btn ${gg.myVote === e.id ? 'btn--lime' : 'btn--ghost'} btn--block" type="button" data-frase="${esc(e.id)}">${esc(e.text)}</button>`).join('');
    return {
      html: head + `<div class="phone-card pop"><h1 class="phone-q phone-q--sm">${esc(g.prompt)}</h1><div id="frase-list">${list(g)}</div></div>`,
      after: () => {
        $('#frase-list').addEventListener('click', (ev) => {
          const b = ev.target.closest('[data-frase]');
          if (b) socket.emit('game:action', { type: 'vote', targetId: b.dataset.frase });
        });
      },
      live: (gg) => { const box = $('#frase-list'); if (box) box.innerHTML = list(gg); }
    };
  }
  return { html: head + waitCard('✍️', 'Termina la frase', 'Mira la pantalla grande.') };
}

function buildMimica(s) {
  const g = s.game;
  const head = gameHead(g, g.round ? `Turno ${g.round} de ${g.totalRounds}` : 'Preparados');
  const send = (type) => socket.emit('game:action', { type });
  if (g.phase === 'ready' || g.phase === 'act') {
    const btn = (type, cls, label) => `<button class="btn ${cls} btn--lg btn--block" type="button" data-mim="${type}">${label}</button>`;
    let body;
    if (g.isActor) {
      const c = g.card;
      const extra = c.kind === 'tabu' ? `<p class="phone-hint">🚫 Prohibido: <b>${esc(c.banned)}</b></p>`
        : c.kind === 'cine' ? `<p class="phone-hint">Cuéntalo así, sin decir el título:<br><b>${esc(c.clue)}</b></p>`
          : '';
      body = `${mimBanner(c.kind, 'actor')}<p class="eyebrow">Solo para tus ojos</p><h1 class="phone-q phone-q--sm">${esc(c.text)}</h1>${extra}
        ${g.phase === 'ready' ? btn('go', 'btn--pink', '▶ Empezar') : btn('ok', 'btn--lime', '✅ ¡Conseguido!') + btn('fail', 'btn--ghost', '❌ Fallo')}`;
    } else {
      body = `${mimBanner(g.kind, 'rest')}<h1 class="phone-q phone-q--sm">Actúa ${esc(g.actor?.name || '')}</h1>
        ${g.phase === 'act' && g.kind === 'tabu' ? btn('fail', 'btn--pink', '🚨 ¡BUZZER! Ha dicho una prohibida') : ''}`;
    }
    return {
      html: head + `<div class="phone-card pop">${body}</div>`,
      after: () => screenEl.querySelectorAll('[data-mim]').forEach((b) => b.addEventListener('click', () => send(b.dataset.mim)))
    };
  }
  if (g.phase === 'result') {
    return { html: head + waitCard(g.ok ? '✅' : '❌', g.ok ? '¡Conseguido!' : '¡Fallo!', `Era: ${g.answer}`) };
  }
  return { html: head + waitCard('🤐', 'Mímica, tabú y cine', 'Mira la pantalla grande.') };
}

function buildFoto(s) {
  const g = s.game;

  if (g.phase === 'intro') {
    return {
      html: gameHead(g, 'Selfie + dibujo') + `
        <div class="phone-card pop">
          <span class="big-emoji">🤳</span>
          <p class="eyebrow">Tu reto secreto</p>
          <h1 class="phone-q phone-q--sm">${esc(g.myReto || 'Haz tu mejor cara.')}</h1>
          <p class="phone-hint">Prepara tu cara. La cámara se abre en unos segundos. No enseñes el móvil: el reto es tuyo.</p>
        </div>`
    };
  }

  if (g.phase === 'selfie') {
    const html = gameHead(g, `${g.submittedCount} / ${g.connectedCount} fotos`) + `
      <div class="phone-card phone-card--compact pop">
        <p class="eyebrow">Tu reto secreto</p>
        <h1 class="phone-q phone-q--sm">${esc(g.myReto || 'Haz tu mejor cara.')}</h1>
        <p class="phone-hint" id="photo-status">${g.myPhoto ? '✅ Ya has enviado una foto. Puedes repetirla.' : 'Hazte una foto. Filtros, emojis y lo que haga falta.'}</p>
      </div>
      <div id="photo-lab-mount"></div>`;
    return {
      html,
      after: () => {
        lab = new PhotoLab($('#photo-lab-mount'), {
          size: 800,
          mode: 'camera',
          reto: g.myReto,
          saveLabel: 'Enviar mi selfie',
          onSave: (data) => {
            socket.emit('game:action', { type: 'photo', data });
            lab?.setSaved('Selfie enviada ✅. Esperando al resto…');
          }
        });
      },
      live: (gg) => {
        const head = $('#head-progress');
        if (head) head.textContent = `${gg.submittedCount} / ${gg.connectedCount} fotos`;
        const status = $('#photo-status');
        if (status && gg.myPhoto) status.textContent = '✅ Foto enviada. Si quieres, repítela antes de que se repartan.';
      }
    };
  }

  if (g.phase === 'draw') {
    if (!g.assigned) {
      return {
        html: gameHead(g, 'Fase de dibujo') + waitCard('🙈', 'No llegó tu foto', 'No pasa nada: no te toca dibujar esta ronda, pero luego podrás votar la mejor obra.')
      };
    }
    const html = gameHead(g, 'Dibujo en directo') + `
      <div class="phone-card phone-card--compact pop">
        <p class="eyebrow">Dibuja encima de la foto de</p>
        <h1 class="phone-q phone-q--sm">${esc(g.targetOwner?.name || 'otra persona')}</h1>
        <p class="phone-hint">No hay reglas. Bigote, tercer ojo, lo que sea. Luego el grupo vota.</p>
      </div>
      <div id="draw-pad-mount"></div>`;
    return {
      html,
      after: () => {
        if (!g.targetPhoto) return;
        pad = new DrawPad($('#draw-pad-mount'), {
          imageUrl: g.targetPhoto,
          onSave: (data) => socket.emit('game:action', { type: 'drawing', data })
        });
      }
    };
  }

  if (g.phase === 'vote') {
    const html = gameHead(g, 'Votación de dibujos') + `
      <div class="phone-card pop">
        <p class="eyebrow">El jurado eres tú</p>
        <h1 class="phone-q phone-q--sm">¿Cuál es la obra maestra?</h1>
        <div class="art-grid" id="art-grid">${artGrid(s, g)}</div>
        <p class="phone-hint">No puedes votar tu propio dibujo. Sí puedes cambiar el voto.</p>
      </div>`;
    return {
      html,
      live: (gg) => {
        const grid = $('#art-grid');
        if (grid) grid.innerHTML = artGrid(s, gg);
      }
    };
  }

  if (g.phase === 'reveal') {
    const results = g.results || [];
    const winner = results[0];
    const mine = results.find((r) => r.id === s.you.id);
    const html = gameHead(g, 'Veredicto') + `
      <div class="phone-card pop">
        <p class="eyebrow">🎨 Veredicto del jurado</p>
        <h1 class="phone-q phone-q--sm">${g.winners?.length > 1 ? '¡Empate en lo más alto!' : 'La obra maestra es…'}</h1>
        ${winner ? `
          <figure class="win-frame">
            <img src="${esc(winner.url)}" alt="Dibujo de ${esc(winner.name)}">
            <figcaption>${avatarHtml(winner, 'avatar--sm')}<span>${esc(winner.name)}</span><b>${winner.votes} ${plural(winner.votes, 'voto', 'votos')}</b></figcaption>
          </figure>` : '<p class="wait-sub">Nadie votó. El arte es incomprendido.</p>'}
        <div class="feedback ${g.myGain > 0 ? 'is-good' : 'is-neutral'}">
          <p class="feedback__title">${g.myGain > 0 ? `+${g.myGain} puntos` : 'Sin puntos esta vez'}</p>
          <p class="feedback__text">${mine ? `Tu dibujo ha recibido ${mine.votes} ${plural(mine.votes, 'voto', 'votos')}.` : 'Esta ronda dibujabas la foto de otra persona… o no dibujabas.'}</p>
        </div>
      </div>`;
    return { html };
  }

  return { html: gameHead(g, '') + waitCard('🎨', 'Dibuja la foto', 'Mira la pantalla grande.') };
}

function artGrid(s, g) {
  return (g.drawings || []).map((d) => {
    const own = d.id === s.you.id;
    return `<button class="art-vote ${g.myVote === d.id ? 'is-picked' : ''} ${own ? 'is-own' : ''}" type="button" data-artvote="${esc(d.id)}" ${own ? 'disabled' : ''}>
      <img src="${esc(d.url)}" alt="Dibujo ${d.n}" loading="lazy">
      <span>Nº ${d.n}${own ? ' · tuyo' : ''}</span>
      ${g.myVote === d.id ? '<b class="art-vote__check">✓</b>' : ''}
    </button>`;
  }).join('');
}

/* ---------------------------------------------------------------- YO NUNCA */

function buildNunca(s) {
  const g = s.game;
  if (g.phase === 'intro') {
    return { html: gameHead(g, `${g.totalRounds} frases`) + waitCard('🙈', 'Yo nunca', 'En nada sale una frase en la pantalla. Elige en secreto: ¿Yo sí o Yo nunca?') };
  }

  if (g.phase === 'vote') {
    const html = gameHead(g, `Frase ${g.round} de ${g.totalRounds}`) + `
      <div class="phone-card pop">
        <p class="eyebrow">¿Y tú?</p>
        <h1 class="phone-q phone-q--sm">${esc(g.prompt || '')}</h1>
        <div class="pick-pair" id="nunca-btns">
          <button class="pick-btn pick-btn--si ${g.myVote === 'si' ? 'is-picked' : ''}" type="button" data-nunca="si">
            <span class="pick-btn__emoji">🙋</span><b>Yo sí</b><small>${g.myVote === 'si' ? 'Marcado ✓' : 'Lo he hecho'}</small>
          </button>
          <button class="pick-btn pick-btn--nunca ${g.myVote === 'nunca' ? 'is-picked' : ''}" type="button" data-nunca="nunca">
            <span class="pick-btn__emoji">🙅</span><b>Yo nunca</b><small>${g.myVote === 'nunca' ? 'Marcado ✓' : 'Nunca en la vida'}</small>
          </button>
        </div>
        <p class="phone-hint">Secreto hasta que se revele. Puedes cambiar tu elección.</p>
      </div>`;
    return {
      html,
      live: (gg) => {
        $$('[data-nunca]').forEach((btn) => {
          const picked = btn.dataset.nunca === gg.myVote;
          btn.classList.toggle('is-picked', picked);
          const small = btn.querySelector('small');
          if (small) small.textContent = picked ? 'Marcado ✓' : btn.dataset.nunca === 'si' ? 'Lo he hecho' : 'Nunca en la vida';
        });
      }
    };
  }

  if (g.phase === 'reveal' && g.result) {
    const r = g.result;
    const myChoice = g.myVote;
    let cls = 'is-neutral';
    let title = 'Sin puntos esta vez';
    let text = 'Esta vez no coincidiste con la mayoría.';
    if (g.myGain > 0) {
      cls = 'is-good';
      title = `+${g.myGain} puntos`;
      text = r.majority === 'tie'
        ? '¡Empate perfecto! Todos sumáis.'
        : myChoice === r.majority
          ? 'Coincidiste con la mayoría.'
          : 'Minoría valiente: premio extra por sincero/a.';
    }
    const html = gameHead(g, `Frase ${g.round} de ${g.totalRounds}`) + `
      <div class="phone-card pop">
        <p class="eyebrow">Se acabó el secreto</p>
        <h1 class="phone-q phone-q--sm">${esc(g.prompt || '')}</h1>
        <div class="nunca-mini">
          <div class="nunca-mini__col is-si ${myChoice === 'si' ? 'is-mine' : ''}">
            <span class="eyebrow">🙋 Yo sí · ${r.siCount}</span>
            <div class="nunca-mini__faces">${r.si.length ? r.si.map((p) => avatarHtml(p, 'avatar--xs')).join('') : '—'}</div>
          </div>
          <div class="nunca-mini__col is-nunca ${myChoice === 'nunca' ? 'is-mine' : ''}">
            <span class="eyebrow">🙅 Yo nunca · ${r.nuncaCount}</span>
            <div class="nunca-mini__faces">${r.nunca.length ? r.nunca.map((p) => avatarHtml(p, 'avatar--xs')).join('') : '—'}</div>
          </div>
        </div>
        <div class="feedback ${cls}">
          <p class="feedback__title">${title}</p>
          <p class="feedback__text">${text}</p>
        </div>
      </div>`;
    return { html };
  }

  return { html: gameHead(g, '') + waitCard('🙈', 'Yo nunca', 'Mira la pantalla grande.') };
}

/* ---------------------------------------------------------------- PAREJA PERFECTA */

function buildParejas(s) {
  const g = s.game;
  if (g.phase === 'intro') {
    return { html: gameHead(g, `${g.totalRounds} preguntas`) + waitCard('💘', 'Pareja perfecta', 'La pantalla sortea las parejas. En nada, a demostrar cuánto os conocéis.') };
  }

  if (g.phase === 'answer') {
    const subject = g.mySubject;
    const html = gameHead(g, `Pregunta ${g.round} de ${g.totalRounds}`) + `
      <div class="phone-card pop">
        <p class="eyebrow">${g.isSubject ? 'Te toca elegir a ti' : `Adivina qué elegiría ${esc(subject?.name || 'tu pareja')}`}</p>
        <h1 class="phone-q phone-q--sm">${esc(g.text || '')}</h1>
        ${g.isSubject ? `
          <p class="phone-hint">Responde con lo que TÚ elegirías de verdad. Tu pareja intentará adivinarlo.</p>` : `
          <div class="author-badge author-badge--partner">
            ${subject ? avatarHtml(subject, 'avatar--lg') : ''}
            <div>
              <p class="eyebrow">Tu pareja en esta ronda</p>
              <div class="author-badge__name">${esc(subject?.name || '—')}</div>
            </div>
          </div>
          <p class="phone-hint">Elige lo que crees que respondería ${esc(subject?.name || 'tu pareja')}. ¡Sin mirar su móvil!</p>`}
        <div class="pick-pair" id="pareja-btns">
          <button class="pick-btn pick-btn--a ${g.myAnswer === 'a' ? 'is-picked' : ''}" type="button" data-pareja-answer="a">
            <span class="option__letter">A</span><b>${esc(g.a || '')}</b>
          </button>
          <button class="pick-btn pick-btn--b ${g.myAnswer === 'b' ? 'is-picked' : ''}" type="button" data-pareja-answer="b">
            <span class="option__letter">B</span><b>${esc(g.b || '')}</b>
          </button>
        </div>
        <p class="phone-hint" id="pareja-hint">${g.myAnswer ? '✅ Respuesta enviada. Podéis cambiarla hasta que respondan todos.' : 'Cuando respondáis todos se revelará si coincidís.'}</p>
      </div>`;
    return {
      html,
      live: (gg) => {
        $$('[data-pareja-answer]').forEach((btn) => {
          btn.classList.toggle('is-picked', btn.dataset.parejaAnswer === gg.myAnswer);
        });
        const hint = $('#pareja-hint');
        if (hint) hint.textContent = gg.myAnswer
          ? '✅ Respuesta enviada. Podéis cambiarla hasta que respondan todos.'
          : 'Cuando respondáis todos se revelará si coincidís.';
      }
    };
  }

  if (g.phase === 'reveal' && g.result) {
    const r = g.result;
    const optText = (val) => esc(val === 'a' ? r.a : r.b);
    const mine = (r.results || []).find((res) => res.group.some((m) => m.id === s.you.id));
    let cls = 'is-neutral';
    let title = 'Sin puntos esta vez';
    let text = 'Esta ronda no sumaste.';
    if (mine) {
      if (mine.subjectId === s.you.id) {
        if (g.myGain > 0) {
          cls = 'is-good';
          title = `¡Te han leído la mente! +${g.myGain}`;
          text = `Tu pareja acertó que elegirías «${optText(mine.subjectAnswer)}».`;
        } else {
          title = 'No te adivinaron 🙃';
          text = mine.subjectAnswer ? `Tú elegiste «${optText(mine.subjectAnswer)}» y tu pareja no coincidió.` : 'No llegaste a responder.';
        }
      } else {
        const gu = mine.guessers.find((x) => x.id === s.you.id);
        if (gu?.match) {
          cls = 'is-good';
          title = `¡Coincidencia! 💘 +${gu.gain}`;
          text = `Los dos elegisteis «${optText(mine.subjectAnswer)}».`;
        } else if (gu) {
          title = 'Casi… 🙃';
          text = `${mine.subjectName} eligió «${mine.subjectAnswer ? optText(mine.subjectAnswer) : '—'}» y tú dijiste «${gu.answer ? optText(gu.answer) : '—'}».`;
        }
      }
    }
    const html = gameHead(g, `Pregunta ${g.round} de ${g.totalRounds}`) + `
      <div class="phone-card pop">
        <p class="eyebrow">¿Coinciden?</p>
        <h1 class="phone-q phone-q--sm">${esc(r.text)}</h1>
        <div class="feedback ${cls}">
          <p class="feedback__title">${title}</p>
          <p class="feedback__text">${text}</p>
        </div>
        <div class="done-extra">
          ${(r.results || []).map((res) => `
            <div class="done-extra__row">
              ${avatarHtml({ name: res.subjectName, avatar: res.subjectAvatar }, 'avatar--sm')}
              <span class="grow">${esc(res.subjectName)} <small>eligió «${res.subjectAnswer ? optText(res.subjectAnswer) : '—'}»</small></span>
              <b>${res.guessers.length ? res.guessers.map((gu) => `${gu.match ? '💘' : '💔'} ${esc(gu.name)}`).join(' · ') : '—'}</b>
            </div>`).join('')}
        </div>
      </div>`;
    return { html };
  }

  return { html: gameHead(g, '') + waitCard('💘', 'Pareja perfecta', 'Mira la pantalla grande.') };
}

/* ---------------------------------------------------------------- RETOS EN PAREJA */

function buildRetos(s) {
  const g = s.game;
  if (g.phase === 'intro') {
    return { html: gameHead(g, `${g.totalRounds} retos`) + waitCard('🎭', 'Retos en pareja', 'La pantalla sortea las parejas y reparte los retos. ¡Id pensando vuestro número!') };
  }

  if (g.phase === 'perform') {
    const names = (g.group || []).map((p) => p.name).join(' y ');
    if (g.isPerformer) {
      return {
        html: gameHead(g, `Reto ${g.round} de ${g.totalRounds}`) + `
          <div class="phone-card pop turn-me">
            <span class="tag tag--pink">🎭 Os toca actuar</span>
            <h1 class="phone-q phone-q--sm">${esc(g.challenge || '')}</h1>
            <p class="phone-hint">El grupo os mira. Cuando terminéis, el anfitrión abrirá la votación. ¡Épico o nada!</p>
          </div>`
      };
    }
    return {
      html: gameHead(g, `Reto ${g.round} de ${g.totalRounds}`) + `
        <div class="phone-card pop">
          <p class="eyebrow">Está actuando</p>
          <h1 class="phone-q phone-q--sm">${esc(names || 'otra pareja')}</h1>
          <p class="wait-sub">«${esc(g.challenge || '')}»</p>
          <p class="phone-hint">Disfruta del show 🍿. En cuanto terminen, te tocará votar 🔥 Épico o 😐 Meh.</p>
        </div>`
    };
  }

  if (g.phase === 'vote') {
    if (g.isPerformer) {
      return { html: gameHead(g, `Reto ${g.round} de ${g.totalRounds}`) + waitCard('🎭', '¡Os toca actuar!', 'El jurado está votando 🔥 Épico o 😐 Meh. Vosotros no votáis vuestro propio reto.') };
    }
    const html = gameHead(g, `Reto ${g.round} de ${g.totalRounds}`) + `
      <div class="phone-card pop">
        <p class="eyebrow">El jurado vota</p>
        <h1 class="phone-q phone-q--sm">${esc((g.group || []).map((p) => p.name).join(' y ') || 'La pareja')}</h1>
        <p class="wait-sub">«${esc(g.challenge || '')}»</p>
        <div class="pick-pair" id="reto-btns">
          <button class="pick-btn pick-btn--si ${g.myVote === 'epic' ? 'is-picked' : ''}" type="button" data-reto-vote="epic">
            <span class="pick-btn__emoji">🔥</span><b>Épico</b><small>${g.myVote === 'epic' ? 'Marcado ✓' : 'Se sale'}</small>
          </button>
          <button class="pick-btn pick-btn--nunca ${g.myVote === 'meh' ? 'is-picked' : ''}" type="button" data-reto-vote="meh">
            <span class="pick-btn__emoji">😐</span><b>Meh</b><small>${g.myVote === 'meh' ? 'Marcado ✓' : 'Puede mejorar'}</small>
          </button>
        </div>
        <p class="phone-hint">Épico = +200 para la pareja. Meh = +80 por el esfuerzo. Puedes cambiar el voto.</p>
      </div>`;
    return {
      html,
      live: (gg) => {
        $$('[data-reto-vote]').forEach((btn) => {
          const picked = btn.dataset.retoVote === gg.myVote;
          btn.classList.toggle('is-picked', picked);
          const small = btn.querySelector('small');
          if (small) small.textContent = picked ? 'Marcado ✓' : btn.dataset.retoVote === 'epic' ? 'Se sale' : 'Puede mejorar';
        });
      }
    };
  }

  if (g.phase === 'reveal' && g.result) {
    const r = g.result;
    let cls = 'is-neutral';
    let title = r.epic ? '🔥 ¡Épico!' : '😐 Meh…';
    let text = r.forced ? 'No quedaba jurado: se da por épico.' : `${r.epicVotes} ${plural(r.epicVotes, 'voto épico', 'votos épicos')} · ${r.mehVotes} meh.`;
    if (g.isPerformer) {
      cls = 'is-good';
      title = `+${g.myGain} puntos`;
      text = r.epic ? `¡El jurado dijo 🔥 Épico! Sumáis +${r.points} cada uno.` : `El jurado dijo 😐 Meh. Pero +${r.points} por el esfuerzo.`;
    }
    const html = gameHead(g, `Reto ${g.round} de ${g.totalRounds}`) + `
      <div class="phone-card pop">
        <p class="eyebrow">Veredicto del jurado</p>
        <h1 class="phone-q phone-q--sm">${esc((g.group || []).map((p) => p.name).join(' y ') || 'La pareja')}</h1>
        <p class="wait-sub">«${esc(g.challenge || '')}»</p>
        <div class="feedback ${cls}">
          <p class="feedback__title">${title}</p>
          <p class="feedback__text">${text}</p>
        </div>
        <div class="gains gains--phone">
          ${(r.members || []).map((m) => `<span class="gain-chip">${avatarHtml(m, 'avatar--xs')}<span>${esc(m.name)}</span><b>+${m.gain}</b></span>`).join('')}
        </div>
      </div>`;
    return { html };
  }

  return { html: gameHead(g, '') + waitCard('🎭', 'Retos en pareja', 'Mira la pantalla grande.') };
}

/* ---------------------------------------------------------------- EL IMPOSTOR */

function buildImpostor(s) {
  const g = s.game;
  const head = gameHead(g, g.round ? `Ronda ${g.round} de ${g.totalRounds}` : `${g.totalRounds} rondas`);

  if (g.phase === 'intro') {
    return { html: head + waitCard('🕵️‍♂️', 'El impostor', 'Mira la pantalla grande. En un momento recibirás la palabra secreta… o no.') };
  }

  if (g.phase === 'clue') {
    const html = head + `
      <div class="phone-card pop">
        <p class="eyebrow">${esc(g.cat || 'Palabra secreta')} · pista</p>
        ${g.isImpostor
          ? `<div class="impostor-flag">🕵️‍♂️ Eres el impostor</div>
             <p class="phone-hint">No conoces la palabra. Lee las pistas de los demás y suelta una que suene creíble.</p>`
          : `<h1 class="phone-q phone-q--sm">${esc(g.myWord || '')}</h1>
             <p class="phone-hint">Escribe una pista de una o dos palabras. Que no sea demasiado obvia.</p>`}
        ${g.mySubmitted
          ? `<div class="submitted-badge">✅ Pista enviada: «${esc(g.myClue || '')}»</div>`
          : `<form id="impostor-form" class="inline-form" autocomplete="off">
               <input class="input" id="impostor-text" maxlength="80" placeholder="Tu pista…" autocomplete="off">
               <button class="btn btn--pink btn--block" type="submit" id="impostor-submit">Enviar pista</button>
             </form>`}
        <p class="phone-hint">${g.submittedCount} / ${g.connectedCount} pistas enviadas.</p>
      </div>`;
    return { html };
  }

  if (g.phase === 'vote') {
    const others = s.players.filter((p) => p.id !== s.you.id && p.connected);
    const html = head + `
      <div class="phone-card pop">
        <p class="eyebrow">¿Quién es el impostor?</p>
        <div class="clue-list">
          ${(g.entries || []).map((e) => `<div class="clue-list__row">${avatarHtml(e, 'avatar--xs')}<span class="grow">${esc(e.name)}</span><span class="clue-list__text">«${esc(e.text || 'sin pista')}»</span></div>`).join('')}
        </div>
        <div class="people-grid people-grid--tight">
          ${others.map((p) => `
            <button class="person-btn ${g.myVote === p.id ? 'is-picked' : ''}" type="button" data-impostor-vote="${esc(p.id)}">
              ${avatarHtml(p, 'avatar--lg')}
              <span>${esc(p.name)}</span>
              ${g.myVote === p.id ? '<b class="person-btn__check">✓</b>' : ''}
            </button>`).join('') || '<p class="phone-hint">No hay a quién votar…</p>'}
        </div>
        <p class="phone-hint">${g.myVote ? 'Voto enviado. Puedes cambiarlo hasta el final.' : 'Toca a quien creas impostor.'} ${g.votesCount}/${g.connectedCount} votos.</p>
      </div>`;
    return {
      html,
      live: (gg) => {
        $$('[data-impostor-vote]').forEach((b) => b.classList.toggle('is-picked', b.dataset.impostorVote === gg.myVote));
      }
    };
  }

  if (g.phase === 'reveal' && g.result) {
    const r = g.result;
    const mine = g.myGain || 0;
    const title = mine > 0 ? `+${mine} puntos` : 'Esta vez nada';
    const text = g.isImpostor
      ? r.caught ? 'Te han pillado. La próxima vez disimula mejor.' : '¡Has escapado! El grupo no te señaló.'
      : r.caught ? '¡Le habéis pillado! Buen ojo.' : 'Se os escapó el impostor.';
    const html = head + `
      <div class="phone-card pop">
        <p class="eyebrow">La palabra era</p>
        <h1 class="phone-q phone-q--sm">${esc(r.word || '…')}</h1>
        <p class="wait-sub">Impostor: <b>${esc(r.impostor?.name || 'nadie')}</b></p>
        <div class="feedback ${g.isImpostor === r.caught ? 'is-bad' : mine > 0 ? 'is-good' : 'is-neutral'}">
          <p class="feedback__title">${title}</p>
          <p class="feedback__text">${text}</p>
        </div>
      </div>`;
    return { html };
  }

  return { html: head + waitCard('🕵️‍♂️', 'El impostor', 'Mira la pantalla grande.') };
}

/* ---------------------------------------------------------------- MENTIRA PIADOSA */

function buildMentira(s) {
  const g = s.game;
  const head = gameHead(g, g.round ? `Pregunta ${g.round} de ${g.totalRounds}` : `${g.totalRounds} preguntas`);

  if (g.phase === 'intro') {
    return { html: head + waitCard('🤥', 'Mentira piadosa', 'Mira la pantalla grande. La pregunta sale en nada.') };
  }

  if (g.phase === 'write') {
    const html = head + `
      <div class="phone-card pop">
        <p class="eyebrow">Inventa la mentira</p>
        <h1 class="phone-q phone-q--sm">${esc(g.question || '')}</h1>
        ${g.mySubmitted
          ? `<div class="submitted-badge">✅ Mentira enviada: «${esc(g.myLie || '')}»</div>`
          : `<form id="mentira-form" class="inline-form" autocomplete="off">
               <input class="input" id="mentira-text" maxlength="70" placeholder="Tu respuesta falsa…" autocomplete="off">
               <button class="btn btn--pink btn--block" type="submit" id="mentira-submit">Enviar mentira</button>
             </form>`}
        <p class="phone-hint">${g.submittedCount} / ${g.connectedCount} respuestas. Que suene creíble, no hace falta que sea verdad.</p>
      </div>`;
    return { html };
  }

  if (g.phase === 'vote') {
    const html = head + `
      <div class="phone-card pop">
        <p class="eyebrow">¿Cuál es la verdad?</p>
        <h1 class="phone-q phone-q--sm">${esc(g.question || '')}</h1>
        <div class="lie-list">
          ${(g.options || []).map((o, i) => {
            const own = o.id === `lie:${s.you.id}`;
            return `<button class="lie-btn ${g.myVote === o.id ? 'is-picked' : ''}" type="button" data-lie-vote="${esc(o.id)}" ${own ? 'disabled' : ''}>
              <span class="lie-btn__letter">${LETTERS[i] || '•'}</span>
              <span class="grow">${esc(o.text)}</span>
              ${own ? '<small>tuya</small>' : g.myVote === o.id ? '<b>✓</b>' : ''}
            </button>`;
          }).join('')}
        </div>
        <p class="phone-hint">${g.myVote ? 'Voto enviado.' : 'Elige la que creas verdadera.'} ${g.votesCount}/${g.connectedCount} votos.</p>
      </div>`;
    return {
      html,
      live: (gg) => {
        $$('[data-lie-vote]').forEach((b) => b.classList.toggle('is-picked', b.dataset.lieVote === gg.myVote));
      }
    };
  }

  if (g.phase === 'reveal' && g.result) {
    const r = g.result;
    const mine = g.myGain || 0;
    const html = head + `
      <div class="phone-card pop">
        <p class="eyebrow">La verdad era…</p>
        <h1 class="phone-q phone-q--sm">${esc(r.truth || '')}</h1>
        <div class="feedback ${mine > 0 ? 'is-good' : 'is-neutral'}">
          <p class="feedback__title">${mine > 0 ? `+${mine} puntos` : 'Sin premio esta vez'}</p>
          <p class="feedback__text">${mine > 0 ? 'Buen olfato o buena mentira. Las dos valen.' : 'Otra ronda y a farolear mejor.'}</p>
        </div>
        <div class="lie-list lie-list--result">
          ${(r.options || []).map((o) => `<div class="lie-btn ${o.truth ? 'is-truth' : ''}"><span class="lie-btn__letter">${o.truth ? '✓' : '🤥'}</span><span class="grow">${esc(o.text)}</span><small>${o.votes} ${plural(o.votes, 'voto', 'votos')}</small></div>`).join('')}
        </div>
      </div>`;
    return { html };
  }

  return { html: head + waitCard('🤥', 'Mentira piadosa', 'Mira la pantalla grande.') };
}

/* ---------------------------------------------------------------- DUELO DE REFLEJOS */

function buildReflejos(s) {
  const g = s.game;
  const head = gameHead(g, g.round ? `Ronda ${g.round} de ${g.totalRounds}` : `${g.totalRounds} rondas`);

  if (g.phase === 'intro') {
    return { html: head + waitCard('⚡', 'Duelo de reflejos', 'Mira la pantalla grande. Cuando se ponga en verde, toca lo más rápido que puedas.') };
  }

  if (g.phase === 'wait') {
    return {
      html: head + `
        <div class="phone-card pop reflejos-phone is-wait">
          <span class="big-emoji">🔴</span>
          <h1 class="phone-q phone-q--sm">Espera la señal…</h1>
          <p class="phone-hint">${g.myFalseStart ? 'Te has precipitado: esta ronda te quedas sin puntos. Aun así puedes esperar la señal.' : 'No toques todavía. La señal puede llegar en cualquier momento.'}</p>
          <button class="tap-btn tap-btn--wait" type="button" data-tap>${g.myFalseStart ? '😅 Precipitado' : 'Espera…'}</button>
        </div>`
    };
  }

  if (g.phase === 'go') {
    return {
      html: head + `
        <div class="phone-card pop reflejos-phone is-go">
          <span class="big-emoji">⚡</span>
          <h1 class="phone-q">¡TOCA YA!</h1>
          <p class="phone-hint">${g.myTap ? (g.myTap.falseStart ? 'Esta ronda te has precipitado.' : `Has tocado en ${g.myTap.ms} ms. ¡A la espera del resto!`) : 'Lo más rápido que puedas.'}</p>
          <button class="tap-btn tap-btn--go" type="button" data-tap ${g.myTap ? 'disabled' : ''}>${g.myTap ? (g.myTap.falseStart ? '🚫 Sin puntos' : `✅ ${g.myTap.ms} ms`) : 'TOCA'}</button>
        </div>`
    };
  }

  if (g.phase === 'reveal' && g.result) {
    const row = (g.result.ranking || []).find((r) => r.id === s.you.id);
    const place = g.myPlace;
    const mine = g.myGain || 0;
    const html = head + `
      <div class="phone-card pop">
        <p class="eyebrow">Resultado de la ronda</p>
        <h1 class="phone-q phone-q--sm">${place ? `${place}º puesto` : g.myFalseStart ? 'Te adelantaste' : 'No llegaste a tocar'}</h1>
        <div class="feedback ${mine > 0 ? 'is-good' : 'is-neutral'}">
          <p class="feedback__title">${mine > 0 ? `+${mine} puntos` : '0 puntos'}</p>
          <p class="feedback__text">${g.myFalseStart ? 'Tocaste antes de la señal. La próxima, aguanta.' : typeof g.myMs === 'number' ? `Tu tiempo: ${g.myMs} ms.` : 'Sin tiempo registrado.'}</p>
        </div>
        <div class="mini-tally">
          ${(g.result.ranking || []).slice(0, 5).map((r) => `<div class="mini-tally__row">${avatarHtml(r, 'avatar--xs')}<span class="mini-tally__name">${esc(r.name)}</span><b>${r.falseStart ? '🚫' : typeof r.ms === 'number' ? `${r.ms} ms` : '—'}</b></div>`).join('')}
        </div>
      </div>`;
    return { html };
  }

  return { html: head + waitCard('⚡', 'Duelo de reflejos', 'Mira la pantalla grande.') };
}

/* ---------------------------------------------------------------- FIN DE RONDA */

function buildDone(s) {
  const g = s.game;
  const sorted = sortByScore(s.players);
  const rank = sorted.findIndex((p) => p.id === s.you.id) + 1;
  const meta = MODE[g.mode];

  let extra = '';
  if (g.mode === 'sido' && g.results?.length) {
    extra = `<div class="done-extra">${g.results.map((r) => `<div class="done-extra__row">${avatarHtml(r, 'avatar--sm')}<span class="grow">${esc(r.name)}</span><b>${r.escaped ? '🫥 sin pillar' : `🎯 ${r.caught}×`}</b></div>`).join('')}</div>`;
  }
  if (g.mode === 'foto' && g.results?.length) {
    const win = g.results[0];
    extra = `<figure class="win-frame win-frame--small"><img src="${esc(win.url)}" alt="Dibujo ganador"><figcaption>${avatarHtml(win, 'avatar--sm')}<span>${esc(win.name)}</span><b>${win.votes} votos</b></figcaption></figure>`;
  }

  const title = g.aborted ? 'Se acabó antes de tiempo' : g.mode === 'conocer' ? 'Fin de la charla' : '¡Ronda terminada!';

  return {
    html: `
      <div class="game-view">
        <div class="wait-screen pop">
          <span class="big-emoji">${g.aborted ? '🙈' : '🎬'}</span>
          <p class="eyebrow">${meta.emoji} ${esc(meta.name)} · fin</p>
          <h1 class="wait-title">${title}</h1>
          ${g.aborted ? `<p class="wait-sub">${esc(g.aborted)}</p>` : ''}
          <div class="score-summary card">
            <div>
              <p class="eyebrow">Tu posición</p>
              <div class="score-summary__pos">#${rank || '—'}</div>
            </div>
            <div class="score-summary__divider"></div>
            <div>
              <p class="eyebrow">Tus puntos</p>
              <div class="score-summary__score">${s.you.score}</div>
            </div>
          </div>
          ${extra}
          <div class="mini-podium">
            ${sorted.slice(0, 3).map((p, i) => `<div class="mini-podium__row"><span class="mini-podium__medal">${['🥇', '🥈', '🥉'][i]}</span>${avatarHtml(p, 'avatar--sm')}<span class="grow">${esc(p.name)}</span><b>${p.score}</b></div>`).join('')}
          </div>
          <p class="wait-sub">${s.party
            ? (s.party.finished ? '¡Fiesta completada! Mira la pantalla grande para ver la clasificación final.' : 'El anfitrión volverá al tablero para la siguiente tirada. Mira la pantalla grande.')
            : 'El anfitrión decide qué jugamos ahora. Mira la pantalla grande.'}</p>
        </div>
      </div>`
  };
}

function miniTally(tally, players, limit = 8) {
  if (!tally?.length) return '';
  const max = Math.max(1, ...tally.map((t) => t.votes));
  return `<div class="mini-tally">${tally.slice(0, limit).map((t) => {
    const p = players.find((x) => x.id === t.id);
    return `<div class="mini-tally__row">
      ${avatarHtml(p, 'avatar--xs')}
      <span class="mini-tally__name">${esc(p?.name || '?')}</span>
      <span class="mini-tally__bar"><i style="width:${t.votes ? Math.max(8, Math.round((t.votes / max) * 100)) : 0}%"></i></span>
      <b>${t.votes}</b>
    </div>`;
  }).join('')}</div>`;
}

/* ---------------------------------------------------------------- Eventos de pantalla */

function bindScreen() {
  screenEl.addEventListener('click', (event) => {
    if (event.target.closest('#avatar-pick') || event.target.closest('[data-edit-avatar]')) return openEditor();
    if (event.target.closest('#join-btn')) return submitJoin();
    if (event.target.closest('[data-reload]')) return window.location.reload();

    const answer = event.target.closest('[data-answer]');
    if (answer && !answer.disabled && state?.game?.myAnswer === null) {
      const index = Number(answer.dataset.answer);
      $$('.answer').forEach((b) => { b.disabled = true; });
      answer.classList.add('is-picked');
      const hint = $('#saber-hint');
      if (hint) hint.textContent = 'Enviando…';
      socket.emit('game:action', { type: 'answer', index });
      return;
    }

    const vote = event.target.closest('[data-vote]');
    if (vote) {
      $$('[data-vote]').forEach((b) => { b.disabled = true; });
      vote.classList.add('is-picked');
      socket.emit('game:action', { type: 'vote', targetId: vote.dataset.vote });
      return;
    }

    const accuse = event.target.closest('[data-accuse]');
    if (accuse) {
      $$('[data-accuse]').forEach((b) => { b.disabled = true; });
      accuse.classList.add('is-picked');
      socket.emit('game:action', { type: 'guess', targetId: accuse.dataset.accuse });
      return;
    }

    const art = event.target.closest('[data-artvote]');
    if (art && !art.disabled) {
      $$('[data-artvote]').forEach((b) => { b.disabled = true; });
      art.classList.add('is-picked');
      socket.emit('game:action', { type: 'vote', targetId: art.dataset.artvote });
      return;
    }

    if (event.target.closest('[data-next-turn]')) {
      const btn = event.target.closest('[data-next-turn]');
      btn.disabled = true;
      btn.textContent = 'Pasando…';
      socket.emit('game:action', { type: 'done' });
      return;
    }

    const nunca = event.target.closest('[data-nunca]');
    if (nunca) {
      socket.emit('game:action', { type: 'vote', choice: nunca.dataset.nunca });
      return;
    }

    const reto = event.target.closest('[data-reto-vote]');
    if (reto) {
      socket.emit('game:action', { type: 'vote', choice: reto.dataset.retoVote });
      return;
    }

    const pareja = event.target.closest('[data-pareja-answer]');
    if (pareja) {
      socket.emit('game:action', { type: 'answer', choice: pareja.dataset.parejaAnswer });
      return;
    }

    const impVote = event.target.closest('[data-impostor-vote]');
    if (impVote) {
      $$('[data-impostor-vote]').forEach((b) => b.classList.remove('is-picked'));
      impVote.classList.add('is-picked');
      socket.emit('game:action', { type: 'vote', targetId: impVote.dataset.impostorVote });
      return;
    }

    const lieVote = event.target.closest('[data-lie-vote]');
    if (lieVote && !lieVote.disabled) {
      $$('[data-lie-vote]').forEach((b) => { if (!b.disabled) b.classList.remove('is-picked'); });
      lieVote.classList.add('is-picked');
      socket.emit('game:action', { type: 'vote', choice: lieVote.dataset.lieVote });
      return;
    }

    const tap = event.target.closest('[data-tap]');
    if (tap) {
      socket.emit('game:action', { type: 'tap' });
      tap.classList.add('is-tapped');
      if (state?.game?.phase === 'go') tap.disabled = true;
      return;
    }
  });

  screenEl.addEventListener('input', (event) => {
    if (event.target.id === 'nick-input') draft.name = event.target.value;
    if (event.target.id === 'code-input') {
      event.target.value = event.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4);
      roomCode = event.target.value;
    }
    if (event.target.id === 'sido-text') {
      const count = $('#sido-count');
      if (count) count.textContent = `${event.target.value.length}/240`;
    }
  });

  screenEl.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter') return;
    if (event.target.id === 'nick-input' || event.target.id === 'code-input') {
      event.preventDefault();
      submitJoin();
    }
  });

  screenEl.addEventListener('submit', (event) => {
    if (event.target.matches('#impostor-form')) {
      event.preventDefault();
      const text = ($('#impostor-text')?.value || '').trim();
      if (text.length < 2) return toast('Escribe una pista, aunque sea corta.', 'error');
      const btn = $('#impostor-submit');
      if (btn) { btn.disabled = true; btn.textContent = 'Enviando…'; }
      socket.emit('game:action', { type: 'clue', text });
      return;
    }

    if (event.target.matches('#mentira-form')) {
      event.preventDefault();
      const text = ($('#mentira-text')?.value || '').trim();
      if (text.length < 2) return toast('Escribe una respuesta falsa.', 'error');
      const btn = $('#mentira-submit');
      if (btn) { btn.disabled = true; btn.textContent = 'Enviando…'; }
      socket.emit('game:action', { type: 'lie', text });
      return;
    }

    if (!event.target.matches('#sido-form')) return;
    event.preventDefault();
    const text = ($('#sido-text')?.value || '').trim();
    if (text.length < 2) return toast('Escribe algo, aunque sea una línea.', 'error');
    const btn = $('#sido-submit');
    if (btn) {
      btn.disabled = true;
      btn.textContent = 'Enviando…';
    }
    const stateEl = $('#sido-state');
    if (stateEl) stateEl.textContent = 'Enviando…';
    socket.emit('game:action', { type: 'submit', text });
  });
}

function submitJoin() {
  const nick = $('#nick-input');
  const code = $('#code-input');
  if (nick) draft.name = nick.value.trim();
  if (code) roomCode = code.value.trim().toUpperCase();

  if (!draft.name) {
    return joinError('Pon un nombre para que te reconozcan.');
  }
  if (!/^[A-Z0-9]{4}$/.test(roomCode)) {
    return joinError('El código tiene 4 letras o números. Está en la pantalla del anfitrión.');
  }
  attemptJoin();
}

function joinError(message) {
  const err = $('#join-error');
  if (err) err.textContent = message;
  else toast(message, 'error');
}

/* ---------------------------------------------------------------- Editor de personaje */

function bindDocument() {
  document.addEventListener('click', (event) => {
    if (event.target.closest('[data-close-editor]')) closeEditor();
    if (event.target.closest('#editor-save')) saveEditor();
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && editorOpen) closeEditor();
  });
}

function openEditor() {
  if (joined && state?.game) return;
  editorOpen = true;
  $('#editor-name').value = draft.name || '';
  $('#editor-modal').hidden = false;
  document.body.classList.add('editor-open');
  editorLab?.destroy();
  const canCamera = Boolean(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
  editorLab = new PhotoLab($('#editor-lab'), {
    size: 512,
    mode: canCamera ? 'camera' : 'emoji',
    showSave: false
  });
}

function closeEditor() {
  if (!editorOpen) return;
  editorOpen = false;
  $('#editor-modal').hidden = true;
  document.body.classList.remove('editor-open');
  editorLab?.destroy();
  editorLab = null;
}

function saveEditor() {
  const name = ($('#editor-name').value || '').trim().slice(0, 16);
  if (!name) return toast('Ponle un nombre a tu personaje.', 'error');
  const avatar = editorLab ? editorLab.toDataUrl() : draft.avatar;
  draft.name = name;
  draft.avatar = avatar;

  if (joined) {
    profile = { id: draft.playerId, name, avatarLocal: avatar };
    saveProfile(profile);
    if (state && !state.game) socket.emit('lobby:update', { name, avatar });
    closeEditor();
    toast('Personaje guardado ✔');
    return;
  }

  const preview = $('#avatar-pick img');
  if (preview) preview.src = avatar;
  const nick = $('#nick-input');
  if (nick) nick.value = name;
  closeEditor();
  toast('Personaje listo. ¡Entra cuando quieras!');
}

/* ---------------------------------------------------------------- Limpieza */

function cleanupLab() {
  if (lab) {
    lab.destroy();
    lab = null;
  }
}

function cleanupPad() {
  if (pad) {
    pad.destroy();
    pad = null;
  }
}

phoneMusic();
