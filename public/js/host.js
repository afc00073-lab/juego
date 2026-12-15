import {
  socket, $, $$, esc, avatarHtml, toast, copyText, confetti, startTimer,
  spawnReaction, loadHost, saveHost, sortByScore, plural
} from './shared.js';

/* ---------------------------------------------------------------- Datos de modos */

const MODES = [
  { id: 'party', name: 'Modo Fiesta', emoji: '🎉', tag: 'De todo', color: 'orange', short: 'Siete pruebas encadenadas: trivial, votos, yo nunca, confesiones, parejas, retos y fotos.' },
  { id: 'saber', name: 'El Saber es Poder', emoji: '🧠', tag: 'Trivial', color: 'cyan', short: 'Preguntas de verdad, respuestas a toda velocidad.' },
  { id: 'quien', name: '¿Quién es más...?', emoji: '👉', tag: 'Votación', color: 'pink', short: 'Votad en secreto y descubrid a quién señala el grupo.' },
  { id: 'sido', name: '¿Has sido tú?', emoji: '🕵️', tag: 'Confesiones', color: 'lime', short: 'Confesiones anónimas. El grupo intenta adivinar quién las escribió.' },
  { id: 'nunca', name: 'Yo nunca', emoji: '🙈', tag: 'Confesión rápida', color: 'lime', short: '¿Yo sí o yo nunca? La mayoría puntúa y los valientes cobran extra.' },
  { id: 'parejas', name: 'Pareja perfecta', emoji: '💘', tag: 'En parejas', color: 'violet', short: 'Parejas al azar: uno elige y el otro adivina qué elegiría. ¿Os conocéis?' },
  { id: 'retos', name: 'Retos en pareja', emoji: '🎭', tag: 'En parejas', color: 'pink', short: 'Parejas al azar, retos en directo y votos 🔥 Épico o 😐 Meh.' },
  { id: 'conocer', name: 'Preguntas para conocerse', emoji: '💬', tag: 'Charla', color: 'violet', short: 'Preguntas buenas de verdad, en voz alta y sin prisa.' },
  { id: 'foto', name: 'Dibuja la foto', emoji: '🎨', tag: 'Fotos', color: 'orange', short: 'Selfie con reto y filtro; otro la interviene y el grupo vota.' }
];
const MODE_BY_ID = Object.fromEntries(MODES.map((m) => [m.id, m]));
const LETTERS = ['A', 'B', 'C', 'D'];
const LEVEL_LABEL = { suave: 'Ligera', profundo: 'Profunda', picante: 'Picante 🔥' };

/* ---------------------------------------------------------------- Estado */

let current = null;
let selectedMode = 'party';
let joinedOnce = false;
let firstConnect = true;
let timerStop = () => {};
let lastStageKey = '';
let overlayLocked = false;

const els = {
  topCode: $('#top-code'),
  viewLobby: $('#view-lobby'),
  viewGame: $('#view-game'),
  inviteBtn: $('#btn-invite'),
  lobbyCode: $('#lobby-code'),
  emptyCode: $('#empty-code'),
  lobbyQr: $('#lobby-qr'),
  inviteUrl: $('#invite-url'),
  lobbyPlayers: $('#lobby-players'),
  playersEmpty: $('#players-empty'),
  playerCount: $('#player-count'),
  modeCards: $('#mode-cards'),
  chosenName: $('#chosen-mode'),
  chosenDesc: $('#chosen-desc'),
  btnStart: $('#btn-start'),
  stageTop: $('#stage-top'),
  stageBody: $('#stage-body'),
  stageControls: $('#stage-controls'),
  overlay: $('#conn-overlay'),
  qrModal: $('#qr-modal')
};

/* ---------------------------------------------------------------- Arranque */

buildModeCards();
bindEvents();
bindSocket();
bootstrap();

function bootstrap() {
  const saved = loadHost();
  if (saved?.code && saved?.hostKey) socket.emit('host:rejoin', saved);
  else createRoom();
}

function createRoom() {
  socket.emit('host:create', { origin: window.location.origin });
}

function bindSocket() {
  socket.on('connect', () => {
    if (overlayLocked) return;
    if (!firstConnect) {
      const saved = loadHost();
      if (saved?.code && saved?.hostKey) socket.emit('host:rejoin', saved);
    }
    firstConnect = false;
    if (!overlayLocked) hideOverlay();
  });

  socket.on('disconnect', () => {
    if (!overlayLocked) {
      showOverlay('📡', 'Reconectando…', 'Se ha perdido la conexión con el servidor. Tu sala sigue guardada; volvemos en un momento.');
    }
  });

  socket.on('host:joined', (payload) => {
    joinedOnce = true;
    saveHost({ code: payload.code, hostKey: payload.hostKey });
    if (!overlayLocked) hideOverlay();
    onState(payload);
  });

  socket.on('host:state', (state) => {
    if (overlayLocked) return;
    onState(state);
  });

  socket.on('host:missing', () => {
    saveHost(null);
    if (joinedOnce) {
      // La sala se cerró mientras estábamos fuera: creamos una nueva sin molestar.
      createRoom();
    } else {
      createRoom();
    }
  });

  socket.on('host:replaced', () => {
    overlayLocked = true;
    timerStop();
    showOverlay('🪟', 'Has abierto la previa en otra pestaña', 'Esta pantalla se ha quedado atrás. Deja solo la pestaña que está usando el anfitrión.', 'Recargar', () => window.location.reload());
  });

  socket.on('connect_error', () => {
    if (!overlayLocked) showOverlay('📡', 'Sin conexión', 'No llegamos al servidor. Comprueba la wifi o recarga la página.');
  });

  socket.on('notice', (n) => {
    if (n?.message) toast(n.message, n.type === 'error' ? 'error' : '');
  });

  socket.on('reaction', (r) => {
    if (r?.emoji) spawnReaction(r.emoji, r.name || '');
  });
}

/* ---------------------------------------------------------------- Eventos */

