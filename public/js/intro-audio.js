// Introducciones de audio de LA PREVIA.
// Usa la voz del navegador (speechSynthesis) para narrar cada modo y unos jingles
// cortos con Web Audio. Solo lo usa la pantalla del anfitrión.

const INTROS = {
  frase: 'Termina la frase. Completadla en el móvil y votad la más ingeniosa.',
  mimica: 'Mímica, tabú y cine. Quien actúa mira su móvil. El resto, a adivinar.',
  party: '¡Bienvenidos a La Isla de la Previa! Tirad el dado, avanzad por el tablero y jugad la prueba de cada casilla. ¡Que empiece la fiesta!',
  saber: 'El Saber es Poder. Preguntas de cultura general y respuestas a toda velocidad. Cuanto antes contestes, más puntos.',
  quien: '¿Quién es más? Votad en secreto a quién señala el grupo. Las mayorías puntúan y las sorpresas están aseguradas.',
  sido: '¿Has sido tú? Confesiones anónimas sobre el tema de la ronda. Escribid, leed y adivinad quién es el autor.',
  nunca: 'Yo nunca. Cada frase se responde en secreto con un yo sí o un yo nunca. La mayoría suma y los valientes cobran extra.',
  parejas: 'Pareja perfecta. Parejas al azar: uno elige y el otro intenta adivinar qué elegiría. Demostrad cuánto os conocéis.',
  retos: 'Retos en pareja. Salid a actuar con un reto disparatado y el resto votará épico o meh. Dadlo todo.',
  impostor: 'El impostor. Todos conocen la palabra secreta menos uno. Dad pistas, disimulad y descubrid al infiltrado.',
  mentira: 'Mentira piadosa. Inventad una respuesta falsa que suene creíble y votad cuál es la verdad. Los faroles valen puntos.',
  reflejos: 'Duelo de reflejos. Esperad la señal y tocad lo más rápido posible. El que se precipite se queda sin puntos.',
  conocer: 'Preguntas para conocerse. Sin puntos y sin prisa: hablad, escuchad y descubrid algo nuevo de los demás.',
  foto: 'Dibuja la foto. Primero una selfie con reto y filtro, después intervenid la foto de otra persona. El grupo vota la obra maestra.'
};

let muted = false;
let audioCtx = null;
let voicePrimed = false;

try {
  muted = localStorage.getItem('laprevia:muted') === '1';
} catch {
  muted = false;
}

export function isMuted() {
  return muted;
}

export function setMuted(next) {
  muted = Boolean(next);
  try {
    localStorage.setItem('laprevia:muted', muted ? '1' : '0');
  } catch {
    /* sin almacenamiento, no pasa nada */
  }
  if (muted) stopIntro();
}

export function toggleMuted() {
  setMuted(!muted);
  return muted;
}

export function stopIntro() {
  try {
    window.speechSynthesis?.cancel();
  } catch {
    /* navegador sin voz */
  }
}

function getCtx() {
  if (!audioCtx) {
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return null;
    audioCtx = new Ctor();
  }
  if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
  return audioCtx;
}

/** Desbloquea el audio tras el primer gesto del usuario (crear/empezar). */
export function primeAudio() {
  getCtx();
  if (voicePrimed) return;
  const synth = window.speechSynthesis;
  if (!synth) return;
  voicePrimed = true;
  // Un utterance vacío ayuda a habilitar la voz en algunos navegadores móviles.
  try {
    const u = new SpeechSynthesisUtterance(' ');
    u.volume = 0;
    synth.speak(u);
    synth.getVoices();
  } catch {
    /* nada */
  }
}

function jingle() {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.value = freq;
    const start = now + i * 0.09;
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(0.16, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.26);
    osc.connect(gain).connect(ctx.destination);
    osc.start(start);
    osc.stop(start + 0.3);
  });
}

function pickVoice() {
  const synth = window.speechSynthesis;
  if (!synth) return null;
  const voices = synth.getVoices();
  if (!voices.length) return null;
  return voices.find((v) => /^es[-_]ES/i.test(v.lang))
    || voices.find((v) => /^es[-_]MX/i.test(v.lang))
    || voices.find((v) => /^es/i.test(v.lang))
    || null;
}

function speak(text) {
  const synth = window.speechSynthesis;
  if (!synth) return;
  try {
    synth.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'es-ES';
    utter.rate = 1.02;
    utter.pitch = 1.05;
    utter.volume = 1;
    const voice = pickVoice();
    if (voice) utter.voice = voice;
    synth.speak(utter);
  } catch {
    /* sin voz disponible */
  }
}

/**
 * Narra la introducción de un modo.
 * @param {string} modeId
 * @param {{ force?: boolean }} options
 * @returns {boolean} true si se ha lanzado la intro.
 */
export function announceMode(modeId, { force = false } = {}) {
  if (modeId) return; // ahora las intros usan voz grabada (splash.js y el presentador)
  if (muted) return false;
  const text = INTROS[modeId];
  if (!text) return false;
  primeAudio();
  jingle();
  // Pequeña pausa para que el jingle no pise la voz.
  window.setTimeout(() => {
    if (!muted) speak(text);
  }, force ? 420 : 300);
  return true;
}

/** Voz corta para anuncios sueltos (dado, final, etc.). */
export function announce(text) {
  if (muted || !text) return;
  primeAudio();
  speak(text);
}
