// Prueba de humo de servidor: recorre todos los modos (y el Modo Fiesta) con anfitrión y jugadores.
// Uso: npm test   (arranca su propio servidor en el puerto 3199)

import { spawn } from 'node:child_process';
import { io } from 'socket.io-client';
import assert from 'node:assert/strict';

const PORT = 3199;
const URL = `http://localhost:${PORT}`;
const PNG_1X1 = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';

const child = spawn(process.execPath, ['server.js'], {
  env: { ...process.env, PORT: String(PORT) },
  stdio: ['ignore', 'pipe', 'pipe']
});
let serverLog = '';
child.stdout.on('data', (d) => { serverLog += d; });
child.stderr.on('data', (d) => { serverLog += d; });

const cleanup = () => { try { child.kill(); } catch {} };
process.on('exit', cleanup);

async function waitForServer() {
  for (let i = 0; i < 60; i++) {
    try {
      const r = await fetch(`${URL}/healthz`);
      if (r.ok) return;
    } catch {}
    await new Promise((r) => setTimeout(r, 150));
  }
  throw new Error('El servidor no arrancó:\n' + serverLog);
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function connect() {
  return new Promise((resolve, reject) => {
    const s = io(URL, { transports: ['websocket'] });
    s.on('connect', () => resolve(s));
    s.on('connect_error', reject);
  });
}

/** Espera al próximo host:state que cumpla el predicado. */
function waitHost(host, predicate, label, timeout = 30000) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      host.off('host:state', onState);
      reject(new Error(`Timeout esperando: ${label}`));
    }, timeout);
    const onState = (state) => {
      if (!predicate(state)) return;
      clearTimeout(timer);
      host.off('host:state', onState);
      resolve(state);
    };
    host.on('host:state', onState);
  });
}

function emitAck(socket, event, payload) {
  return new Promise((resolve, reject) => {
    socket.timeout(8000).emit(event, payload, (err, res) => {
      if (err) reject(err);
      else resolve(res);
    });
  });
}

