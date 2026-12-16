import { RULES } from '../public/js/rules.js';
// Sorpresas de la isla: casillas "?" (suerte según el dado) y "📜" (normas sociales).
export { RULES };

export const GOOD = [
  { id: 'advance', n: 5, title: '🌬️ Viento a favor', text: 'avanza 5 casillas' },
  { id: 'advance', n: 9, title: '🐬 Te lleva un delfín', text: 'avanza 9 casillas' },
  { id: 'gold', title: '🏴‍☠️ Cofre pirata', text: 'tendrá un dado de oro extra en su próxima tirada' },
  { id: 'swap', title: '🔄 Cambio de sitio', text: 'se cambia la posición con quien va primero' },
  { id: 'quake', n: 3, title: '🌋 ¡Terremoto!', text: 'manda a todos los demás 3 casillas atrás' }
];

export const BAD = [
  { id: 'advance', n: -5, title: '🦈 Un tiburón', text: 'retrocede 5 casillas' },
  { id: 'advance', n: -9, title: '🌪️ Tornado', text: 'retrocede 9 casillas' },
  { id: 'skip', title: '😴 Siesta', text: 'pierde su próxima tirada' },
  { id: 'last', title: '🐒 El mono ladrón', text: 'se cambia la posición con quien va último' }
];

// Cuanto mejor el dado, más probable que la sorpresa sea buena.
export const LUCK = { gold: 0.9, silver: 0.75, bronze: 0.6, normal: 0.45, wood: 0.45 };

// Casillas graciosas: cada una con su prueba. Si no la cumple, el grupo pulsa "¡Incumplió!".
export const GRACIAS = [
  ['🐔', 'Modo gallina', 'cacarea como una gallina antes de cada frase'],
  ['💃', 'Baile obligatorio', 'baila diez segundos sin música'],
  ['🤳', 'Selfie horrible', 'se hace la foto más fea posible y la enseña'],
  ['👑', 'Su Majestad', 'exige que le traten de usted y le hagan reverencias'],
  ['🤖', 'Robot averiado', 'habla y se mueve como un robot'],
  ['🎤', 'Concierto', 'canta lo que quiera decir'],
  ['🐒', 'Instinto de mono', 'imita a un mono hasta que alguien se ría'],
  ['🧙', 'Voz de viejo', 'habla como un abuelo cascarrabias'],
  ['📺', 'Teletienda', 'intenta vendernos un calcetín como si fuera oro'],
  ['🦸', 'Superhéroe', 'inventa su superpoder y su pose'],
  ['😘', 'Peloteo máximo', 'dice un piropo exagerado a cada jugador'],
  ['🥸', 'Disfraz exprés', 'se disfraza con lo que tenga a un metro'],
  ['🐌', 'Cámara lenta', 'se mueve a cámara lenta'],
  ['🗣️', 'Acento raro', 'habla con un acento inventado'],
  ['🤫', 'Mimo', 'no puede hablar, solo gestos'],
  ['📰', 'Telediario', 'narra como noticia lo último que ha pasado'],
  ['🐱', 'Miau', 'acaba cada frase con un miau'],
  ['🎭', 'Telenovela', 'reacciona a todo con drama de telenovela'],
  ['🦩', 'Flamenco', 'aguanta a la pata coja hasta su próximo turno'],
  ['🧘', 'Zen', 'responde a todo con una frase de sabio barato'],
  ['🏟️', 'Comentarista', 'retransmite la siguiente tirada como un partido'],
  ['🤝', 'Guardaespaldas', 'protege dramáticamente al jugador de su derecha'],
  ['🛎️', 'Camarero', 'pregunta a todos qué desean, con mucha educación']
].map(([icon, title, text]) => ({ icon, title, text }));
