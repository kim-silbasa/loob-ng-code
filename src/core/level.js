import * as THREE from 'three';
import { mesh, cube, mat, calm, scene } from './view.js';
import { Panel, INK, CREAM, GOLD, board, boardPanel, show, plate, fit, sans, mono } from './panel.js';
import { target, clearTargets } from './targets.js';
import { sfx } from './audio.js';
import { Byte } from './byte.js';
import { scoreFor } from './score.js';
import { setScore } from '../storage.js';
import { LESSONS, versions } from '../data/lessons.js';
import { t, words, setCodeLang } from '../i18n/index.js';

/**
 * Iisang takbo ng lahat ng level: learn -> try -> tried -> fix -> end.
 * Ang bawat level (src/levels) ay nagbibigay ng:
 *   build(lv)      gumawa ng mga bagay at ipakita ang unang paliwanag; lv.lessons[i]() ang magbubukas ng card i
 *   learnCount     ilang card ang dapat tapusin; learnNames(lv) ang listahan
 *   startTry(lv), runTry(lv)   runTry: tawagin ang lv.solved(...) o lv.wrong(...)
 *   startFix(lv)   itago ang mga gamit sa "try"
 *   fix(lv)        { before?, options, results, rest, correct, intro, why(i) }
 *   rounds(lv)     kapalit ng fix kapag maraming bug ang level; onRound(lv, n) kapag naayos ang isa
 *   onFix(lv, i)   opsyonal: animation kapag sinubukan ang option i
 *   release(lv)    ibalik ang true kung may binitawan; frame(lv, time, dt)
 */
