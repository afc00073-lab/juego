// Sensores del móvil (acelerómetro e inclinación) con permiso de iOS y alternativa táctil.
let asked = null;

export function enableMotion() {
  if (!asked) {
    asked = (async () => {
      try {
        for (const Ev of [window.DeviceMotionEvent, window.DeviceOrientationEvent]) {
          if (typeof Ev?.requestPermission === 'function' && (await Ev.requestPermission()) !== 'granted') return false;
        }
        return Boolean(window.DeviceMotionEvent);
      } catch { return false; }
    })();
  }
  return asked;
}

/** Llama a cb(fuerza) con la aceleración sin gravedad aproximada. Devuelve la función para parar. */
export function watchShake(cb) {
  let last = null;
  const on = (e) => {
    const a = e.accelerationIncludingGravity;
    if (!a || a.x == null) return;
    if (last) cb(Math.hypot(a.x - last.x, a.y - last.y, a.z - last.z));
    last = { x: a.x, y: a.y, z: a.z };
  };
  window.addEventListener('devicemotion', on);
  return () => window.removeEventListener('devicemotion', on);
}

export function watchTilt(cb) {
  const on = (e) => { if (e.gamma != null) cb(e.gamma, e.beta - 45); };
  window.addEventListener('deviceorientation', on);
  return () => window.removeEventListener('deviceorientation', on);
}
