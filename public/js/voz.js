// Reproduce las frases grabadas y da el volumen en cada instante (para mover la boca).
import { isMuted } from './intro-audio.js';

let current = null;
let ctx = null;
let token = 0;

export function stopVoice() {
  token++;
  current?.pause();
  current = null;
}

export async function playVoice(ids, onLevel) {
  stopVoice();
  const mine = token;
  for (const id of [ids].flat()) {
    if (mine !== token || isMuted()) break;
    const audio = new Audio(`/audio/voz/${id}.mp3`);
    current = audio;
    let analyser = null;
    try {
      ctx ||= new AudioContext();
      await ctx.resume();
      if (ctx.state === 'running' && onLevel) {
        analyser = ctx.createAnalyser();
        analyser.fftSize = 256;
        const src = ctx.createMediaElementSource(audio);
        src.connect(analyser);
        analyser.connect(ctx.destination);
      }
    } catch { analyser = null; }
    await new Promise((done) => {
      const data = new Uint8Array(128);
      const tick = () => {
        if (audio.ended || audio.paused || mine !== token) { onLevel?.(0); return done(); }
        if (analyser) {
          analyser.getByteTimeDomainData(data);
          onLevel(Math.min(1, Math.max(...data.map((v) => Math.abs(v - 128))) / 50));
        } else onLevel?.(0.3 + Math.abs(Math.sin(audio.currentTime * 14)) * 0.6);
        requestAnimationFrame(tick);
      };
      audio.play().then(tick, done);
    });
  }
}
