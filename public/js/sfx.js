// Efectos y música generados con WebAudio (originales, sin archivos ni derechos de nadie).
import { isMuted } from './intro-audio.js';

let ctx = null;
const ac = () => (ctx ||= new AudioContext());

function tone(freq, ms, { type = 'triangle', vol = 0.14, to = null, delay = 0 } = {}) {
  const a = ac();
  const t = a.currentTime + delay / 1000;
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (to) o.frequency.exponentialRampToValueAtTime(to, t + ms / 1000);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + ms / 1000);
  o.connect(g).connect(a.destination);
  o.start(t);
  o.stop(t + ms / 1000);
}

function noise(ms, { vol = 0.2, freq = 900, delay = 0 } = {}) {
  const a = ac();
  const t = a.currentTime + delay / 1000;
  const buf = a.createBuffer(1, Math.ceil(a.sampleRate * ms / 1000), a.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const s = a.createBufferSource();
  s.buffer = buf;
  const f = a.createBiquadFilter();
  f.type = 'lowpass';
  f.frequency.value = freq;
  const g = a.createGain();
  g.gain.value = vol;
  s.connect(f).connect(g).connect(a.destination);
  s.start(t);
}

const FX = {
  hop: (n = 0) => tone(330 + (n % 8) * 45, 110, { to: 660 + (n % 8) * 60 }),
  dice: () => { noise(45, { vol: 0.3, freq: 2500 }); tone(180 + Math.random() * 90, 40, { type: 'square', vol: 0.06 }); },
  good: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 180, { delay: i * 90 })),
  bad: () => [392, 330, 262, 196].forEach((f, i) => tone(f, 260, { type: 'sawtooth', vol: 0.09, delay: i * 160 })),
  boing: () => tone(160, 420, { to: 720, type: 'sine', vol: 0.2 }),
  slip: () => tone(900, 600, { to: 120, type: 'sine', vol: 0.18 }),
  boom: () => { noise(1400, { vol: 0.6, freq: 260 }); tone(90, 900, { to: 35, type: 'sine', vol: 0.4 }); },
  splash: () => noise(600, { vol: 0.25, freq: 1800 }),
  squawk: () => { tone(900, 90, { to: 1500, type: 'sawtooth', vol: 0.07 }); tone(1200, 130, { to: 700, type: 'sawtooth', vol: 0.07, delay: 100 }); },
  horn: () => [0, 180, 360].forEach((d) => tone(466, 150, { type: 'square', vol: 0.07, delay: d })),
  win: () => [523, 523, 523, 659, 784, 659, 1047].forEach((f, i) => tone(f, 240, { type: 'square', vol: 0.08, delay: i * 150 }))
};

export function sfx(name, arg) {
  if (isMuted()) return;
  try { FX[name]?.(arg); } catch { /* sin audio */ }
}

// Música isleña. El compás sale del reloj, así los móviles y la tele van a la vez.
let timer = 0;
const BAR = 1500;
const CHORDS = [[262, 330, 392], [349, 440, 523], [392, 494, 587], [349, 440, 523]];
export const unlockAudio = () => ac().resume().catch(() => {});

export function music(isVisible, volume = 1) {
  if (timer) return;
  const play = () => {
    if (!isVisible()) { timer = 0; return; }
    timer = setTimeout(play, BAR - (Date.now() % BAR) + 5);
    if (isMuted() || document.hidden || ac().state !== 'running') return;
    const bar = Math.floor(Date.now() / BAR);
    const chord = CHORDS[bar % CHORDS.length];
    const note = (freq, ms, vol, delay = 0) => tone(freq, ms, { type: 'sine', vol: vol * volume, delay });
    note(chord[0] / 2, 500, 0.09);
    note(chord[0] / 2, 300, 0.07, 750);
    [0, 2, 1, 2, 0, 1].forEach((n, i) => note(chord[n] * (i % 3 ? 1 : 2), 170, 0.035, i * 250));
    if (bar % 4 === 3) noise(1200, { vol: 0.05 * volume, freq: 500 });
  };
  timer = setTimeout(play, 10);
}