function bindEvents() {
  els.inviteBtn.addEventListener('click', openInviteModal);
  $('#copy-link').addEventListener('click', () => copyJoinUrl());
  $('#qr-modal-copy').addEventListener('click', () => copyJoinUrl());
  $('#overlay-btn').addEventListener('click', () => window.location.reload());

  document.addEventListener('click', (event) => {
    const closer = event.target.closest('[data-close-modal]');
    if (closer) closeInviteModal();

    const pick = event.target.closest('[data-pick-mode]');
    if (pick && current && !current.game) {
      selectedMode = pick.dataset.pickMode;
      updateLobbySelection();
      return;
    }

    const btn = event.target.closest('[data-host-action]');
    if (!btn || btn.disabled) return;
    const action = btn.dataset.hostAction;
    if (action === 'next') socket.emit('host:action', { type: 'next' });
    else if (action === 'lobby') socket.emit('host:lobby');
    else if (action === 'repeat') socket.emit('host:start', { mode: btn.dataset.mode });
    else if (action === 'kick') socket.emit('host:kick', { playerId: btn.dataset.id });
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !els.qrModal.hidden) closeInviteModal();
  });

  $('#spicy-seg').addEventListener('click', (event) => {
    const btn = event.target.closest('button[data-spicy]');
    if (!btn) return;
    socket.emit('host:settings', { spicy: btn.dataset.spicy });
  });

  $('#rounds-seg').addEventListener('click', (event) => {
    const btn = event.target.closest('button[data-rounds]');
    if (!btn) return;
    socket.emit('host:settings', { rounds: Number(btn.dataset.rounds) });
  });

  els.btnStart.addEventListener('click', () => {
    if (!current || current.game || !selectedMode) return;
    socket.emit('host:start', { mode: selectedMode });
  });
}

function buildModeCards() {
  els.modeCards.innerHTML = MODES.map((m, i) => `
    <button class="mode-pick mode-pick--${m.color}" type="button" data-pick-mode="${m.id}" style="animation-delay:${i * 0.05}s">
      <span class="mode-pick__top">
        <span class="mode-pick__emoji">${m.emoji}</span>
        <span class="tag tag--${m.color}">${esc(m.tag)}</span>
      </span>
      <span class="mode-pick__name">${esc(m.name)}</span>
      <span class="mode-pick__short">${esc(m.short)}</span>
      <span class="mode-pick__check" aria-hidden="true">✓</span>
    </button>`).join('');
}

/* ---------------------------------------------------------------- Render */

function onState(state) {
  current = state;
  els.topCode.innerHTML = `<span class="dot"></span>SALA <b>${esc(state.code)}</b>`;

  if (!state.game) {
    document.title = `LA PREVIA · Sala ${state.code}`;
    showView('lobby');
    renderLobby(state);
  } else {
    const meta = MODE_BY_ID[state.game.mode];
    document.title = `LA PREVIA · ${meta ? meta.name : 'Partida'}`;
    showView('game');
    renderStage(state);
  }
}

function showView(which) {
  const isLobby = which === 'lobby';
  els.viewLobby.hidden = !isLobby;
  els.viewGame.hidden = isLobby;
  if (isLobby) {
    timerStop();
    timerStop = () => {};
    lastStageKey = '';
  }
}

/* ---------------------------------------------------------------- Lobby */

function renderLobby(s) {
  els.lobbyCode.textContent = s.code;
  els.emptyCode.textContent = s.code;

  if (els.lobbyQr.dataset.src !== s.qr) {
    els.lobbyQr.src = s.qr;
    els.lobbyQr.dataset.src = s.qr || '';
  }
  els.inviteUrl.textContent = String(s.joinUrl || '').replace(/^https?:\/\//, '');

  const players = [...s.players].sort((a, b) => (a.joinedAt || 0) - (b.joinedAt || 0));
  const connected = players.filter((p) => p.connected).length;
  els.playerCount.textContent = `${connected} / 16`;

  els.lobbyPlayers.innerHTML = players.map((p) => `
    <div class="p-card ${p.connected ? '' : 'is-off'} pop">
      <span class="avatar-wrap">${avatarHtml(p, 'avatar--lg')}<span class="status ${p.connected ? '' : 'status--off'}"></span></span>
      <div class="p-card__name">${esc(p.name)}</div>
      ${p.score > 0 ? `<div class="p-card__score">${p.score} pts</div>` : ''}
      ${p.connected ? '' : '<div class="p-card__off">desconectado</div>'}
      <button class="p-card__kick" type="button" data-host-action="kick" data-id="${esc(p.id)}" title="Quitar del lobby" aria-label="Quitar a ${esc(p.name)} del lobby">✕</button>
    </div>`).join('');
  els.playersEmpty.hidden = players.length > 0;
  els.lobbyPlayers.hidden = players.length === 0;

  $$('#spicy-seg button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.spicy === s.settings.spicy)));
  $('#spicy-hint').textContent = s.settings.spicy === 'atrevido'
    ? 'Sube la temperatura: coqueteo, confesiones atrevidas y preguntas picantes. Sin explicitudes y siempre con respeto.'
    : 'Preguntas ligeras, profundas y algún coqueteo sin perder las formas.';
  $$('#rounds-seg button').forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.rounds) === s.settings.rounds)));

  updateLobbySelection();
}

function updateLobbySelection() {
  if (!current || current.game) return;
  $$('.mode-pick').forEach((el) => el.classList.toggle('is-selected', el.dataset.pickMode === selectedMode));
  const meta = MODE_BY_ID[selectedMode];
  const connected = current.players.filter((p) => p.connected).length;

  els.chosenName.textContent = meta ? `${meta.emoji} ${meta.name}` : 'Elige un modo';
  els.chosenDesc.textContent = meta?.short || '';

  const ok = connected >= 2 && Boolean(meta);
  els.btnStart.disabled = !ok;
  els.btnStart.textContent = ok ? `Empezar ${meta.name} ▶` : connected < 2 ? `Faltan jugadores (${connected}/2)` : 'Empezar ▶';
}

/* ---------------------------------------------------------------- Juego (escenario) */

