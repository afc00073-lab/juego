// Música en cada móvil, con su botón para callarla.
import { music, unlockAudio } from './sfx.js';
import { isMuted, toggleMuted } from './intro-audio.js';

export function phoneMusic() {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'music-btn';
  button.setAttribute('aria-label', 'Música');
  const paint = () => { button.textContent = isMuted() ? '🔇' : '🎵'; };
  paint();
  button.addEventListener('click', () => { toggleMuted(); paint(); });
  document.body.append(button);
  // El navegador solo deja sonar después de tocar la pantalla.
  const start = () => {
    unlockAudio();
    music(() => true, 1.8);
  };
  addEventListener('pointerdown', start);
  addEventListener('keydown', start);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) unlockAudio(); });
}
