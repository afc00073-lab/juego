// Cortinilla animada antes de cada juego: rayos, icono gigante, título letra a letra y 3, 2, 1.
import { esc, avatarHtml } from './shared.js';
import { sfx } from './sfx.js';
import { playVoice } from './voz.js';

const INFO = {
  reflejos: ['⚡', 'Duelo de reflejos', 'Cuando cambie la pantalla, ¡toca!', '#ffd000'],
  saber: ['🧠', 'El saber es poder', 'Acierta antes que nadie', '#00c2ff'],
  quien: ['👉', '¿Quién es más…?', 'Vota en secreto', '#ff3d8b'],
  sido: ['🕵️', '¿Has sido tú?', 'Confiesa y adivina', '#7ddc2f'],
  nunca: ['🙈', 'Yo nunca', 'Sin mentir', '#ff7a3d'],
  parejas: ['💘', 'Pareja perfecta', 'Adivina qué elegiría', '#a05cff'],
  retos: ['🎭', 'Retos en pareja', 'Actuad y que os voten', '#ff3d8b'],
  impostor: ['🕵️‍♂️', 'El impostor', 'Uno no sabe la palabra', '#8b5cff'],
  mentira: ['🤥', 'Mentira piadosa', 'Cuela tu mentira', '#00bfa5'],
  conocer: ['💬', 'Para conocerse', 'En voz alta y sin prisa', '#8b5cff'],
  foto: ['🎨', 'Dibuja la foto', 'Selfie y a destrozarla', '#ff7a3d'],
  frase: ['✍️', 'Termina la frase', 'La más ingeniosa gana', '#ff3d8b'],
  mimica: ['🤐', 'Mímica, tabú y cine', 'Mira tu carta secreta', '#ff7a3d'],
  movil: ['📳', 'Juegos de móvil', 'Agarra bien el teléfono', '#00c2ff'],
  agitar: ['🍹', 'La coctelera', '¡Solo vale agitar!', '#ff3d8b'],
  saltos: ['🐸', 'Salta, salta', 'Inclina o pulsa un lado', '#3dbb55'],
  coches: ['🏎️', 'Coches locos', 'Toca los lados. ¡Acelera sin parar!', '#e03131'],
  cocos: ['🥥', 'Caza cocos', 'Cocos sí, cangrejos no', '#c77b30'],
  volcan: ['🌋', 'Huye de la lava', 'Toca para saltar (dos veces: doble salto)', '#ff5a1f'],
  torre: ['🗼', 'Torre de cocos', 'Suelta cada bloque en su sitio', '#c77b30'],
  tira: ['🪢', 'Tira y afloja', 'Pulsa izquierda y derecha sin parar', '#e0672b'],
  globo: ['🎈', 'Infla el globo', 'Mantén para inflar y suelta antes de que explote', '#d63384'],
  escondite: ['🌴', 'El escondite', 'Uno se esconde y los demás lanzan cocos', '#2f9e56'],
  'actuar-mimica': ['🤐', 'Toca mímica', 'Solo gestos. ¡Prohibido hablar!', '#ff7a3d'],
  'actuar-tabu': ['🚫', 'Toca tabú', 'Describe sin decir las palabras prohibidas', '#e03131'],
  'actuar-cine': ['🎬', 'Toca cine', 'Cuenta mal la peli y que la adivinen', '#7048e8']
};

let last = '';
export function splash(g) {
  const key = g?.mode === 'mimica' && g.phase === 'ready' ? `actuar-${g.kind}` : g?.phase === 'intro' ? g.mode : '';
  const id = key && `${key}:${g.round ?? 0}`;
  if (id === last) return;
  last = id;
  document.querySelector('.splash')?.remove();
  if (g?.mode === 'movil' && g.phase === 'intro' && g.versus) return challenge(g.versus);
  if (!INFO[key]) return;
  const [icon, title, how, color] = INFO[key];
  const el = document.createElement('div');
  el.className = 'splash';
  el.style.setProperty('--c', color);
  let i = 0;
  const letters = title.split(' ').map((w) => `<span class="splash__word">${[...w].map((ch) => `<i style="animation-delay:${0.25 + i++ * 0.045}s">${esc(ch)}</i>`).join('')}</span>`).join(' ');
  el.innerHTML = `<div class="splash__rays"></div>${Array.from({ length: 14 }, (_, n) => `<b class="splash__bit" style="--x:${(n * 37) % 100}vw;--d:${(n % 7) * 0.2}s">${icon}</b>`).join('')}
    <div class="splash__icon">${icon}</div><h2>${letters}</h2><p>${esc(how)}</p><div class="splash__count"></div>`;
  document.body.append(el);
  sfx('boom');
  sfx('win');
  if (!document.body.classList.contains('phone') && document.querySelector('#host-main')) playVoice(`g-${key}`);
  const count = el.querySelector('.splash__count');
  ['3', '2', '1', '¡YA!'].forEach((n, k) => setTimeout(() => {
    count.innerHTML = `<span>${n}</span>`;
    sfx('hop', k * 2);
  }, 1500 + k * 550));
  setTimeout(() => el.remove(), 3900);
}

/** «¡Empieza el reto!»: quién se enfrenta a quién y qué se juega. */
function challenge(v) {
  const el = document.createElement('div');
  el.className = 'splash reto';
  const side = (list, n) => `<div class="reto__side reto__side--${n}">${list.map((p) => `<figure>${avatarHtml(p, list.length > 2 ? 'avatar--lg' : 'avatar--xl')}<figcaption>${esc(p.name)}</figcaption></figure>`).join('')}</div>`;
  el.innerHTML = `<div class="splash__rays"></div>
    <div class="reto__alarm">🚨 ¡EMPIEZA EL RETO! 🚨</div>
    <div class="reto__vs">${side(v.sides[0], 1)}${v.sides[1] ? `<b>VS</b>${side(v.sides[1], 2)}` : ''}</div>
    <h2>${v.type === '1v1' ? 'Duelo' : v.type === '1vall' ? 'Uno contra todos' : 'Todos contra todos'}</h2>
    <p>${esc(v.stakes)}</p>`;
  document.body.append(el);
  sfx('horn');
  setTimeout(() => sfx('boom'), 650);
  setTimeout(() => sfx('win'), 1300);
  navigator.vibrate?.([200, 100, 200, 100, 400]);
  if (!document.body.classList.contains('phone') && document.querySelector('#host-main')) playVoice('g-reto');
  setTimeout(() => el.remove(), 4600);
}