function renderStage(s) {
  const g = s.game;
  const meta = MODE_BY_ID[g.mode];
  const key = `${g.mode}:${g.phase}:${g.round ?? ''}:${g.index ?? ''}:${g.turn ?? ''}:${s.party ? s.party.step : ''}`;
  if (key !== lastStageKey) {
    lastStageKey = key;
    if (g.phase === 'done' || (g.mode === 'foto' && g.phase === 'reveal') || s.party?.finished) confetti();
  }

  timerStop();
  timerStop = () => {};

  let progress = '';
  let body = '';
  let controls = '';
  const sMeta = s.players;
  const party = s.party || null;

  /* ---------- EL SABER ES PODER ---------- */
  if (g.mode === 'saber') {
    progress = g.round ? `Pregunta ${Math.min(g.round, g.totalRounds)} de ${g.totalRounds}` : `${g.totalRounds} preguntas`;
    if (g.phase === 'intro') {
      body = introHtml(meta, 'La pregunta sale aquí. La respuesta, en tu móvil. Cuanto más rápido respondas, más puntos.', ['+600 por acierto', 'hasta +400 por velocidad', '22 s por pregunta']);
    } else if (g.phase === 'question' && g.question) {
      body = `
        <div class="q-head"><span class="tag tag--cyan">${esc(g.question.cat)}</span><span class="q-count">Pregunta ${g.round} de ${g.totalRounds}</span></div>
        <h2 class="q-text">${esc(g.question.q)}</h2>
        <div class="options options--host">
          ${g.question.options.map((opt, i) => `<div class="option option--${i}"><span class="option__letter">${LETTERS[i]}</span><span>${esc(opt)}</span></div>`).join('')}
        </div>
        <div class="wait-line big"><span class="wait-count">✋ <b>${g.answeredCount}</b> / ${g.connectedCount}</span><span>ya han respondido en el móvil…</span></div>`;
      controls = `<div class="controls-hint">Se cierra solo cuando todos responden o se acaba el tiempo.</div><button class="btn btn--dark" type="button" data-host-action="next">Revelar ya ⏭</button>`;
    } else if (g.phase === 'reveal' && g.question) {
      body = `
        <div class="q-head"><span class="tag tag--cyan">${esc(g.question.cat)}</span><span class="q-count">Pregunta ${g.round} de ${g.totalRounds}</span></div>
        <h2 class="q-text q-text--small">${esc(g.question.q)}</h2>
        <div class="options options--host">
          ${g.question.options.map((opt, i) => {
            const right = i === g.correct;
            const count = g.counts?.[i] ?? 0;
            return `<div class="option option--${i} ${right ? 'is-correct' : 'is-dim'}"><span class="option__letter">${right ? '✓' : LETTERS[i]}</span><span>${esc(opt)}</span><span class="option__stat">${count} ${plural(count, 'voto', 'votos')}</span></div>`;
          }).join('')}
        </div>
        <div class="explain pop"><span class="explain__icon">💡</span><p>${esc(g.why || '')}</p></div>
        ${gainsHtml(g.gains)}`;
      controls = `<div class="controls-hint">Siguiente pregunta en unos segundos…</div><button class="btn btn--lime" type="button" data-host-action="next">Siguiente pregunta →</button>`;
    } else if (g.phase === 'done') {
      ({ body, controls } = doneStage(s, g, { title: '¡Qué nivel, tronc@s!' }));
    }
  }

  /* ---------- ¿QUIÉN ES MÁS...? ---------- */
  if (g.mode === 'quien') {
    progress = g.round ? `Ronda ${Math.min(g.round, g.totalRounds)} de ${g.totalRounds}` : `${g.totalRounds} rondas`;
    if (g.phase === 'intro') {
      body = introHtml(meta, 'Todos votan en secreto a alguien del grupo. Nadie puede votarse a sí mismo. El más señalado se lleva la fama… y los puntos.', ['+120 al más votado', '+80 si coincides con la mayoría', 'voto secreto']);
    } else if (g.phase === 'vote') {
      body = `
        <div class="q-head"><span class="tag tag--pink">Votación secreta</span><span class="q-count">Ronda ${g.round} de ${g.totalRounds}</span></div>
        <h2 class="q-text q-text--xl">${esc(g.prompt || '')}</h2>
        <div class="wait-line big"><span class="wait-count">✋ <b>${g.votesCount}</b> / ${g.connectedCount}</span><span>eligiendo a su víctima…</span></div>`;
      controls = `<div class="controls-hint">En cuanto vote todo el mundo se revela automáticamente.</div><button class="btn btn--dark" type="button" data-host-action="next">Revelar ya ⏭</button>`;
    } else if (g.phase === 'reveal') {
      body = `
        <div class="q-head"><span class="tag tag--pink">El veredicto</span><span class="q-count">Ronda ${g.round} de ${g.totalRounds}</span></div>
        <h2 class="q-text q-text--small">${esc(g.prompt || '')}</h2>
        ${tallyHtml(g.tally || [], g.topIds || [])}
        ${gainsHtml(g.gains)}`;
      controls = `<div class="controls-hint">Siguiente ronda en unos segundos…</div><button class="btn btn--lime" type="button" data-host-action="next">Siguiente ronda →</button>`;
    } else if (g.phase === 'done') {
      ({ body, controls } = doneStage(s, g, { title: 'Fin de las votaciones' }));
    }
  }

  /* ---------- ¿HAS SIDO TÚ? ---------- */
  if (g.mode === 'sido') {
    if (g.phase === 'intro') {
      progress = 'Confesiones anónimas';
      body = introHtml(meta, 'Cada uno escribe una confesión anónima sobre el tema. Luego se leen una a una y hay que adivinar quién la escribió.', ['+150 si aciertas quién fue', '+100 si nadie te pilla', 'anónimo de verdad']);
    } else if (g.phase === 'write') {
      progress = 'Fase 1 · escribir';
      const pct = g.connectedCount ? Math.min(100, Math.round((g.submittedCount / g.connectedCount) * 100)) : 0;
      body = `
        <div class="q-head"><span class="tag tag--lime">Confesión anónima</span><span class="q-count">Nadie ve tu texto</span></div>
        <blockquote class="confession confession--prompt pop">${esc(g.prompt || '')}</blockquote>
        <div class="write-wait">
          <span class="envelope" aria-hidden="true">💌</span>
          <div class="write-wait__num"><b>${g.submittedCount}</b><span>de ${g.connectedCount} confesiones entregadas</span></div>
          <div class="progress"><span style="width:${pct}%"></span></div>
          <p class="hint center">Cada uno escribe en su móvil. El texto no aparece en la pantalla hasta que empieza el juego.</p>
        </div>`;
      controls = `<div class="controls-hint">Cuando estén todas (o cuando tú digas) se empiezan a leer.</div><button class="btn btn--dark" type="button" data-host-action="next" ${g.submittedCount < 2 ? 'disabled' : ''}>Empezar a adivinar →</button>`;
    } else if (g.phase === 'guess') {
      progress = `Confesión ${g.index + 1} de ${g.total}`;
      body = `
        <div class="q-head"><span class="tag tag--lime">Confesión ${g.index + 1} de ${g.total}</span><span class="q-count">¿Quién la escribió?</span></div>
        <blockquote class="confession pop">«${esc(g.entryText || '')}»</blockquote>
        <div class="wait-line big"><span class="wait-count">✋ <b>${g.votesCount}</b> / ${g.connectedCount}</span><span>acusando a alguien…</span></div>`;
      controls = `<div class="controls-hint">Cada uno vota en su móvil quién cree que la escribió.</div><button class="btn btn--dark" type="button" data-host-action="next">Revelar autor ⏭</button>`;
    } else if (g.phase === 'reveal' && g.reveal) {
      const r = g.reveal;
      const correctPlayers = (r.correctIds || []).map((id) => sMeta.find((p) => p.id === id)).filter(Boolean);
      progress = `Confesión ${g.index + 1} de ${g.total}`;
      body = `
        <div class="q-head"><span class="tag tag--lime">Se acabó el misterio</span><span class="q-count">Confesión ${g.index + 1} de ${g.total}</span></div>
        <blockquote class="confession confession--small">«${esc(r.text)}»</blockquote>
        <div class="author-reveal pop">
          ${avatarHtml({ name: r.authorName, avatar: r.authorAvatar }, 'avatar--xl')}
          <div>
            <p class="eyebrow">La escribió</p>
            <h2 class="author-reveal__name">${esc(r.authorName)}</h2>
            <p class="author-reveal__note">${correctPlayers.length === 0
              ? `Nadie le pilló. <b>+${r.authorBonus} pts</b> por escurridizo.`
              : `Le pillaron ${correctPlayers.length} ${plural(correctPlayers.length, 'persona', 'personas')}.`}</p>
          </div>
        </div>
        <div class="caught-list">
          <span class="eyebrow">${correctPlayers.length ? 'Lo sabían:' : 'Se lo creyeron todos:'}</span>
          <div class="caught-list__chips">
            ${correctPlayers.length
              ? correctPlayers.map((p) => `<span class="gain-chip">${avatarHtml(p, 'avatar--xs')}<span>${esc(p.name)}</span><b>+150</b></span>`).join('')
              : `<span class="gain-chip">${avatarHtml({ name: r.authorName, avatar: r.authorAvatar }, 'avatar--xs')}<span>${esc(r.authorName)}</span><b>+${r.authorBonus}</b></span>`}
          </div>
        </div>
        ${tallyHtml(r.tally || [], [], 6)}`;
      controls = `<div class="controls-hint">Siguiente confesión en unos segundos…</div><button class="btn btn--lime" type="button" data-host-action="next">Siguiente confesión →</button>`;
    } else if (g.phase === 'done') {
      const extra = g.aborted ? '' : sidoSummaryHtml(g.results || []);
      ({ body, controls } = doneStage(s, g, {
        title: g.aborted ? 'Se quedó el silencio…' : '¿Has sido tú? · resultado',
        note: g.aborted || '',
        extra
      }));
    }
  }

  /* ---------- PREGUNTAS PARA CONOCERSE ---------- */
  if (g.mode === 'conocer') {
    progress = g.phase === 'turn' ? `Turno ${g.turn} de ${g.totalTurns}` : 'Charla en voz alta';
    if (g.phase === 'intro') {
      body = introHtml(meta, 'Se juega hablando. La pantalla marca de quién es el turno y qué pregunta le toca. El móvil solo sirve para pasar.', ['una pregunta por persona', '2 vueltas', 'sin puntos, sin prisa']);
    } else if (g.phase === 'turn' && g.currentPlayer) {
      body = `
        <div class="q-head"><span class="tag tag--violet">Turno ${g.turn} de ${g.totalTurns}</span><span class="tag tag--violet">${esc(LEVEL_LABEL[g.promptLevel] || 'Pregunta')}</span></div>
        <div class="conocer-wrap">
          <div class="turn-card pop">
            ${avatarHtml(g.currentPlayer, 'avatar--xl')}
            <p class="eyebrow">Le toca a</p>
            <h2 class="turn-name">${esc(g.currentPlayer.name)}</h2>
          </div>
          <div class="conocer-q">
            <h2 class="q-text">${esc(g.prompt || '')}</h2>
            <p class="stage-lead">Responde en voz alta, sin prisa. El anfitrión pasa a la siguiente cuando termine.</p>
          </div>
        </div>`;
      controls = `<div class="controls-hint">Quedan ${Math.max(0, g.totalTurns - g.turn)} preguntas después de esta.</div><button class="btn btn--lime" type="button" data-host-action="next">Siguiente pregunta →</button>`;
    } else if (g.phase === 'done') {
      ({ body, controls } = doneStage(s, g, {
        title: 'Fin de la charla',
        note: 'Aquí no hay puntos: lo que os habéis contado esta noche ya es vuestro. ¿Seguimos con otro modo?'
      }));
    }
  }

  /* ---------- DIBUJA LA FOTO ---------- */
  if (g.mode === 'foto') {
    if (g.phase === 'intro') {
      progress = 'Selfie + dibujo';
      body = introHtml(meta, 'Cada uno recibe un reto secreto y se hace una selfie con filtro. Después se reparten las fotos: tendréis que dibujar encima de la foto de otra persona.', ['selfie con reto y filtro', 'dibuja en la foto de otro', '+300 al dibujo más votado']);
    } else if (g.phase === 'selfie') {
      progress = 'Fase 1 · selfies';
      const photos = g.photos || [];
      body = `
        <div class="q-head"><span class="tag tag--orange">Retos secretos + filtros</span><span class="q-count">${g.submittedCount} / ${g.connectedCount} fotos recibidas</span></div>
        <h2 class="q-text q-text--small">Que nadie enseñe su móvil todavía 👀</h2>
        ${photos.length
          ? `<div class="polaroids">${photos.map((ph, i) => `<figure class="polaroid pop" style="--rot:${i % 2 ? 2.4 : -2}deg; animation-delay:${i * 0.05}s"><img src="${esc(ph.url)}" alt="Selfie de ${esc(ph.name)}"><figcaption>${esc(ph.name)}</figcaption></figure>`).join('')}</div>`
          : `<div class="stage-center"><span class="big-emoji">🤳</span><p class="stage-lead">Aún no ha llegado ninguna selfie…</p></div>`}
        <div class="progress"><span style="width:${g.connectedCount ? Math.min(100, Math.round((g.submittedCount / g.connectedCount) * 100)) : 0}%"></span></div>`;
      controls = `<div class="controls-hint">En cuanto estén todas las fotos se reparten solas.</div><button class="btn btn--dark" type="button" data-host-action="next" ${g.submittedCount < 2 ? 'disabled' : ''}>Repartir fotos y dibujar →</button>`;
    } else if (g.phase === 'draw') {
      progress = 'Fase 2 · dibujar';
      const drawers = g.drawers || [];
      const pct = g.total ? Math.min(100, Math.round((g.submittedCount / g.total) * 100)) : 0;
      body = `
        <div class="q-head"><span class="tag tag--orange">Manos a la obra</span><span class="q-count">${g.submittedCount} / ${g.total} dibujos entregados</span></div>
        <h2 class="q-text q-text--small">Cada artista está interviniendo la foto de otra persona. El resultado no se ve hasta el final.</h2>
        <div class="drawer-list">
          ${drawers.map((d) => `<div class="drawer-chip ${d.done ? 'is-done' : ''}">${avatarHtml(d, 'avatar--sm')}<span>${esc(d.name)}</span><b>${d.done ? '✅' : '✍️'}</b></div>`).join('')}
        </div>
        <div class="progress"><span style="width:${pct}%"></span></div>`;
      controls = `<div class="controls-hint">Cuando todo el mundo termine (o se acabe el tiempo) se abre la votación.</div><button class="btn btn--dark" type="button" data-host-action="next" ${g.submittedCount < 1 ? 'disabled' : ''}>Abrir votación →</button>`;
    } else if (g.phase === 'vote') {
      progress = 'Fase 3 · votación';
      const drawings = g.drawings || [];
      body = `
        <div class="q-head"><span class="tag tag--orange">El jurado popular</span><span class="q-count">✋ ${g.votesCount} / ${g.connectedCount} votos</span></div>
        <h2 class="q-text q-text--small">¿Cuál es la obra maestra? Se vota desde el móvil y no vale votarse a uno mismo.</h2>
        <div class="gallery ${drawings.length > 6 ? 'gallery--dense' : ''}">
          ${drawings.map((d) => `<figure class="art-card pop"><span class="art-card__num">Nº ${d.n}</span><img src="${esc(d.url)}" alt="Dibujo número ${d.n}"></figure>`).join('')}
        </div>`;
      controls = `<div class="controls-hint">La votación se cierra cuando vote todo el mundo o se acabe el tiempo.</div><button class="btn btn--dark" type="button" data-host-action="next">Cerrar votación ⏭</button>`;
    } else if (g.phase === 'reveal' && g.results) {
      progress = 'Veredicto';
      const results = g.results;
      const winners = g.winners || [];
      const win = results[0];
      const title = winners.length > 1 ? '¡Empate en lo más alto!' : winners.length === 1 ? 'La obra maestra es…' : 'Nadie votó… pero el arte queda';
      body = `
        <p class="eyebrow center">${party?.finished ? '🎉 Modo Fiesta · fin' : '🎨 Veredicto del jurado'}</p>
        <h2 class="done-title center">${party?.finished ? '🏆 Fin de la fiesta' : title}</h2>
        ${win ? `
        <div class="winner-show pop">
          <figure class="winner-frame">
            <img src="${esc(win.url)}" alt="Dibujo ganador de ${esc(win.name)}">
            <figcaption>${avatarHtml(win, 'avatar--sm')}<span>${esc(win.name)}</span><b>${win.votes} ${plural(win.votes, 'voto', 'votos')}</b>${winners.includes(win.id) ? '<span class="crown">👑</span>' : ''}</figcaption>
          </figure>
        </div>
        <div class="gallery gallery--small">
          ${results.map((r) => `<figure class="art-card ${winners.includes(r.id) ? 'is-winner' : ''}"><span class="art-card__num">${r.votes} ${plural(r.votes, 'voto', 'votos')}</span><img src="${esc(r.url)}" alt="Dibujo de ${esc(r.name)}"><figcaption>${esc(r.name)} ${winners.includes(r.id) ? '👑' : ''}</figcaption></figure>`).join('')}
        </div>` : ''}
        ${gainsHtml(g.gains || [])}
        ${party?.finished ? `<div class="score-list">${sortByScore(s.players).map((p, i) => `<div class="score-row ${i < 3 ? 'is-top' : ''}"><span class="score-row__pos">${i + 1}</span>${avatarHtml(p, 'avatar--sm')}<span class="score-row__name">${esc(p.name)}</span><b>${p.score}</b></div>`).join('')}</div>` : ''}`;
      controls = party
        ? partyControls(party)
        : `<div class="controls-hint">¿Otra ronda de arte?</div><button class="btn btn--ghost" type="button" data-host-action="lobby">Elegir otro modo</button><button class="btn btn--lime" type="button" data-host-action="repeat" data-mode="foto">🔁 Repetir Dibuja la foto</button>`;
    } else if (g.phase === 'done') {
      ({ body, controls } = doneStage(s, g, {
        title: g.aborted ? 'Se quedó sin fotos…' : '¡Vaya galería!',
        note: g.aborted || ''
      }));
    }
  }

  /* ---------- YO NUNCA ---------- */
  if (g.mode === 'nunca') {
    progress = g.round ? `Frase ${Math.min(g.round, g.totalRounds)} de ${g.totalRounds}` : `${g.totalRounds} frases`;
    if (g.phase === 'intro') {
      body = introHtml(meta, 'Sale una frase "Yo nunca he...". En el móvil cada uno elige en secreto "Yo sí" o "Yo nunca". Quien coincida con la mayoría puntúa.', ['+120 a la mayoría', '+80 extra a los valientes del "sí"', 'empate: +100 a todos']);
    } else if (g.phase === 'vote') {
      body = `
        <div class="q-head"><span class="tag tag--lime">Yo sí o Yo nunca</span><span class="q-count">Frase ${g.round} de ${g.totalRounds}</span></div>
        <blockquote class="confession pop">${esc(g.prompt || '')}</blockquote>
        <div class="wait-line big"><span class="wait-count">✋ <b>${g.votesCount}</b> / ${g.connectedCount}</span><span>decidiendo en el móvil…</span></div>`;
      controls = `<div class="controls-hint">Se revela solo cuando responde todo el mundo.</div><button class="btn btn--dark" type="button" data-host-action="next">Revelar ya ⏭</button>`;
    } else if (g.phase === 'reveal' && g.result) {
      const r = g.result;
      const col = (list, title, sub, isSi) => `
        <div class="nunca-col ${isSi ? 'is-si' : 'is-nunca'}">
          <div class="nunca-col__head"><span class="tag tag--${isSi ? 'lime' : 'pink'}">${title}</span><b>${list.length}</b></div>
          <p class="nunca-col__sub">${esc(sub)}</p>
          <div class="nunca-col__list">${list.length
            ? list.map((p) => `<span class="gain-chip pop">${avatarHtml(p, 'avatar--xs')}<span>${esc(p.name)}</span>${p.gain > 0 ? `<b>+${p.gain}</b>` : ''}</span>`).join('')
            : '<span class="hint">Nadie… 😶</span>'}</div>
        </div>`;
      const verdict = r.majority === 'tie'
        ? '¡Empate perfecto! +100 para todos'
        : r.majority === 'si'
          ? 'Gana el «Yo sí»: +120 a la mayoría'
          : 'Gana el «Yo nunca»: +120 a los santos y +80 a los valientes';
      body = `
        <div class="q-head"><span class="tag tag--lime">Se acabó el secreto</span><span class="q-count">Frase ${g.round} de ${g.totalRounds}</span></div>
        <blockquote class="confession confession--small">${esc(g.prompt || '')}</blockquote>
        <p class="nunca-verdict pop">${verdict}</p>
        <div class="nunca-grid">
          ${col(r.si, '🙋 Yo sí', `+${r.siGain} pts si te tocaba`, true)}
          ${col(r.nunca, '🙅 Yo nunca', r.nuncaGain > 0 ? `+${r.nuncaGain} pts si te tocaba` : 'Esta vez no puntúa', false)}
        </div>`;
      controls = `<div class="controls-hint">Siguiente frase en unos segundos…</div><button class="btn btn--lime" type="button" data-host-action="next">Siguiente frase →</button>`;
    } else if (g.phase === 'done') {
      ({ body, controls } = doneStage(s, g, { title: 'Fin de los secretitos' }));
    }
  }

  /* ---------- PAREJA PERFECTA ---------- */
  if (g.mode === 'parejas') {
    progress = g.round ? `Pregunta ${Math.min(g.round, g.totalRounds)} de ${g.totalRounds}` : `${g.totalRounds} preguntas`;
    if (g.phase === 'intro') {
      const pairsHtml = (g.groups || []).map((grp, i) => `
        <div class="pair-card pop" style="animation-delay:${i * 0.06}s">
          ${grp.map((p) => `${avatarHtml(p, 'avatar--lg')}<span>${esc(p.name)}</span>`).join('<span class="pair-card__x">💘</span>')}
        </div>`).join('');
      body = `
        <div class="stage-center pop">
          <span class="big-emoji">${meta.emoji}</span>
          <p class="eyebrow">${esc(meta.tag)}</p>
          <h2 class="stage-title">${esc(meta.name)}</h2>
          <p class="stage-lead">Parejas al azar. Cada ronda, uno responde lo que él mismo elegiría y el otro intenta adivinar qué contestará su pareja. Si coinciden, +150 para cada uno.</p>
          <div class="pair-row">${pairsHtml}</div>
          <p class="intro-hint">Sacad los móviles…</p>
        </div>`;
    } else if (g.phase === 'answer') {
      body = `
        <div class="q-head"><span class="tag tag--violet">Pareja perfecta</span><span class="q-count">Pregunta ${g.round} de ${g.totalRounds}</span></div>
        <h2 class="q-text">${esc(g.text || '')}</h2>
        <div class="duel">
          <div class="duel__opt duel__opt--a"><span class="option__letter">A</span><span>${esc(g.a || '')}</span></div>
          <span class="duel__vs">VS</span>
          <div class="duel__opt duel__opt--b"><span class="option__letter">B</span><span>${esc(g.b || '')}</span></div>
        </div>
        <div class="lineup">${(g.lineup || []).map((l) => `
          <div class="lineup__item pop">
            ${l.subject ? `${avatarHtml(l.subject, 'avatar--sm')}<span>${esc(l.subject.name)}</span>` : ''}
            <span class="lineup__arrow">elige ↔</span>
            ${l.guessers.map((p) => `${avatarHtml(p, 'avatar--sm')}<span>${esc(p.name)}</span>`).join('')}
          </div>`).join('')}</div>
        <div class="wait-line big"><span class="wait-count">✋ <b>${g.answeredCount}</b> / ${g.connectedCount}</span><span>respondiendo en el móvil…</span></div>`;
      controls = `<div class="controls-hint">Cuando respondan todos se revela si os conocéis.</div><button class="btn btn--dark" type="button" data-host-action="next">Revelar ya ⏭</button>`;
    } else if (g.phase === 'reveal' && g.result) {
      const r = g.result;
      const optText = (val) => esc(val === 'a' ? r.a : r.b);
      body = `
        <div class="q-head"><span class="tag tag--violet">¿Coinciden?</span><span class="q-count">Pregunta ${g.round} de ${g.totalRounds}</span></div>
        <h2 class="q-text q-text--small">${esc(r.text)}</h2>
        <div class="duel duel--small">
          <div class="duel__opt duel__opt--a"><span class="option__letter">A</span><span>${esc(r.a)}</span></div>
          <span class="duel__vs">VS</span>
          <div class="duel__opt duel__opt--b"><span class="option__letter">B</span><span>${esc(r.b)}</span></div>
        </div>
        <div class="pair-results">
          ${(r.results || []).map((res) => `
            <div class="pair-result pop">
              <div class="pair-result__people">
                ${avatarHtml({ name: res.subjectName, avatar: res.subjectAvatar }, 'avatar--lg')}
                <div class="pair-result__names"><b>${esc(res.subjectName)}</b><small>${res.subjectAnswer ? `eligió «${optText(res.subjectAnswer)}»` : 'no respondió'}</small></div>
                ${res.subjectGain > 0 ? `<span class="pair-result__gain">+${res.subjectGain}</span>` : ''}
              </div>
              <div class="pair-result__guessers">
                ${res.guessers.map((gu) => `
                  <div class="guesser ${gu.match ? 'is-match' : ''}">
                    ${avatarHtml(gu, 'avatar--sm')}
                    <span>${esc(gu.name)}</span>
                    <small>${gu.answer ? `dijo «${optText(gu.answer)}»` : 'sin respuesta'}</small>
                    <b>${gu.match ? `💘 +${gu.gain}` : '💔'}</b>
                  </div>`).join('') || '<span class="hint">Sin pareja de juego esta ronda.</span>'}
              </div>
            </div>`).join('')}
        </div>`;
      controls = `<div class="controls-hint">Siguiente pregunta en unos segundos…</div><button class="btn btn--lime" type="button" data-host-action="next">Siguiente pregunta →</button>`;
    } else if (g.phase === 'done') {
      ({ body, controls } = doneStage(s, g, { title: 'Fin de las parejas' }));
    }
  }

  /* ---------- RETOS EN PAREJA ---------- */
  if (g.mode === 'retos') {
    progress = g.round ? `Reto ${Math.min(g.round, g.totalRounds)} de ${g.totalRounds}` : `${g.totalRounds} retos`;
    if (g.phase === 'intro') {
      const groupsHtml = (g.groups || []).map((grp, i) => `
        <div class="pair-card pop" style="animation-delay:${i * 0.06}s">
          ${grp.map((p) => `${avatarHtml(p, 'avatar--lg')}<span>${esc(p.name)}</span>`).join('<span class="pair-card__x">🤝</span>')}
        </div>`).join('');
      body = `
        <div class="stage-center pop">
          <span class="big-emoji">${meta.emoji}</span>
          <p class="eyebrow">${esc(meta.tag)}</p>
          <h2 class="stage-title">${esc(meta.name)}</h2>
          <p class="stage-lead">Estas son las parejas. Por turnos, una sale a actuar con un reto disparatado mientras el resto mira… y luego vota 🔥 Épico o 😐 Meh desde el móvil.</p>
          <div class="pair-row">${groupsHtml}</div>
          <p class="intro-hint">Sacad los móviles…</p>
        </div>`;
    } else if (g.phase === 'perform') {
      body = `
        <div class="q-head"><span class="tag tag--pink">Reto ${g.round} de ${g.totalRounds}</span><span class="q-count">${g.eligibleCount} ${plural(g.eligibleCount, 'jurado', 'jurados')} esperando</span></div>
        <div class="retos-stage">
          <div class="retos-who pop">
            <p class="eyebrow">Sale a actuar</p>
            <div class="retos-who__people">${(g.group || []).map((p) => `<div class="retos-who__person">${avatarHtml(p, 'avatar--xl')}<span>${esc(p.name)}</span></div>`).join('')}</div>
          </div>
          <div class="retos-challenge pop">
            <span class="big-emoji">🎭</span>
            <p class="eyebrow">Su reto</p>
            <h2 class="q-text q-text--small">${esc(g.challenge || '')}</h2>
          </div>
        </div>`;
      controls = `<div class="controls-hint">Cuando terminen de actuar, abrid la votación del jurado.</div><button class="btn btn--dark" type="button" data-host-action="next">A votar →</button>`;
    } else if (g.phase === 'vote') {
      body = `
        <div class="q-head"><span class="tag tag--pink">Reto ${g.round} de ${g.totalRounds}</span><span class="q-count">¿Épico o Meh?</span></div>
        <div class="retos-who retos-who--compact pop">${(g.group || []).map((p) => `<div class="retos-who__person">${avatarHtml(p, 'avatar--lg')}<span>${esc(p.name)}</span></div>`).join('')}</div>
        <h2 class="q-text q-text--small center">${esc(g.challenge || '')}</h2>
        <div class="wait-line big"><span class="wait-count">✋ <b>${g.votesCount}</b> / ${g.eligibleCount}</span><span>votando en el móvil…</span></div>`;
      controls = `<div class="controls-hint">🔥 Épico = +200 para la pareja · 😐 Meh = +80. El grupo vota en su móvil.</div><button class="btn btn--dark" type="button" data-host-action="next">Revelar votos ⏭</button>`;
    } else if (g.phase === 'reveal' && g.result) {
      const r = g.result;
      body = `
        <div class="q-head"><span class="tag tag--pink">Veredicto del jurado</span><span class="q-count">Reto ${g.round} de ${g.totalRounds}</span></div>
        <div class="retos-verdict ${r.epic ? 'is-epic' : 'is-meh'} pop">
          <span class="retos-verdict__emoji">${r.epic ? '🔥' : '😐'}</span>
          <h2 class="done-title center">${r.epic ? '¡Épico!' : 'Meh…'}</h2>
          <p class="stage-lead center">${r.forced ? 'No quedaba jurado: se da por épico.' : `${r.epicVotes} ${plural(r.epicVotes, 'voto épico', 'votos épicos')} · ${r.mehVotes} ${plural(r.mehVotes, 'meh', 'mehs')}`}</p>
          <div class="gains">${(r.members || []).map((m) => `<span class="gain-chip pop">${avatarHtml(m, 'avatar--xs')}<span>${esc(m.name)}</span><b>+${m.gain}</b></span>`).join('')}</div>
        </div>
        <p class="hint center">Reto: ${esc(g.challenge || '')}</p>`;
      controls = `<div class="controls-hint">Siguiente reto en unos segundos…</div><button class="btn btn--lime" type="button" data-host-action="next">Siguiente reto →</button>`;
    } else if (g.phase === 'done') {
      ({ body, controls } = doneStage(s, g, { title: '¡Grandes artistas!' }));
    }
  }

  /* ---------- Cabecera del escenario ---------- */
  const stageDone = g.phase === 'done' || Boolean(party?.finished);
  els.stageTop.innerHTML = `
    <div class="stage-top__left">
      <span class="mode-pill mode-pill--${meta.color}">${meta.emoji} ${esc(meta.name)}</span>
      ${progress ? `<span class="stage-progress">${esc(progress)}</span>` : ''}
    </div>
    <div class="stage-top__right">
      ${g.endsAt ? `<span class="timer" id="stage-timer"><span class="timer-value">0:00</span></span>` : ''}
      <button class="btn btn--sm btn--ghost" type="button" data-host-action="lobby">${stageDone ? 'Elegir otro modo' : 'Salir al lobby'}</button>
    </div>`;

  els.stageBody.innerHTML = `${party ? renderPartyStrip(party) : ''}${body}`;
  els.stageControls.innerHTML = controls;
  els.stageControls.hidden = !controls;
  els.stageBody.scrollTop = 0;

  if (g.endsAt) timerStop = startTimer($('#stage-timer'), g.endsAt, s.serverNow);
}

