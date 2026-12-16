// Qué toca en cada turno de mímica, tabú y cine, y qué hace cada uno.
export const MIM = {
  mimica: { icon: '🤐', name: 'MÍMICA', color: '#e8590c', actor: 'Haz gestos. Ni una palabra, ni un ruido.', rest: 'Mirad sus gestos y gritad qué es.' },
  tabu: { icon: '🚫', name: 'TABÚ', color: '#e03131', actor: 'Explícalo hablando, SIN decir las palabras prohibidas.', rest: 'Adivinad la palabra. Si dice una prohibida, ¡buzzer!' },
  cine: { icon: '🎬', name: 'CINE', color: '#6741d9', actor: 'Cuenta la peli como pone abajo, sin decir el título.', rest: 'Adivinad qué película es.' }
};

export const mimBanner = (kind, who) => {
  const m = MIM[kind];
  return `<div class="mim-banner" style="--c:${m.color}"><b>${m.icon} ${m.name}</b><span>${who === 'actor' ? m.actor : m.rest}</span></div>`;
};
