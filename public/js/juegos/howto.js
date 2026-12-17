// Cómo se juega a cada cosa: se enseña antes de empezar en la tele y en el móvil.
export const HOWTO = {
  coches: { icon: '🏎️', name: 'Coches locos', color: '#e03131', move: 'tap', goal: 'Llega lo más lejos posible', steps: ['👆 Toca izquierda o derecha para cambiar de carril', '⭐ Estrellas suman, » da turbo', '💥 Si chocas trompeas, pero no pierdes puntos'] },
  volcan: { icon: '🌋', name: 'Huye de la lava', color: '#d9480f', move: 'tap', goal: 'Corre sin que te pille la lava', steps: ['👆 Toca para saltar, dos veces para doble salto', '☄️ Ojo al círculo rojo: cae un meteorito', '🪙 Coge las monedas'] },
  saltos: { icon: '☁️', name: 'Salta entre nubes', color: '#1c7ed6', move: 'hold', goal: 'Sube lo más alto posible', steps: ['👈👉 Mantén pulsado un lado para moverte', '🔴 El muelle te lanza; la madera se rompe', '⭐ Las estrellas dan puntos extra'] },
  loro: { icon: '🦜', name: 'Vuela como el loro', color: '#2b8a3e', move: 'tap', goal: 'Cruza los bambúes', steps: ['👆 Toca para aletear', '🎋 Pasa por el hueco', '🍊 La fruta suma más'] },
  naves: { icon: '🚀', name: 'Meteoritos', color: '#5f3dc4', move: 'drag', goal: 'Revienta todos los que puedas', steps: ['👆 Arrastra el dedo: la nave dispara sola', '🪨 Los grandes se parten en dos', '💎 La estrella azul da disparo triple'] },
  cocos: { icon: '🥥', name: 'Caza cocos', color: '#a86a1d', move: 'drag', goal: 'Llena la cesta', steps: ['👆 Arrastra para correr con la cesta', '🥥 Seguidos hacen combo; el dorado vale mucho', '🦀 El cangrejo te deja paralizado'] },
  fruta: { icon: '🍉', name: 'Corta fruta', color: '#c2255c', move: 'swipe', goal: 'Corta sin tocar las bombas', steps: ['⚔️ Desliza el dedo sobre la fruta', '✨ Varias de un tajo multiplican', '💣 La bomba te ciega un momento'] },
  canasta: { icon: '🏀', name: 'Canasta', color: '#e8590c', move: 'swipe', goal: 'Encesta sin parar', steps: ['⬆️ Desliza hacia arriba para lanzar', '🎯 Sin tocar el aro vale más', '🔥 Las rachas suman extra'] },
  torre: { icon: '🗼', name: 'Torre de cajas', color: '#9c6b12', move: 'tap', goal: 'Haz la torre más alta', steps: ['👆 Toca para soltar la caja', '✂️ Lo que sobresale se corta', '✨ Si cae perfecta, la caja crece'] },
  globo: { icon: '🎈', name: 'Infla el globo', color: '#d6336c', move: 'hold', goal: 'Infla mucho sin que explote', steps: ['✋ Mantén pulsado para inflar', '☝️ Suelta para guardar los puntos', '💥 Cuanto más grande, más vale... y antes revienta'] },
  tira: { icon: '🪢', name: 'Tira y afloja', color: '#e67700', move: 'alt', goal: 'Tira más fuerte que nadie', steps: ['👈👉 Pulsa izquierda, derecha, izquierda...', '🚫 Repetir lado no cuenta', '👀 Mira la cuerda en la tele'] },
  agitar: { icon: '🍹', name: 'La coctelera', color: '#ae3ec9', move: 'shake', goal: 'Agita como un loco', steps: ['📳 Pulsa «Activar sensores»', '💪 Agita el móvil (bien agarrado)', '🚫 Aquí no vale tocar'] },
  escondite: { icon: '🌴', name: 'El escondite', color: '#2b8a3e', move: 'tap', goal: 'Uno se esconde, los demás tiran cocos', steps: ['🙈 Quien se esconde elige palmera', '🥥 Los demás apuntan a una', '🏆 Si se libra 2 de 3 veces, gana'] }
};

export const howtoHtml = (kind) => {
  const h = HOWTO[kind];
  return `<div class="howto" style="--c:${h.color}">
    <div class="howto__demo howto__demo--${h.move}"><span class="howto__icon">${h.icon}</span><span class="howto__hand">${h.move === 'shake' ? '📱' : '👆'}</span></div>
    <h2>${h.name}</h2><p class="howto__goal">${h.goal}</p>
    <ol>${h.steps.map((s, i) => `<li style="animation-delay:${0.2 + i * 0.35}s">${s}</li>`).join('')}</ol>
  </div>`;
};