/* ---------------------------------------------------------------- Plantillas */

/** Barra superior del Modo Fiesta: prueba actual y plan de pruebas. */
function renderPartyStrip(party) {
  const meta = party.currentMode ? MODE_BY_ID[party.currentMode] : null;
  const chips = party.plan.map((id, i) => {
    const m = MODE_BY_ID[id];
    const cls = party.finished || i < party.step ? 'is-done' : i === party.step ? 'is-now' : '';
    return `<span class="party-chip ${cls}" title="${esc(m?.name || id)}">${m?.emoji || '🎲'}</span>`;
  }).join('');
  return `
    <div class="party-strip">
      <div class="party-strip__left">
        <span class="party-strip__title">🎉 Modo Fiesta</span>
        <span class="party-strip__step">${party.finished
          ? '¡Fiesta completada!'
          : `Prueba ${party.step + 1} de ${party.total}${meta ? ` · ${esc(meta.name)}` : ''}`}</span>
      </div>
      <div class="party-strip__chips">${chips}</div>
    </div>`;
}

/** Botones de fin de prueba en Modo Fiesta. */
function partyControls(party) {
  if (party.finished) {
    return `<button class="btn btn--ghost" type="button" data-host-action="lobby">Elegir otro modo</button><button class="btn btn--lime" type="button" data-host-action="repeat" data-mode="party">🔁 Repetir la fiesta</button>`;
  }
  return `<button class="btn btn--ghost" type="button" data-host-action="lobby">Salir al lobby</button><button class="btn btn--lime" type="button" data-host-action="next">${party.isLast ? '🏁 Terminar la fiesta' : 'Siguiente prueba →'}</button>`;
}

