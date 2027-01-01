import * as THREE from 'three';
import { spans } from '../data/lessons.js';
import { t } from '../i18n/index.js';

export const INK = '#0d3f3d', CREAM = '#fff6df', GOLD = '#ffc93c';
// IBM Plex Mono: walang ligature, kaya nananatiling dalawang character ang >= at !=
export const mono = s => `700 ${s}px "IBM Plex Mono",monospace`;
export const sans = (s, w = 700) => `${w} ${s}px Lexend,sans-serif`;

export function wrap(g, text, max) {
  const lines = []; let l = '';
  for (const w of String(text).split(' ')) { const next = l ? l + ' ' + w : w; if (g.measureText(next).width > max && l) { lines.push(l); l = w; } else l = next; }
  lines.push(l); return lines;
}
/** Paliitin ang font hanggang kumasya ang text sa isang linya. */
export function fit(g, text, font, size, max) { g.font = font(size); while (g.measureText(text).width > max && size > 14) g.font = font(--size); return size; }
export function plate(g, w, h, fill, line, r = 26) {
  const m = 6; g.beginPath(); g.moveTo(m + r, m);
  g.arcTo(w - m, m, w - m, h - m, r); g.arcTo(w - m, h - m, m, h - m, r); g.arcTo(m, h - m, m, m, r); g.arcTo(m, m, w - m, m, r); g.closePath();
  g.fillStyle = fill; g.fill(); if (line) { g.lineWidth = 9; g.strokeStyle = line; g.stroke(); }
}

const live = new Set();
/** Patag na panel na may text. Ang draw(g, w, h) ang gumuguhit. */
export class Panel {
  constructor(w, h, px, draw) {
    this.cv = document.createElement('canvas'); this.cv.width = Math.round(w * px); this.cv.height = Math.round(h * px);
    this.tex = new THREE.CanvasTexture(this.cv); this.tex.anisotropy = 4; this.tex.minFilter = THREE.LinearFilter; this.tex.generateMipmaps = false;
    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: this.tex, transparent: true, fog: false }));
    this.draw = draw; this.redraw(); live.add(this);
  }
  redraw() {
    const g = this.cv.getContext('2d'); g.clearRect(0, 0, this.cv.width, this.cv.height);
    g.textBaseline = 'middle'; g.textAlign = 'left'; this.draw(g, this.cv.width, this.cv.height); this.tex.needsUpdate = true;
  }
}
export const forgetPanels = keep => { for (const p of live) if (p !== keep) live.delete(p); };
/** Tandaan ang mga panel ngayon; ang ibinabalik na function ang magtatanggal ng mga nadagdag. */
export const markPanels = () => { const old = new Set(live); return () => live.forEach(p => { if (!old.has(p)) live.delete(p); }); };
export const redrawAll = () => live.forEach(p => p.redraw());

/* ang malaking screen sa pabrika */
export const board = { title: '', msg: '', code: [], out: '', bad: false, hi: -1, color: GOLD, scale: 1, page: '', parts: null, rows: null, legend: '' };
/* kulay ng bawat uri ng bahagi: salita ng language, pangalan, value, simbolo, comment */
const KIND = { f: '#ff9d7a', n: '#ffd75e', v: '#8dff9a', s: '#a9c8ff', c: '#8fb3ad' }, KEYS = [['f', 'ui.keyFixed'], ['n', 'ui.keyName'], ['v', 'ui.keyValue'], ['s', 'ui.keySign']];
export const boardPanel = new Panel(6.6, 3.3, 200, (g, w, h) => {
  const pad = 48, max = w - pad * 2;
  const measure = k => {
    g.font = sans(46 * k, 400); const msg = board.msg ? wrap(g, board.msg, max) : [], rows = (board.rows?.length ?? 0) * 56 * k + (board.rows ? 76 : 0);
    g.font = mono(36 * k); const out = board.out ? wrap(g, '> ' + board.out, max) : [];
    return { msg, out, total: 95 + msg.length * 55 * k + 14 + board.code.length * 55 * k + (out.length ? 14 + out.length * 44 * k : 0) + rows + 20 };
  };
  let k = 1, m = measure(k); while (m.total > h && k > .5) m = measure(k -= .04);
  board.scale = k;
  plate(g, w, h, '#082b2a', board.bad ? '#ff6b57' : board.color, 30);
  g.fillStyle = GOLD; fit(g, board.title, s => sans(s, 800), 44, max - 90); g.fillText(board.title, pad, 58);
  if (board.page) { g.textAlign = 'right'; g.font = sans(36); g.fillText(board.page, w - pad, 58); g.textAlign = 'left'; }
  g.fillStyle = CREAM; g.font = sans(46 * k, 400); let y = 95 + 27 * k;
  for (const l of m.msg) { g.fillText(l, pad, y); y += 55 * k; }
  y += 14;
  board.code.forEach((c, i) => {
    if (i === board.hi) { g.fillStyle = '#b8402b'; g.fillRect(36, y - 28 * k, w - 72, 55 * k); }
    g.fillStyle = i === board.hi ? '#fff' : '#9fe8d6'; board.scale = Math.min(board.scale, fit(g, c, mono, 45 * k, max) / 45);
    if (board.parts) { let x = pad; for (const [s, kind] of spans(c, board.parts)) { g.fillStyle = KIND[kind] ?? CREAM; g.fillText(s, x, y); x += g.measureText(s).width; } } else g.fillText(c, pad, y);
    y += 55 * k;
  });
  if (board.rows) {
    y += 16; g.font = mono(40 * k); const col = Math.min(max * .42, Math.max(...board.rows.map(r => g.measureText(r.tok).width))) + 24;
    for (const r of board.rows) { g.fillStyle = KIND[r.kind]; fit(g, r.tok, mono, 40 * k, max * .42); g.fillText(r.tok, pad, y); g.fillStyle = CREAM; board.scale = Math.min(board.scale, fit(g, r.text, s => sans(s, 400), 42 * k, max - col) / 42); g.fillText(r.text, pad + col, y); y += 56 * k; }
    let x = pad; g.font = sans(28); for (const [kind, key] of KEYS) { const s = t(key, { lang: board.legend }); g.fillStyle = KIND[kind]; g.beginPath(); g.arc(x + 9, h - 36, 9, 0, 7); g.fill(); g.fillText(s, x + 28, h - 35); x += g.measureText(s).width + 64; }
    return;
  }
  if (m.out.length) {
    y = Math.max(y + 8, h - 40 - (m.out.length - 1) * 44 * k);
    g.font = mono(36 * k); g.fillStyle = board.bad ? '#ff9d8e' : '#ffe08a'; m.out.forEach((l, i) => g.fillText(l, pad, y + i * 44 * k));
  }
});
boardPanel.mesh.position.set(0, 3.8, -6);
let onShow = () => {};
/** Tatawagin tuwing may bagong paliwanag sa screen (para sa boses). */
export const whenShown = f => { onShow = f; };
/** Kopya ng nasa malaking screen; ang ibinabalik na function ang magbabalik nito. */
export const keepBoard = () => { const old = { ...board }; return () => { Object.assign(board, old); boardPanel.redraw(); }; };
export function show(o) { Object.assign(board, { msg: '', out: '', bad: false, hi: -1, page: '', parts: null, rows: null, legend: '' }, o); boardPanel.redraw(); onShow(o.say ?? board.msg); }
