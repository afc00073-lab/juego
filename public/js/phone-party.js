// Pantalla del móvil para lanzar los dados.
import { enableMotion, watchShake, watchTilt } from './motion.js';

let stop = () => {};

export function stopSensors() {
  stop();
  stop = () => {};
}

/** Cubilete: se agita (sacudiendo o frotando) y se lanza con un deslizamiento o un golpe seco. */
export function mountThrow(box, socket) {
  stopSensors();
  box.innerHTML = `
    <div class="cup" id="cup"><span>🎲</span></div>
    <p class="phone-hint" id="throw-hint">Sacude el móvil y da un golpe seco para lanzar.</p>
    <button class="btn btn--lime btn--lg btn--block" type="button" id="motion-on">📳 Activar sacudida</button>
    <button class="btn btn--pink btn--lg btn--block" type="button" id="throw-btn">👆 Lanzar (o desliza hacia arriba)</button>`;
  const cup = box.querySelector('#cup');
  let energy = 0;
  let sent = 0;
  let done = false;
  const throwNow = () => {
    if (done) return;
    done = true;
    socket.emit('party:throw', { power: Math.max(0.35, energy) });
    navigator.vibrate?.([40, 30, 80]);
    box.querySelector('#throw-hint').textContent = '¡Dados al aire! Mira la pantalla.';
    stopSensors();
  };
  const shake = (amount) => {
    energy = Math.min(1, energy + amount);
    cup.style.transform = `translate(${(Math.random() - 0.5) * 30}px, ${(Math.random() - 0.5) * 30}px) rotate(${(Math.random() - 0.5) * 60}deg)`;
    if (Date.now() - sent > 90) {
      sent = Date.now();
      socket.emit('party:shake', { power: energy });
      navigator.vibrate?.(15);
    }
  };
  let off = () => {};
  const listen = () => {
    off = watchShake((force) => {
      if (force > 28 && energy > 0.4) throwNow();
      else if (force > 5) shake(force / 250);
    });
  };
  box.querySelector('#motion-on').addEventListener('click', async (e) => {
    if (await enableMotion()) {
      off();
      listen();
      e.target.textContent = '✅ Sacudida activada';
    } else e.target.textContent = 'Este móvil no deja usar el sensor';
  });
  listen(); // en Android funciona sin pedir permiso
  let y = null;
  cup.addEventListener('pointerdown', (e) => { y = e.clientY; cup.setPointerCapture(e.pointerId); });
  cup.addEventListener('pointermove', (e) => { if (y !== null) shake(0.03); });
  cup.addEventListener('pointerup', (e) => { if (y !== null && y - e.clientY > 90) throwNow(); y = null; });
  box.querySelector('#throw-btn').addEventListener('click', throwNow);
  stop = () => off();
}