function introHtml(meta, lead, rules) {
  return `
    <div class="stage-center pop">
      <span class="big-emoji">${meta.emoji}</span>
      <p class="eyebrow">${esc(meta.tag)}</p>
      <h2 class="stage-title">${esc(meta.name)}</h2>
      <p class="stage-lead">${esc(lead)}</p>
      <div class="rule-row">${rules.map((r) => `<span class="tag tag--${meta.color}">${esc(r)}</span>`).join('')}</div>
      <p class="intro-hint">Sacad los móviles…</p>
    </div>`;
}

function gainsHtml(list) {
  const good = (list || []).filter((x) => x && x.points > 0);
  if (!good.length) return '';
  return `<div class="gains">${good.map((x) => `<span class="gain-chip pop">${avatarHtml(x, 'avatar--xs')}<span>${esc(x.name)}</span><b>+${x.points}</b></span>`).join('')}</div>`;
}

function tallyHtml(tally, topIds = [], limit = 99) {
  if (!tally.length) {
    return `<div class="tally tally--empty"><span class="big-emoji">🤷</span><p>Esta vez no votó nadie. ¡Misterio!</p></div>`;
  }
  const max = Math.max(1, ...tally.map((t) => t.votes));
  return `<div class="tally">${tally.slice(0, limit).map((t, i) => `
    <div class="tally-row ${topIds.includes(t.id) ? 'is-top' : ''} pop" style="animation-delay:${i * 0.06}s">
      ${avatarHtml(t, 'avatar--lg')}
      <div class="tally-row__main">
        <div class="tally-row__name">${esc(t.name)} ${topIds.includes(t.id) ? '<span class="tag tag--pink">la mayoría</span>' : ''}</div>
        <div class="tally-row__bar"><span style="width:${t.votes > 0 ? Math.max(6, Math.round((t.votes / max) * 100)) : 0}%"></span></div>
      </div>
      <div class="tally-row__num"><b>${t.votes}</b><small>${plural(t.votes, 'voto', 'votos')}</small></div>
    </div>`).join('')}</div>`;
}

