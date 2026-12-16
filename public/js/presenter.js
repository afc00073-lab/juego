// "Capi", el presentador: un capibara regordete con una mandarina en la cabeza.
import { sfx } from './sfx.js';
import { playVoice } from './voz.js';
import { SAY } from './lines.js';

const SVG = `<svg viewBox="0 0 220 260" aria-hidden="true">
<defs>
<radialGradient id="cFur" cx=".4" cy=".3" r=".85"><stop offset="0" stop-color="#e8b98a"/><stop offset=".65" stop-color="#cf9461"/><stop offset="1" stop-color="#b0754a"/></radialGradient>
<radialGradient id="cOr" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ffd27a"/><stop offset="1" stop-color="#ff8a1f"/></radialGradient>
</defs>
<ellipse cx="110" cy="248" rx="58" ry="8" fill="#0003"/>
<g class="c-body">
<ellipse class="loro__foot" cx="84" cy="240" rx="20" ry="11" fill="#8d5a38"/><ellipse class="loro__foot loro__foot--r" cx="136" cy="240" rx="20" ry="11" fill="#8d5a38"/>
<path d="M62 232q-12-78 48-78t48 78q-48 18-96 0Z" fill="#6fd3c1" stroke="#3b8f83" stroke-width="3"/>
<circle cx="92" cy="200" r="4" fill="#fff"/><circle cx="128" cy="214" r="4" fill="#fff"/><circle cx="104" cy="226" r="4" fill="#fff"/><circle cx="132" cy="188" r="4" fill="#fff"/><circle cx="82" cy="222" r="4" fill="#fff"/>
<g class="loro__wing"><ellipse cx="62" cy="190" rx="13" ry="24" fill="url(#cFur)" transform="rotate(34 62 190)"/></g>
<g class="loro__wing loro__wing--r"><ellipse cx="158" cy="190" rx="13" ry="24" fill="url(#cFur)" transform="rotate(-34 158 190)"/><rect x="170" y="182" width="9" height="30" rx="4" fill="#5b5470" transform="rotate(18 174 197)"/><circle cx="180" cy="180" r="12" fill="#ff7aa8" stroke="#c24a78" stroke-width="3"/></g>
</g>
<g class="loro__head">
<g class="c-ear"><ellipse cx="50" cy="54" rx="17" ry="20" fill="url(#cFur)" transform="rotate(-24 50 54)"/><ellipse cx="51" cy="56" rx="8" ry="11" fill="#8d5a38" transform="rotate(-24 51 56)"/></g>
<g class="c-ear c-ear--r"><ellipse cx="170" cy="54" rx="17" ry="20" fill="url(#cFur)" transform="rotate(24 170 54)"/><ellipse cx="169" cy="56" rx="8" ry="11" fill="#8d5a38" transform="rotate(24 169 56)"/></g>
<path d="M110 38c62 0 90 34 90 80 0 42-34 62-90 62s-90-20-90-62c0-46 28-80 90-80Z" fill="url(#cFur)"/>
<ellipse cx="110" cy="142" rx="52" ry="34" fill="#f0cfa5"/>
<g class="loro__eyes"><ellipse cx="64" cy="102" rx="11" ry="14" fill="#2e1c14"/><ellipse cx="156" cy="102" rx="11" ry="14" fill="#2e1c14"/><circle cx="68" cy="96" r="5" fill="#fff"/><circle cx="160" cy="96" r="5" fill="#fff"/><circle cx="61" cy="109" r="2.4" fill="#fff"/><circle cx="153" cy="109" r="2.4" fill="#fff"/></g>
<ellipse cx="46" cy="132" rx="15" ry="9" fill="#ff8f8f" opacity=".6"/><ellipse cx="174" cy="132" rx="15" ry="9" fill="#ff8f8f" opacity=".6"/>
<path d="M97 122q13-9 26 0-2 13-13 13t-13-13Z" fill="#6b3f2a"/>
<g class="p-mouth"><path d="M96 147q14 4 28 0-2 20-14 20t-14-20Z" fill="#8a2f3d"/><ellipse cx="110" cy="161" rx="8" ry="5" fill="#ff8a9e"/></g>
<path d="M92 144q9 9 18 0 9 9 18 0" stroke="#6b3f2a" stroke-width="3.5" fill="none" stroke-linecap="round"/>
<g class="c-fruit"><circle cx="110" cy="28" r="21" fill="url(#cOr)"/><path d="M110 9q4-12 20-9-4 14-20 9Z" fill="#4cae4c"/><circle cx="102" cy="21" r="4" fill="#fff8"/></g>
</g></svg>`;

const MOODS = ['jump', 'dance', 'walk', 'shake'];
export const pick = (list) => list[Math.floor(Math.random() * list.length)];

export const MEMES = {
  good: ['STONKS 📈', 'MODO DIOS 😎', 'SE VIENE 🔥', 'TOMA YA 💅', 'MAIN CHARACTER ✨'],
  bad: ['F EN EL CHAT 🪦', 'NOT STONKS 📉', 'QUÉ DRAMA 💀', 'POV: la has cagado', 'AY, MI MADRE 🫠']
};
export const LINES = { good: ['good1', 'good2', 'good3', 'good4'], bad: ['bad1', 'bad2', 'bad3', 'bad4'], roll: ['roll1', 'roll2', 'roll3', 'roll4'], throw: ['throw1', 'throw2', 'throw3'], next: ['next1', 'next2', 'next3', 'next4'] };

export function createPresenter() {
  const el = document.createElement('div');
  el.className = 'loro capi';
  el.innerHTML = `<div class="capi__talk"><b>Capi</b><p class="loro__bubble"></p></div><div class="loro__actor">${SVG}</div>`;
  const bubble = el.querySelector('.loro__bubble');
  const mouth = el.querySelector('.p-mouth');
  let timer = 0;
  let typing = 0;
  const act = (mood) => {
    MOODS.forEach((m) => el.classList.remove(`is-${m}`));
    void el.offsetWidth;
    el.classList.add(`is-${mood}`);
  };
  const lips = (level) => { mouth.style.transform = `scaleY(${level * 1.1})`; };
  lips(0);
  const idle = setInterval(() => { if (el.isConnected && !el.classList.contains('is-talking')) act(pick(MOODS)); }, 8000);
  el.addEventListener('click', () => { act(pick(MOODS)); sfx('boing'); });
  return {
    el,
    act,
    destroy: () => { clearInterval(idle); clearInterval(typing); },
    /** ids: frases de lines.js; text: lo que sale en el bocadillo (si no, el texto de las frases). */
    say(ids, text = null, mood = pick(MOODS)) {
      const list = [ids].flat();
      const line = text ?? list.map((id) => SAY[id]).join(' ');
      act(mood);
      el.classList.add('is-talking');
      clearTimeout(timer);
      clearInterval(typing);
      // Las letras van saliendo a la vez que habla.
      let n = 0;
      bubble.textContent = '';
      typing = setInterval(() => {
        n += 1;
        bubble.textContent = line.slice(0, n);
        if (n >= line.length) clearInterval(typing);
      }, 33);
      timer = setTimeout(() => el.classList.remove('is-talking'), 1500 + line.length * 50);
      playVoice(list, lips).then(() => lips(0));
    }
  };
}
