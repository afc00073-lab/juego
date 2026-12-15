import crypto from 'node:crypto';

// Almacén de imágenes en memoria (avatares, fotos y dibujos).
// Cada imagen se referencia por una URL corta: /m/<codigoSala>/<id>
// Así los mensajes de Socket.IO no cargan con megabytes de base64.

const MAX_BYTES = {
  avatar: 600 * 1024,
  photo: 2 * 1024 * 1024,
  drawing: 2 * 1024 * 1024
};

const ALLOWED = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp'
};

const files = new Map(); // id -> { buf, mime }
const byRoom = new Map(); // code -> Set<id>

const DATA_URL_RE = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=\s]+)$/;

/**
 * Guarda una imagen a partir de un data URL.
 * @returns {{ ok: true, path: string, id: string } | { ok: false, error: string }}
 */
export function putMedia(code, dataUrl, kind = 'photo') {
  if (typeof dataUrl !== 'string') return { ok: false, error: 'Imagen no válida.' };
  const maxBytes = MAX_BYTES[kind] ?? MAX_BYTES.photo;
  // Corte rápido antes de decodificar (base64 ocupa ~4/3).
  if (dataUrl.length > maxBytes * 1.4 + 200) return { ok: false, error: 'La imagen pesa demasiado.' };
  const m = DATA_URL_RE.exec(dataUrl);
  if (!m) return { ok: false, error: 'Formato de imagen no admitido.' };
  const mime = m[1];
  const buf = Buffer.from(m[2].replace(/\s+/g, ''), 'base64');
  if (!buf.length || buf.length > maxBytes) return { ok: false, error: 'La imagen pesa demasiado.' };
  // Comprobación básica de firma mágica para no guardar cualquier cosa.
  if (!looksLikeImage(buf, mime)) return { ok: false, error: 'El archivo no es una imagen válida.' };

  const id = crypto.randomBytes(12).toString('hex');
  files.set(id, { buf, mime, code });
  if (!byRoom.has(code)) byRoom.set(code, new Set());
  byRoom.get(code).add(id);
  return { ok: true, path: `/m/${code}/${id}`, id };
}

function looksLikeImage(buf, mime) {
  if (mime === 'image/jpeg') return buf[0] === 0xff && buf[1] === 0xd8;
  if (mime === 'image/png') return buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  if (mime === 'image/webp') return buf.subarray(0, 4).toString('latin1') === 'RIFF' && buf.subarray(8, 12).toString('latin1') === 'WEBP';
  return false;
}

export function getMedia(id, code) {
  const item = files.get(id);
  if (!item) return null;
  if (code !== undefined && item.code !== code) return null;
  return { buf: item.buf, mime: item.mime };
}

export function deleteMedia(code, id) {
  files.delete(id);
  const set = byRoom.get(code);
  if (set) {
    set.delete(id);
    if (!set.size) byRoom.delete(code);
  }
}

export function deleteRoomMedia(code) {
  const set = byRoom.get(code);
  if (!set) return;
  for (const id of set) files.delete(id);
  byRoom.delete(code);
}

export function roomMediaCount(code) {
  return byRoom.get(code)?.size ?? 0;
}