function sidoSummaryHtml(results) {
  if (!results.length) return '';
  const best = results[0]?.caught ?? 0;
  return `<div class="sido-results">${results.map((r) => `
    <div class="sido-result pop ${r.caught === best ? 'is-best' : ''}">
      ${avatarHtml(r, 'avatar--lg')}
      <div class="sido-result__info">
        <div class="sido-result__name">${esc(r.name)} ${r.caught === best ? '<span class="tag tag--lime">el más escurridizo</span>' : ''}</div>
        <div class="sido-result__desc">${r.escaped ? 'Nadie le pilló 🫥' : `Le pillaron ${r.caught} ${plural(r.caught, 'vez', 'veces')} 🎯`}</div>
      </div>
    </div>`).join('')}</div>`;
}

/** Escenario de fin de partida: título, nota, extra y clasificación acumulada. */
function doneStage(s, g, { title, note = '', extra = '' }) {
  const meta = MODE_BY_ID[g.mode];
  const party = s.party || null;
  if (party) {
    if (party.finished) {
      title = '🏆 Fin de la fiesta';
      note = 'Siete pruebas, una sola cuadrilla. Esta es la clasificación final de la fiesta.';
    } else {
      const nextMeta = MODE_BY_ID[party.plan[party.step + 1]];
      note = note || `Prueba ${party.step + 1} de ${party.total} superada.${nextMeta ? ` Siguiente: ${nextMeta.emoji} ${nextMeta.name}.` : ''}`;
    }
  }
  const sorted = sortByScore(s.players);
  const top = sorted.slice(0, 3);
  const hasScores = (top[0]?.score || 0) > 0;

  const body = `
    <div class="done-wrap pop">
      <p class="eyebrow center">${party ? '🎉 Modo Fiesta' : `${meta.emoji} ${esc(meta.name)}`} · fin</p>
      <h2 class="done-title center">${esc(title)}</h2>
      ${note ? `<p class="stage-lead center">${esc(note)}</p>` : ''}
      ${extra}
      ${hasScores ? `
        <div class="podium">
          ${[1, 0, 2].map((pos) => {
            const p = top[pos];
            if (!p) return '';
            return `<div class="podium__spot podium__spot--${pos + 1} pop">
              <span class="podium__medal">${['🥇', '🥈', '🥉'][pos]}</span>
              ${avatarHtml(p, 'avatar--xl')}
              <div class="podium__name">${esc(p.name)}</div>
              <div class="podium__score">${p.score} pts</div>
              <div class="podium__base">${pos + 1}º</div>
            </div>`;
          }).join('')}
        </div>
        <div class="score-list">
          ${sorted.map((p, i) => `<div class="score-row ${i < 3 ? 'is-top' : ''}"><span class="score-row__pos">${i + 1}</span>${avatarHtml(p, 'avatar--sm')}<span class="score-row__name">${esc(p.name)}</span><b>${p.score}</b></div>`).join('')}
        </div>` : `<div class="stage-center"><span class="big-emoji">🤗</span><p class="stage-lead">Nadie ha puntuado todavía. Lo importante es lo que habéis descubierto.</p></div>`}
    </div>`;

  const controls = party
    ? partyControls(party)
    : `
    <button class="btn btn--ghost" type="button" data-host-action="lobby">Elegir otro modo</button>
    <button class="btn btn--lime" type="button" data-host-action="repeat" data-mode="${g.mode}">🔁 Repetir ${esc(meta.name)}</button>`;

  return { body, controls };
}

/* ---------------------------------------------------------------- Modal de invitación */

function openInviteModal() {
  if (!current) return;
  $('#qr-modal-img').src = current.qr;
  $('#qr-modal-code').textContent = current.code;
  $('#qr-modal-url').textContent = current.joinUrl;
  els.qrModal.hidden = false;
}

function closeInviteModal() {
  els.qrModal.hidden = true;
}

async function copyJoinUrl() {
  if (!current?.joinUrl) return;
  const ok = await copyText(current.joinUrl);
  toast(ok ? 'Enlace copiado ✔' : 'No se pudo copiar. Cópialo a mano.', ok ? '' : 'error');
}

/* ---------------------------------------------------------------- Overlay */

function showOverlay(emoji, title, text, btnLabel = '', onClick = null) {
  $('#overlay-emoji').textContent = emoji;
  $('#overlay-title').textContent = title;
  $('#overlay-text').textContent = text;
  const btn = $('#overlay-btn');
  btn.hidden = !btnLabel;
  btn.textContent = btnLabel;
  btn.onclick = onClick;
  els.overlay.hidden = false;
}

function hideOverlay() {
  els.overlay.hidden = true;
}
