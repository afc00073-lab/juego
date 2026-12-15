// Utilidades compartidas por la landing, el anfitrión y el móvil.

export const socket = window.io
  ? window.io({ transports: ['websocket', 'polling'] })
  : null;

const GRADIENTS = [
  'linear-gradient(145deg, #ff3d8b, #ff9147)',
  'linear-gradient(145deg, #43e7ff, #a078ff)',
  'linear-gradient(145deg, #c8ff4d, #55e28c)',
  'linear-gradient(145deg, #ffd84d, #ff3d8b)',
  'linear-gradient(145deg, #a078ff, #43e7ff)',
  'linear-gradient(145deg, #ff9147, #ffd84d)',
  'linear-gradient(145deg, #55e28c, #43e7ff)',
  'linear-gradient(145deg, #ff5d5d, #ff3d8b)'
];

export const $ = (selector, root = document) => root.querySelector(selector);
export const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

export function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[c]);
}

export function hashString(str) {
  let h = 0;
  for (let i = 0; i < String(str).length; i++) {
    h = (h * 31 + String(str).charCodeAt(i)) >>> 0;
  }
  return h;
}

export function gradientFor(seed) {
  return GRADIENTS[hashString(seed || '?') % GRADIENTS.length];
}

export function initials(name) {
  const parts = String(name || '?').trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return '?';
  if (parts.length === 1) return [...parts[0]].slice(0, 2).join('').toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

/**
 * HTML de un avatar. Si no hay foto, genera un cuadrado con iniciales.
 * @param {{avatar?: string|null, name?: string}|null} player
 */
export function avatarHtml(player, sizeClass = '', extraClass = '') {
  const name = player?.name || '?';
  const classes = ['avatar', sizeClass, extraClass].filter(Boolean).join(' ');
  if (player?.avatar) {
    return `<span class="${classes}"><img src="${esc(player.avatar)}" alt="" loading="lazy" decoding="async"></span>`;
  }
  return `<span class="${classes}" style="background:${gradientFor(name)}" aria-hidden="true">${esc(initials(name))}</span>`;
}

let toastTimer = 0;
export function toast(message, type = '') {
  let el = document.getElementById('toast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'toast';
    el.className = 'toast';
    el.setAttribute('role', 'status');
    document.body.appendChild(el);
  }
  el.textContent = message;
  el.className = `toast show${type === 'error' ? ' toast--error' : ''}`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.className = 'toast';
  }, type === 'error' ? 4200 : 2800);
}

export function copyText(text) {
  if (navigator.clipboard?.writeText) {
    return navigator.clipboard.writeText(text).then(() => true).catch(() => false);
  }
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    return Promise.resolve(ok);
  } catch {
    return Promise.resolve(false);
  }
}

/** Pone en marcha una cuenta atrás sincronizada con el reloj del servidor. */
export function startTimer(el, endsAt, serverNow, onEnd) {
  if (!el) return () => {};
  if (!endsAt) {
    el.hidden = true;
    return () => {};
  }
  el.hidden = false;
  const offset = Number(serverNow || Date.now()) - Date.now();
  const valueEl = el.querySelector('.timer-value') || el;
  let done = false;
  let raf = 0;

  const tick = () => {
    const remaining = Math.max(0, endsAt - (Date.now() + offset));
    const totalSeconds = Math.ceil(remaining / 1000);
    const m = Math.floor(totalSeconds / 60);
    const s = String(totalSeconds % 60).padStart(2, '0');
    valueEl.textContent = `${m}:${s}`;
    el.classList.toggle('is-low', remaining <= 5000);
    if (remaining <= 0 && !done) {
      done = true;
      onEnd?.();
    }
    raf = requestAnimationFrame(tick);
  };
  tick();
  return () => cancelAnimationFrame(raf);
}

export function timeLeft(endsAt, serverNow) {
  if (!endsAt) return null;
  const offset = Number(serverNow || Date.now()) - Date.now();
  return Math.max(0, endsAt - (Date.now() + offset));
}

/* ---------------------------------------------------------------- Confeti */

