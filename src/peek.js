// Si Byte na nakasilip sa gilid ng unang screen. Kapag pinindot, may sasabihin siya.
import { t } from './i18n/index.js';

const ART = `<svg viewBox="0 0 200 250" aria-hidden="true">
  <g class="arm"><rect x="8" y="92" width="24" height="76" rx="6" fill="#d9e2e8"/><rect x="8" y="92" width="24" height="18" rx="6" fill="#ffc93c"/></g>
  <rect x="62" y="226" width="30" height="24" rx="4" fill="#061f1e"/><rect x="114" y="226" width="30" height="24" rx="4" fill="#061f1e"/>
  <rect x="38" y="142" width="130" height="88" rx="12" fill="#ffc93c"/><rect x="60" y="164" width="56" height="34" rx="6" fill="#0d3f3d"/><path d="M68 181h10l6-9 8 18 6-9h10" fill="none" stroke="#8dff9a" stroke-width="4" stroke-linejoin="round"/>
  <path d="M100 24v24" stroke="#fff6df" stroke-width="7"/><circle class="bulb" cx="100" cy="17" r="11" fill="#8dff9a"/>
  <rect x="36" y="44" width="132" height="92" rx="14" fill="#d9e2e8"/><rect x="48" y="58" width="108" height="62" rx="9" fill="#0d3f3d"/>
  <g class="eyes" fill="#8dff9a"><rect x="62" y="70" width="18" height="24" rx="3"/><rect x="104" y="70" width="18" height="24" rx="3"/></g><path d="M78 103q14 9 28 0" fill="none" stroke="#8dff9a" stroke-width="5" stroke-linecap="round"/>
</svg>`;

export function peek(...pages) {
  for (const page of pages) {
    const box = document.createElement('div'), say = document.createElement('p'), byte = document.createElement('button'); let n = -1, timer;
    box.className = 'peek'; say.className = 'say'; say.hidden = true; say.setAttribute('role', 'status'); byte.type = 'button'; byte.setAttribute('aria-label', 'Byte'); byte.innerHTML = ART;
    byte.onclick = () => {
      say.textContent = t(n < 0 ? 'byte.hello' : `byte.joke.${n}`); n = n === 3 ? 0 : n + 1;
      say.hidden = false; clearTimeout(timer); timer = setTimeout(() => { say.hidden = true; }, 5000);
    };
    box.append(say, byte); page.append(box); // nasa dulo para hindi siya ang unang mapili ng keyboard
  }
}