async function main() {
  await waitForServer();
  console.log('✓ servidor arriba');

  // ---------- Sala y jugadores ----------
  const host = await connect();
  const joinedP = new Promise((resolve) => host.once('host:joined', resolve));
  host.emit('host:create', { origin: URL });
  const joined = await joinedP;
  assert.match(joined.code, /^[A-Z0-9]{4}$/);
  assert.ok(joined.joinUrl.endsWith(`/play?room=${joined.code}`));
  assert.ok(joined.qr.startsWith('data:image/png;base64,'));
  console.log(`✓ sala creada (${joined.code}) con QR`);

  const p1 = await connect();
  const p2 = await connect();
  const r1 = await emitAck(p1, 'lobby:join', { code: joined.code, playerId: 'player-uno-0001', name: 'Lucía' });
  const r2 = await emitAck(p2, 'lobby:join', { code: joined.code, playerId: 'player-dos-0002', name: 'Marc' });
  assert.ok(r1.ok && r2.ok, 'los jugadores entran al lobby');
  assert.equal(r1.you.name, 'Lucía');
  const [id1, id2] = [r1.you.id, r2.you.id];

  const bad = await emitAck(p1, 'lobby:join', { code: 'ZZZZ', playerId: 'player-tres-0003', name: 'Nadie' });
  assert.equal(bad.ok, false, 'código inexistente rechazado');
  console.log('✓ dos jugadores dentro y código inválido rechazado');

  // ---------- 1. EL SABER ES PODER ----------
  let stP = waitHost(host, (s) => s.game?.mode === 'saber' && s.game.phase === 'question', 'saber pregunta');
  host.emit('host:start', { mode: 'saber' });
  let s = await stP;
  assert.equal(s.game.question.options.length, 4);
  // Nadie sabe cuál es la correcta desde el cliente, así que respondemos distinto en cada ronda.
  p1.emit('game:action', { type: 'answer', index: 0 });
  p2.emit('game:action', { type: 'answer', index: 1 });
  s = await waitHost(host, (x) => x.game?.mode === 'saber' && x.game.phase === 'reveal', 'saber reveal');
  assert.equal(s.game.counts.reduce((a, b) => a + b, 0), 2, 'se cuentan las dos respuestas');
  assert.ok(typeof s.game.why === 'string' && s.game.why.length > 5);
  // El anfitrión puede saltar al final en bucle
  for (let i = 0; i < 30; i++) {
    if (s.game.phase === 'done') break;
    const next = waitHost(host, (x) => x.game?.mode === 'saber', 'saber avance', 15000);
    host.emit('host:action', { type: 'next' });
    s = await next;
    if (s.game.phase === 'question') {
      p1.emit('game:action', { type: 'answer', index: s.game.round % 4 });
      p2.emit('game:action', { type: 'answer', index: (s.game.round + 1) % 4 });
    }
  }
  assert.equal(s.game.phase, 'done');
  const totalScore = s.players.reduce((a, p) => a + p.score, 0);
  assert.ok(Number.isFinite(totalScore) && totalScore >= 0, 'las puntuaciones del trivial son válidas');
  console.log(`✓ El Saber es Poder (puntuación acumulada: ${totalScore})`);

  // ---------- 2. ¿QUIÉN ES MÁS...? ----------
  host.emit('host:lobby');
  await waitHost(host, (x) => x.game === null && x.players.length === 2, 'vuelta al lobby');
  stP = waitHost(host, (x) => x.game?.mode === 'quien' && x.game.phase === 'vote', 'quien voto');
  host.emit('host:start', { mode: 'quien' });
  s = await stP;
  assert.match(s.game.prompt, /^¿Quién es más probable que /);
  p1.emit('game:action', { type: 'vote', targetId: id1 }); // voto inválido: a sí misma
  p1.emit('game:action', { type: 'vote', targetId: id2 });
  p2.emit('game:action', { type: 'vote', targetId: id1 });
  s = await waitHost(host, (x) => x.game?.mode === 'quien' && x.game.phase === 'reveal', 'quien reveal');
  assert.equal(s.game.votesCount, 2);
  assert.equal(s.game.tally.length, 2);
  assert.equal(s.game.tally.reduce((a, t) => a + t.votes, 0), 2, 'el voto a uno mismo no cuenta');
  assert.equal(s.game.topIds.length, 2, 'empate a un voto');
  console.log('✓ ¿Quién es más...? (votos y empate)');

  // ---------- 3. ¿HAS SIDO TÚ? ----------
  host.emit('host:lobby');
  await waitHost(host, (x) => x.game === null, 'lobby');
  stP = waitHost(host, (x) => x.game?.mode === 'sido' && x.game.phase === 'write', 'sido escribir');
  host.emit('host:start', { mode: 'sido' });
  s = await stP;
  p1.emit('game:action', { type: 'submit', text: 'Una vez me hice pasar por el repartidor para entrar a una fiesta.' });
  p2.emit('game:action', { type: 'submit', text: 'Confesé un crimen que no cometí para que me creyeran interesante.' });
  s = await waitHost(host, (x) => x.game?.mode === 'sido' && x.game.phase === 'guess', 'sido adivinar');
  assert.equal(s.game.total, 2, 'dos confesiones');
  assert.equal(typeof s.game.entryText, 'string');
  p1.emit('game:action', { type: 'guess', targetId: id2 });
  p2.emit('game:action', { type: 'guess', targetId: id1 });
  s = await waitHost(host, (x) => x.game?.mode === 'sido' && x.game.phase === 'reveal', 'sido reveal 1');
  assert.ok(s.game.reveal && s.game.reveal.authorId, 'se revela el autor');
  const nextP = waitHost(host, (x) => x.game?.mode === 'sido' && (x.game.phase === 'guess' || x.game.phase === 'done'), 'sido siguiente');
  host.emit('host:action', { type: 'next' });
  s = await nextP;
  if (s.game.phase === 'guess') {
    p1.emit('game:action', { type: 'guess', targetId: id2 });
    p2.emit('game:action', { type: 'guess', targetId: id1 });
    s = await waitHost(host, (x) => x.game?.mode === 'sido' && x.game.phase === 'reveal', 'sido reveal 2');
    const doneP = waitHost(host, (x) => x.game?.mode === 'sido' && x.game.phase === 'done', 'sido done');
    host.emit('host:action', { type: 'next' });
    s = await doneP;
  }
  assert.equal(s.game.phase, 'done');
  assert.equal(s.game.results.length, 2);
  console.log('✓ ¿Has sido tú? (confesiones anónimas, revelación y resumen)');

  // ---------- 4. PREGUNTAS PARA CONOCERSE ----------
  host.emit('host:lobby');
  await waitHost(host, (x) => x.game === null, 'lobby');
  stP = waitHost(host, (x) => x.game?.mode === 'conocer' && x.game.phase === 'turn', 'conocer turno');
  host.emit('host:start', { mode: 'conocer' });
  s = await stP;
  let guard = 0;
  while (s.game.phase !== 'done' && guard++ < 20) {
    const turnPlayer = s.game.currentPlayer.id === id1 ? p1 : p2;
    const nextP = waitHost(host, (x) => x.game?.mode === 'conocer', 'conocer avance', 12000);
    turnPlayer.emit('game:action', { type: 'done' });
    s = await nextP;
    // esperar a que el siguiente turno tenga jugador asignado
    if (s.game.phase === 'turn') assert.ok(s.game.currentPlayer && s.game.prompt);
  }
  assert.equal(s.game.phase, 'done', 'la charla termina tras todas las vueltas');
  console.log('✓ Preguntas para conocerse (turnos rotan y termina)');

  // ---------- 5. DIBUJA LA FOTO ----------
  host.emit('host:lobby');
  await waitHost(host, (x) => x.game === null, 'lobby');
  stP = waitHost(host, (x) => x.game?.mode === 'foto' && x.game.phase === 'selfie', 'foto selfie');
  host.emit('host:start', { mode: 'foto' });
  s = await stP;
  p1.emit('game:action', { type: 'photo', data: PNG_1X1 });
  p2.emit('game:action', { type: 'photo', data: PNG_1X1 });
  s = await waitHost(host, (x) => x.game?.mode === 'foto' && x.game.phase === 'draw', 'foto dibujar');
  assert.equal(s.game.total, 2);
  // cada jugador recibe la foto del otro (comprobar en su player:state)
  const p1State = await new Promise((resolve) => { p1.once('player:state', resolve); p1.emit('game:action', { type: 'drawing', data: PNG_1X1 }); });
  assert.ok(p1State.game.targetOwner && p1State.game.targetOwner.id === id2, 'nadie dibuja sobre su propia foto');
  p2.emit('game:action', { type: 'drawing', data: PNG_1X1 });
  s = await waitHost(host, (x) => x.game?.mode === 'foto' && x.game.phase === 'vote', 'foto votar');
  assert.equal(s.game.drawings.length, 2);
  p1.emit('game:action', { type: 'vote', targetId: id1 }); // su propio dibujo: no vale
  p1.emit('game:action', { type: 'vote', targetId: id2 });
  p2.emit('game:action', { type: 'vote', targetId: id1 });
  s = await waitHost(host, (x) => x.game?.mode === 'foto' && x.game.phase === 'reveal', 'foto veredicto');
  assert.equal(s.game.results.length, 2);
  assert.equal(s.game.results.reduce((a, r) => a + r.votes, 0), 2, 'el voto propio no cuenta');
  // las imágenes se sirven por HTTP
  const img = await fetch(`${URL}${s.game.results[0].url}`);
  assert.equal(img.status, 200);
  assert.equal(img.headers.get('content-type'), 'image/png');
  console.log('✓ Dibuja la foto (reparto en círculo, sin autovoto, imágenes servidas)');

  // ---------- 6. YO NUNCA + RETOS EN PAREJA + PAREJA PERFECTA + MODO FIESTA ----------
  host.emit('host:lobby');
  await waitHost(host, (x) => x.game === null, 'lobby');
  const settingsP = waitHost(host, (x) => x.settings.rounds === 3 && x.game === null, 'rondas a 3');
  host.emit('host:settings', { rounds: 3 });
  await settingsP;

  // Tercer jugador para probar parejas, votaciones y tríos.
  const p3 = await connect();
  const r3 = await emitAck(p3, 'lobby:join', { code: joined.code, playerId: 'player-tres-0003', name: 'Nora' });
  assert.ok(r3.ok, 'tercer jugador dentro');
  const id3 = r3.you.id;
  const players = [
    { id: id1, name: 'Lucía', socket: p1 },
    { id: id2, name: 'Marc', socket: p2 },
    { id: id3, name: 'Nora', socket: p3 }
  ];

  // --- Yo nunca ---
  stP = waitHost(host, (x) => x.game?.mode === 'nunca' && x.game.phase === 'vote', 'nunca voto', 15000);
  host.emit('host:start', { mode: 'nunca' });
  s = await stP;
  assert.match(s.game.prompt, /^Yo nunca/);
  let revP = waitHost(host, (x) => x.game?.mode === 'nunca' && x.game.phase === 'reveal' && x.game.round === 1, 'nunca reveal 1', 12000);
  p1.emit('game:action', { type: 'vote', choice: 'si' });
  p2.emit('game:action', { type: 'vote', choice: 'nunca' });
  p3.emit('game:action', { type: 'vote', choice: 'si' });
  s = await revP;
  assert.equal(s.game.result.majority, 'si');
  assert.equal(s.game.result.siCount, 2);
  assert.equal(s.game.result.nuncaCount, 1);
  assert.ok(s.game.result.si.every((p) => p.gain === 120), 'la mayoría suma +120');
  assert.equal(s.game.result.nunca[0].gain, 0, 'la minoría sin premio cuando gana el sí');
  guard = 0;
  while (s.game.phase !== 'done' && guard++ < 12) {
    const r = s.game.round;
    if (s.game.phase === 'vote') {
      const rev = waitHost(host, (x) => x.game?.mode === 'nunca' && x.game.phase === 'reveal' && x.game.round === r, 'nunca reveal', 12000);
      p1.emit('game:action', { type: 'vote', choice: 'nunca' });
      p2.emit('game:action', { type: 'vote', choice: 'nunca' });
      p3.emit('game:action', { type: 'vote', choice: 'si' });
      s = await rev;
      if (s.game.phase === 'reveal' && s.game.result) {
        assert.equal(s.game.result.majority, 'nunca');
        assert.ok(s.game.result.nunca.every((p) => p.gain === 120), 'mayoría nunca +120');
        assert.ok(s.game.result.si.every((p) => p.gain === 80), 'valiente del sí +80');
      }
    } else if (s.game.phase === 'reveal') {
      const next = waitHost(host, (x) => x.game?.mode === 'nunca' && (x.game.phase === 'done' || (x.game.phase === 'vote' && x.game.round === r + 1)), 'nunca siguiente', 12000);
      host.emit('host:action', { type: 'next' });
      s = await next;
    }
  }
  assert.equal(s.game.phase, 'done');
  console.log('✓ Yo nunca (mayoría, minoría valiente y fin de rondas)');

  // --- Retos en pareja ---
  host.emit('host:lobby');
  await waitHost(host, (x) => x.game === null, 'lobby');
  stP = waitHost(host, (x) => x.game?.mode === 'retos' && x.game.phase === 'perform', 'retos actuar', 15000);
  host.emit('host:start', { mode: 'retos' });
  s = await stP;
  assert.equal(s.game.totalRounds, 2, '3 jugadores → pareja + trío… dos grupos');
  assert.deepEqual(s.game.groups.map((g) => g.length).sort(), [1, 2]);
  assert.ok(s.game.group.length >= 1 && typeof s.game.challenge === 'string');
  let retosRounds = 0;
  while (s.game.phase !== 'done' && guard++ < 20) {
    if (s.game.phase === 'perform') {
      const r = s.game.round;
      const p = waitHost(host, (x) => x.game?.mode === 'retos' && x.game.round === r && (x.game.phase === 'vote' || x.game.phase === 'reveal'), 'retos votar', 10000);
      host.emit('host:action', { type: 'next' });
      s = await p;
    } else if (s.game.phase === 'vote') {
      const r = s.game.round;
      const groupIds = s.game.group.map((p) => p.id);
      const voters = players.filter((pl) => !groupIds.includes(pl.id));
      const rev = waitHost(host, (x) => x.game?.mode === 'retos' && x.game.phase === 'reveal' && x.game.round === r, 'retos reveal', 10000);
      const wantEpic = retosRounds % 2 === 0;
      for (const v of voters) v.socket.emit('game:action', { type: 'vote', choice: wantEpic ? 'epic' : 'meh' });
      s = await rev;
      assert.equal(s.game.result.epic, wantEpic);
      assert.ok(s.game.result.members.every((m) => m.gain === (wantEpic ? 200 : 80)), 'puntos de reto');
      retosRounds += 1;
    } else if (s.game.phase === 'reveal') {
      const r = s.game.round;
      const next = waitHost(host, (x) => x.game?.mode === 'retos' && ((x.game.phase === 'perform' && x.game.round === r + 1) || x.game.phase === 'done'), 'retos siguiente', 10000);
      host.emit('host:action', { type: 'next' });
      s = await next;
    }
  }
  assert.equal(s.game.phase, 'done');
  assert.equal(retosRounds, 2, 'cada grupo actúa una vez');
  console.log('✓ Retos en pareja (grupos, votación épico/meh y puntos)');

  // --- Pareja perfecta ---
  host.emit('host:lobby');
  await waitHost(host, (x) => x.game === null, 'lobby');
  stP = waitHost(host, (x) => x.game?.mode === 'parejas' && x.game.phase === 'answer', 'parejas responder', 15000);
  host.emit('host:start', { mode: 'parejas' });
  s = await stP;
  assert.equal(s.game.totalRounds, 3);
  assert.equal(s.game.groups.length, 2);
  while (s.game.phase !== 'done' && guard++ < 20) {
    const r = s.game.round;
    if (s.game.phase === 'answer') {
      const rev = waitHost(host, (x) => x.game?.mode === 'parejas' && x.game.phase === 'reveal' && x.game.round === r, 'parejas reveal', 10000);
      p1.emit('game:action', { type: 'answer', choice: 'a' });
      p2.emit('game:action', { type: 'answer', choice: 'a' });
      p3.emit('game:action', { type: 'answer', choice: 'b' });
      s = await rev;
      let matchCount = 0;
      for (const res of s.game.result.results) {
        for (const g of res.guessers) {
          assert.equal(g.match, Boolean(res.subjectAnswer && g.answer === res.subjectAnswer), 'coincidencia bien calculada');
          assert.equal(g.gain, g.match ? 150 : 0, 'acierto +150');
          if (g.match) matchCount += 1;
        }
        assert.equal(res.subjectGain, 150 * res.guessers.filter((g) => g.match).length, 'la pareja suma por cada acierto');
      }
      assert.equal(s.game.result.matches, matchCount);
    } else if (s.game.phase === 'reveal') {
      const next = waitHost(host, (x) => x.game?.mode === 'parejas' && ((x.game.phase === 'answer' && x.game.round === r + 1) || x.game.phase === 'done'), 'parejas siguiente', 10000);
      host.emit('host:action', { type: 'next' });
      s = await next;
    }
  }
  assert.equal(s.game.phase, 'done');
  console.log('✓ Pareja perfecta (parejas al azar, aciertos +150 y roles rotando)');

  // --- Modo Fiesta: recorre las 7 pruebas con el anfitrión ---
  host.emit('host:lobby');
  await waitHost(host, (x) => x.game === null && x.party === null, 'lobby');
  stP = waitHost(host, (x) => x.party?.step === 0 && x.game?.mode === 'saber' && x.game.phase === 'question', 'fiesta empieza', 20000);
  host.emit('host:start', { mode: 'party' });
  s = await stP;
  assert.deepEqual(s.party.plan, ['saber', 'quien', 'nunca', 'sido', 'parejas', 'retos', 'foto']);
  assert.equal(s.party.total, 7);
  const visitedModes = [];
  guard = 0;
  while (!s.party.finished && guard++ < 200) {
    const g = s.game;
    const step = s.party.step;
    if (!visitedModes.includes(g.mode)) visitedModes.push(g.mode);
    const mode = g.mode;
    const phase = g.phase;
    const mark = g.round ?? g.index ?? '';

    if (mode === 'sido' && phase === 'write') {
      for (const pl of players) pl.socket.emit('game:action', { type: 'submit', text: `Confesión de ${pl.name} para la fiesta.` });
      s = await waitHost(host, (x) => x.party?.step === step && x.game?.mode === 'sido' && x.game.phase === 'guess', 'fiesta sido guess', 15000);
      continue;
    }
    if (mode === 'foto' && phase === 'selfie') {
      for (const pl of players) pl.socket.emit('game:action', { type: 'photo', data: PNG_1X1 });
      s = await waitHost(host, (x) => x.party?.step === step && x.game?.mode === 'foto' && x.game.phase === 'draw', 'fiesta foto draw', 15000);
      continue;
    }
    if (mode === 'foto' && phase === 'draw') {
      for (const pl of players) pl.socket.emit('game:action', { type: 'drawing', data: PNG_1X1 });
      s = await waitHost(host, (x) => x.party?.step === step && x.game?.mode === 'foto' && x.game.phase === 'vote', 'fiesta foto vote', 15000);
      continue;
    }

    const moved = (x) => {
      if (x.party?.finished) return true;
      if (!x.party || x.party.step !== step) return true;
      const gg = x.game;
      if (!gg || gg.mode !== mode || gg.phase !== phase) return true;
      return (gg.round ?? gg.index ?? '') !== mark;
    };
    const nextState = waitHost(host, moved, `fiesta ${mode} ${phase}`, 15000);
    host.emit('host:action', { type: 'next' });
    s = await nextState;
  }
  assert.equal(s.party.finished, true, 'la fiesta termina tras las 7 pruebas');
  assert.equal(s.party.step, 7);
  assert.deepEqual(visitedModes, ['saber', 'quien', 'nunca', 'sido', 'parejas', 'retos', 'foto']);
  const totalPartyScore = s.players.reduce((a, p) => a + p.score, 0);
  assert.ok(totalPartyScore > 0, 'hay puntuación acumulada de la fiesta');
  // Salir al lobby limpia la fiesta
  host.emit('host:lobby');
  await waitHost(host, (x) => x.game === null && x.party === null, 'lobby tras fiesta');
  console.log(`✓ Modo Fiesta (7 pruebas encadenadas, puntuación acumulada: ${totalPartyScore})`);

  // ---------- Ajustes y reenganche ----------
  host.emit('host:lobby');
  await waitHost(host, (x) => x.game === null, 'lobby');
  const spicyP = waitHost(host, (x) => x.settings.spicy === 'atrevido' && x.settings.rounds === 5, 'ajustes');
  host.emit('host:settings', { spicy: 'atrevido', rounds: 5 });
  await spicyP;
  // reconectar al jugador 1 conservando su nombre
  p1.close();
  await sleep(80);
  const p1b = await connect();
  const rejoin = await emitAck(p1b, 'lobby:join', { code: joined.code, playerId: id1, name: 'Lucía' });
  assert.equal(rejoin.ok, true, 'reconexión permitida');
  assert.equal(rejoin.you.name, 'Lucía');
  // cerrar sala
  const closedP = new Promise((resolve) => p2.once('room:closed', resolve));
  host.emit('host:close');
  await closedP;
  console.log('✓ ajustes, reconexión y cierre de sala');

  host.close(); p1b.close(); p2.close(); p3.close();
  console.log('\nTODO OK 🎉');
}

main()
  .then(() => { cleanup(); process.exit(0); })
  .catch((err) => {
    console.error('\nFALLO:', err.message);
    if (serverLog) console.error('\n--- log del servidor ---\n' + serverLog);
    cleanup();
    process.exit(1);
  });