export class Level {
  constructor(def, L, room, onLeave) {
    Object.assign(this, { def, L, room, onLeave, step: 'learn', seen: new Set(), lessons: [], card: -1, page: 0, miss: 0, t0: performance.now(), opt: 0, left: 0, shake: 0, belts: [], gears: [], sparks: [], timer: 0 });
    setCodeLang(L.id); board.color = L.color; scene.add(boardPanel.mesh); this.factory(); this.buttons(); this.byte = new Byte(room, [3.95, 3.35, -5.1]); def.build(this);
  }
  factory() {
    const { room, L } = this;
    cube(7, .16, 1.15, '#2a2f38', 0, .62, -3.7, room); cube(7.1, .3, .08, L.color, 0, .6, -3.08, room);
    for (const x of [-3, -1, 1, 3]) cube(.16, .6, .8, '#0a3331', x, .3, -3.7, room);
    for (let i = 0; i < 14; i++) this.belts.push(cube(.07, .02, 1.1, '#5a6370', -3.4 + i * .5, .71, -3.7, room));
    for (const [x, y, r, dir] of [[-4.7, 2.3, .95, 1], [-4.9, .75, .62, -1.53], [4.7, 2.3, .95, -1], [4.9, .75, .62, 1.53]]) {
      const g = new THREE.Group(), spin = new THREE.Group(); g.position.set(x, y, -4.6); g.rotation.y = x < 0 ? .7 : -.7; g.add(spin); room.add(g);
      mesh(new THREE.CylinderGeometry(r * .82, r * .82, .22, 26), mat(L.color), 0, 0, 0, spin).rotation.x = Math.PI / 2;
      mesh(new THREE.CylinderGeometry(r * .28, r * .28, .3, 18), mat(INK), 0, 0, 0, spin).rotation.x = Math.PI / 2;
      for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; cube(r * .26, r * .3, .2, L.color, Math.cos(a) * r * .88, Math.sin(a) * r * .88, 0, spin).rotation.z = a - Math.PI / 2; }
      this.gears.push([spin, dir]);
    }
  }
  /* mga button sa loob ng VR, para malaro kahit walang controller */
  buttons() {
    const make = (x, fill, ink, label) => {
      const p = new Panel(1.15, .5, 220, (g, w, h) => { plate(g, w, h, fill, INK, 24); g.textAlign = 'center'; g.fillStyle = ink; const s = label(); fit(g, s, z => sans(z, 800), 46, w - 40); g.fillText(s, w / 2, h / 2 + 2); });
      p.mesh.position.set(x, 1.75, -2.6); p.mesh.rotation.y = x < 0 ? .9 : -.9; this.room.add(p.mesh); return p;
    };
    this.runP = make(3.3, GOLD, '#2b1a00', () => t(this.step === 'try' || this.step === 'fix' ? 'btn.run' : 'btn.next'));
    this.backP = make(-3.3, CREAM, INK, () => t('btn.back'));
    this.armButtons();
  }
  armButtons() {
    const grow = p => on => p.mesh.scale.setScalar(on ? 1.1 : 1);
    target(this.runP.mesh, 'run', () => this.run(), grow(this.runP));
    target(this.backP.mesh, 'back', () => this.back(), grow(this.backP));
  }
  setStep(s) { this.step = s; this.runP.redraw(); }
  onlyButtons() { clearTargets(); this.armButtons(); }

  see(i, title, msg, code) {
    const pages = this.pages(i, title, msg, code), total = this.def.learnCount;
    this.page = this.card === i ? (this.page + 1) % pages.length : 0; this.card = i; this.more = this.page < pages.length - 1;
    if (!this.more) this.seen.add(i);
    sfx.tap(); const done = this.seen.size === total && !this.more, o = pages[this.page];
    show({ page: `${this.page + 1}/${pages.length}`, ...o, out: done ? t('ui.seenAll') : o.out ?? t('ui.seen', { n: this.seen.size, total }) });
  }
  /** Mga pahina ng isang card: ano ito -> bawat bahagi -> ikaw ang bahala sa pangalan (kung may pinapangalanan). */
  pages(i, title, msg, code) {
    const { parts, also } = LESSONS[this.L.id][this.def.data](words(), this.d)[i];
    const rows = parts.map(([tok, kind, role, type]) => ({ tok, kind, text: t('part.' + role, { type }) }));
    const all = [{ title, msg, code: [t('ui.example'), ...code] }, { title: t('ui.parts', { card: title }), msg: '', code, parts, rows, say: rows.map(r => `${r.tok}: ${r.text}`).join('. '), legend: this.L.name }];
    if (also) {
      const odd = also.to.reduce((a, b) => t('also.or', { a, b }));
      all.push({ title: t('ui.yourName'), msg: t('also.' + also.kind, { good: also.from, odd, what: also.what ? t('what.' + also.what) : '' }), code: versions(also, code).flat(), parts: [also.from, ...also.to].map(n => [n, 'n']), out: t('also.rule') });
    }
    return all;
  }
  bad(o) { this.miss++; this.hint(o); }
  hint(o) { sfx.bad(); this.shake = 1; this.byte.react('bad'); show({ bad: true, ...o }); }
  solved(o) { this.setStep('tried'); this.onlyButtons(); sfx.win(); this.burst(); this.byte.react('win'); show(o); }

  run() {
    if (this.step === 'learn') {
      // R2: susunod na pahina, tapos ang susunod na card na hindi pa tapos
      if (this.more) return this.lessons[this.card]();
      const next = this.lessons.findIndex((_, i) => !this.seen.has(i)); if (next >= 0) return this.lessons[next]();
      this.setStep('try'); this.t0 = performance.now(); sfx.ok(); this.def.startTry(this);
    } else if (this.step === 'try') this.def.runTry(this);
    else if (this.step === 'tried') this.startFix();
    else if (this.step === 'fix') this.testFix();
    else this.onLeave();
  }
  startFix() {
    this.setStep('fix'); this.def.startFix(this); this.rounds = this.def.rounds?.(this) ?? [this.def.fix(this)]; this.round = 0; this.nextBug();
  }
  get choice() { return this.order?.[this.opt]; }
  nextBug() {
    this.onlyButtons(); if (this.fixP) this.room.remove(this.fixP.mesh);
    const f = this.f = this.rounds[this.round]; this.opt = 0;
    // Ang may bug ang laging una; random ang ayos ng iba para hindi mahulaan ang sagot.
    this.order = Math.random() < .5 ? [0, 1, 2] : [0, 2, 1];
    const p = this.fixP = new Panel(4, .75, 200, (g, w, h) => {
      plate(g, w, h, CREAM, '#b8402b', 22); g.textAlign = 'center'; g.fillStyle = INK; fit(g, f.options[this.choice], mono, 50, w - 170); g.fillText(f.options[this.choice], w / 2, h / 2 + 3);
      g.font = sans(46, 800); g.fillStyle = '#b8402b'; g.fillText('◀', 48, h / 2); g.fillText('▶', w - 48, h / 2);
    });
    p.mesh.position.set(0, 1.3, -3.6); this.room.add(p.mesh);
    target(p.mesh, 'fix', () => this.cycle(1), on => p.mesh.scale.setScalar(on ? 1.06 : 1), { repeat: true });
    this.fixInfo(f.intro, f.results[0], true);
  }
  fixCode() { return [...(this.f.before ?? []), this.f.options[this.choice], ...this.f.rest]; }
  fixInfo(msg, out, bad) { show({ title: t('ui.findBug'), msg, code: this.fixCode(), hi: this.f.before?.length ?? 0, out, bad }); }
  cycle(d) {
    if (this.step !== 'fix') return; const n = this.f.options.length;
    this.opt = (this.opt + d + n) % n; this.fixP.redraw(); sfx.tap(); this.fixInfo(t('ui.tryFix'), '', false);
  }
  testFix() {
    this.def.onFix?.(this, this.choice);
    if (this.choice !== this.f.correct) { this.miss++; sfx.bad(); this.shake = 1; this.byte.react('bad'); this.fixInfo(this.f.why(this.choice), this.f.results[this.choice], true); return; }
    this.def.onRound?.(this, this.round);
    if (++this.round < this.rounds.length) { sfx.win(); this.byte.react('win'); this.nextBug(); } else this.finish();
  }
  finish() {
    const sec = Math.round((performance.now() - this.t0) / 1000), score = scoreFor(this.miss);
    this.setStep('end'); this.onlyButtons(); setScore(this.L.id, this.def.n, score, { miss: this.miss, sec }); sfx.win(); this.burst(); this.byte.react('win');
    show({ title: t('ui.endTitle', { n: this.def.n }), msg: t('ui.endMsg', { score, miss: this.miss, sec }), code: this.fixCode(), out: this.f.results[this.choice] });
  }
  back() {
    if (this.step === 'try' && this.def.release(this)) return;
    if (this.step === 'end' || performance.now() - this.left < 4000) { sfx.tap(); this.onLeave(); return; }
    this.left = performance.now(); sfx.tap(); const old = board.title, warn = t('ui.backAgain'); board.title = warn; boardPanel.redraw();
    this.timer = setTimeout(() => { if (board.title === warn) { board.title = old; boardPanel.redraw(); } }, 4000);
  }
  burst() {
    if (calm) return;
    for (let i = 0; i < 40; i++) {
      const m = mesh(new THREE.BoxGeometry(.09, .09, .02), new THREE.MeshBasicMaterial({ color: ['#ffc93c', '#e4572e', '#8fd3c4', '#fff6df'][i % 4] }), (Math.random() - .5) * 4, 1.5, -4.2, this.room);
      m.userData.v = new THREE.Vector3((Math.random() - .5) * 2, 3 + Math.random() * 3, Math.random() * 1.2); this.sparks.push(m);
    }
  }
  frame(time, dt) {
    const go = this.step === 'tried' || this.step === 'end';
    if (!calm) {
      this.gears.forEach(([g, s]) => { g.rotation.z += dt * s * (go ? 1.6 : .35); });
      this.belts.forEach(b => { b.position.x += dt * (go ? 1 : .15); if (b.position.x > 3.5) b.position.x -= 7; });
    }
    this.shake = Math.max(0, this.shake - dt * 2.5); this.room.position.x = calm ? 0 : Math.sin(time / 22) * this.shake * .03;
    this.sparks = this.sparks.filter(m => {
      m.userData.v.y -= 6 * dt; m.position.addScaledVector(m.userData.v, dt); m.rotation.x += dt * 6;
      if (m.position.y > 0) return true;
      this.room.remove(m); m.geometry.dispose(); m.material.dispose(); return false;
    });
    this.byte.frame(time, dt); this.def.frame(this, time, dt);
  }
  dispose() { setCodeLang(''); clearTimeout(this.timer); this.room.position.x = 0; scene.remove(boardPanel.mesh); }
}