let confettiRaf = 0;
export function confetti({ count = 140, duration = 3800 } = {}) {
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
  let canvas = document.getElementById('confetti');
  if (!canvas) {
    canvas = document.createElement('canvas');
    canvas.id = 'confetti';
    canvas.className = 'confetti-canvas';
    document.body.appendChild(canvas);
  }
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const w = window.innerWidth;
  const h = window.innerHeight;
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  canvas.style.width = `${w}px`;
  canvas.style.height = `${h}px`;
  const c = canvas.getContext('2d');
  c.scale(dpr, dpr);
  const colors = ['#ff3d8b', '#c8ff4d', '#43e7ff', '#ffd84d', '#a078ff', '#f8f2e6'];
  const pieces = Array.from({ length: count }, () => ({
    x: w * (0.2 + Math.random() * 0.6),
    y: -20 - Math.random() * h * 0.4,
    vx: (Math.random() - 0.5) * 4,
    vy: 2 + Math.random() * 4,
    size: 5 + Math.random() * 7,
    rot: Math.random() * Math.PI,
    vr: (Math.random() - 0.5) * 0.25,
    color: colors[Math.floor(Math.random() * colors.length)],
    shape: Math.random() > 0.6 ? 'circle' : 'rect'
  }));
  const start = performance.now();
  cancelAnimationFrame(confettiRaf);

  const frame = (now) => {
    c.clearRect(0, 0, w, h);
    for (const p of pieces) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.06;
      p.rot += p.vr;
      c.save();
      c.translate(p.x, p.y);
      c.rotate(p.rot);
      c.fillStyle = p.color;
      if (p.shape === 'circle') {
        c.beginPath();
        c.arc(0, 0, p.size / 2, 0, Math.PI * 2);
        c.fill();
      } else {
        c.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
      }
      c.restore();
    }
    if (now - start < duration) {
      confettiRaf = requestAnimationFrame(frame);
    } else {
      c.clearRect(0, 0, w, h);
      canvas.remove();
    }
  };
  confettiRaf = requestAnimationFrame(frame);
}

/* ---------------------------------------------------------------- Reacciones */

export function spawnReaction(emoji, name = '') {
  const layer = ensureReactionLayer();
  const el = document.createElement('div');
  el.className = 'reaction-float';
  el.style.left = `${8 + Math.random() * 78}%`;
  el.style.animationDelay = `${Math.random() * 0.15}s`;
  el.innerHTML = `<span aria-hidden="true">${esc(emoji)}</span>${name ? `<small>${esc(name)}</small>` : ''}`;
  layer.appendChild(el);
  setTimeout(() => el.remove(), 3000);
}

function ensureReactionLayer() {
  let layer = document.querySelector('.reaction-layer');
  if (!layer) {
    layer = document.createElement('div');
    layer.className = 'reaction-layer';
    document.body.appendChild(layer);
  }
  return layer;
}

export function mountReactionBar(container, activeSocket = socket) {
  if (!container || !activeSocket) return;
  container.addEventListener('click', (event) => {
    const btn = event.target.closest('[data-emoji]');
    if (!btn) return;
    activeSocket.emit('reaction', { emoji: btn.dataset.emoji });
    btn.classList.remove('bump');
    void btn.offsetWidth;
    btn.classList.add('bump');
    if (navigator.vibrate) navigator.vibrate(12);
  });
}

/* ---------------------------------------------------------------- Almacenamiento */

const K_PROFILE = 'laprevia:profile';
const K_ROOM = 'laprevia:room';
const K_HOST = 'laprevia:host';

export function loadProfile() {
  try {
    const raw = localStorage.getItem(K_PROFILE);
    if (!raw) return null;
    const p = JSON.parse(raw);
    if (!p?.id || !p?.name) return null;
    return p;
  } catch {
    return null;
  }
}

export function saveProfile(profile) {
  try {
    localStorage.setItem(K_PROFILE, JSON.stringify(profile));
  } catch {
    // localStorage lleno o bloqueado: seguimos en memoria.
  }
}

export function saveRoom(code) {
  try {
    localStorage.setItem(K_ROOM, String(code || ''));
  } catch {}
}

export function loadRoom() {
  try {
    return localStorage.getItem(K_ROOM) || '';
  } catch {
    return '';
  }
}

export function loadHost() {
  try {
    const raw = localStorage.getItem(K_HOST);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function saveHost(data) {
  try {
    localStorage.setItem(K_HOST, JSON.stringify(data));
  } catch {}
}

export function makePlayerId() {
  if (crypto.randomUUID) return crypto.randomUUID();
  return `p_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

export function sortByScore(players = []) {
  return [...players].sort((a, b) => (b.score || 0) - (a.score || 0));
}

export function plural(n, one, many) {
  return n === 1 ? one : many;
}
