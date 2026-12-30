// Boses ni Byte, gamit ang boses na nasa phone na mismo. Tahimik lang kapag walang boses para sa napiling wika.
import { getLang } from '../i18n/index.js';
import { load, save } from '../storage.js';

const synth = window.speechSynthesis;
const NAMES = { tl: /^(fil|tl)\b/i, en: /^en\b/i };
let on = load('voice', false);
const find = () => { const all = (synth?.getVoices() ?? []).filter(v => NAMES[getLang()].test(v.lang.replace('_', '-'))); return all.find(v => v.localService) ?? all[0]; };
synth?.getVoices(); // sinisimulan ang pag-load ng mga boses
synth?.addEventListener?.('voiceschanged', () => onVoices());
let onVoices = () => {};
/** Tatawagin kapag dumating na ang listahan ng boses (nahuhuli ito sa Chrome). */
export const whenVoices = f => { onVoices = f; };

export const voice = {
  get on() { return on && !!find(); },
  get ready() { return !!find(); },
  toggle() { on = !this.on; save('voice', on); if (!on) this.stop(); return on; },
  say(text) {
    if (!on || !synth) return; const v = find(); synth.cancel(); if (!v) return;
    const u = new SpeechSynthesisUtterance(text); u.voice = v; u.lang = v.lang; u.pitch = 1.3; synth.speak(u);
  },
  stop() { synth?.cancel(); },
  /** Kailangan ng iPhone ng isang pagsasalita mula sa mismong pindot bago ito payagan. */
  unlock() { if (on && synth) { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; synth.speak(u); } }
};
