// Pinapatakbo ang totoong JavaScript (V8) at itinutugma sa ipinapakita ng laro.
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import js from '../src/data/javascript.js';
import { scoreFor } from '../src/core/score.js';
import { WORDS, perms } from './helpers.js';

/** Bawat linyang nilabas, pinagdugtong ng ' | '. max: ilang linya bago patigilin ang loop na walang hinto. */
function run(lines, max = 50) {
  const out = [], console = { log: (...a) => { if (out.length === max) throw 'tama na'; out.push(a.map(String).join(' ')); } };
  try { new vm.Script(lines.join('\n')).runInNewContext({ console, prompt: () => 'Ana' }); } catch (e) { out.push(e === 'tama na' ? '...' : `${e.name}: ${e.message}`); }
  return out.join(' | ');
}
const fixes = (f, top = []) => f.options.forEach((o, i) => assert.equal(run([...top, ...(f.before ?? []), o, ...f.rest]), f.results[i], o));
const learn = d => d.learn.flatMap(x => x.code).forEach(c => { const [e, v] = c.split(/ +\/\/ /); if (v && !v.includes('=')) assert.equal(run(['let nums = [7, 8, 9];', ...(d.defs ?? []), `console.log(${e});`]), v, c); });

for (const [l, w] of Object.entries(WORDS)) {
  test(`JavaScript Level 1 at 2: lahat ng ayos (${l})`, () => {
    const s = js.sign(w), b = js.boxes(w); for (const o of perms([0, 1, 2])) assert.equal(run(o.map(i => s.lines[i])), s.run(o).out); fixes(s.fix);
    for (const o of perms([0, 1, 2, 3])) assert.equal(run([...b.names.map((n, i) => b.line(n, b.values[o[i]])), ...b.print]), b.output(o)); fixes(b.fix);
  });
  test(`JavaScript Level 3 at 4 (${l})`, () => {
    const m = js.mixer(w), d = js.doors(w); m.ops.forEach((op, v) => assert.equal(run([m.line('x', op), 'console.log(x);']), String(m.calc(v)))); fixes(m.fix); learn(m);
    for (const age of [...d.ages, 12, 17]) { assert.equal(run([`let age = ${age}, ${w.door};`, ...d.code, `console.log(${w.door});`]), d.names[d.door(age)]); for (const x of d.trace(age).split(' | ')) { const [e, v] = x.split(': '); assert.equal(run([`console.log(${e});`]), v); } } fixes(d.fix); learn(d);
  });
  test(`JavaScript Level 5 hanggang 8 (${l})`, () => {
    const r = js.rail(w), s = js.shelf(w), m = js.machine(w);
    for (const slot of [[0, 1, 2], [0, 1, 3]]) assert.equal(run(r.code(slot.map(v => r.parts[v])), slot[2] === 3 ? 3 : 50), r.run(slot).out); fixes(r.fix); learn(r);
    for (const slot of [...perms([0, 1, 2, 3]), [4, 0, 1, 2], [2, 0, 3, 4]]) assert.equal(run([...s.setup, ...slot.map(s.line)]), s.run(slot).out); fixes(s.fix); learn(s);
    for (const i of [0, 1, 2]) for (const j of [0, 1, 2]) assert.equal(run([...m.defs, ...m.calls(m.names[i], m.names[j]), 'console.log(b);']), String(m.apply(j, m.apply(i, 3)))); fixes(m.fix); learn(m);
    js.factory(w).rounds.forEach(f => fixes(f));
  });
  test(`JavaScript Level 9 hanggang 11 (${l})`, () => {
    const b = js.blueprint(w), v = js.vault(w), f = js.family(w), all = [true, true, true, true], print = e => `console.log(${e});`;
    assert.equal(run(b.code(all)), b.out); fixes(b.fix, ['class Robot { constructor(name, color) { this.name = name; this.color = color; } }']);
    assert.equal(run(['class Robot {', ...b.learn[1].code.slice(1, 3), ...b.learn[2].code, ...b.learn[3].code, '}', ...b.learn[4].code, `a.${w.greet}(); b.${w.greet}();`]), 'Byte | Bit');
    assert.equal(run([...v.code(all), 'let r = new Robot(); r.setBattery(80);', print('r.getBattery()')]), '80'); fixes(v.fix, v.code(all));
    assert.equal(run(['class Robot {', ...v.learn[0].code, ...v.learn[2].code, ...v.learn[3].code, '}', 'let r = new Robot(); r.setBattery(999);', print('r.getBattery()')]), '50');
    assert.equal(run([...f.code, ...f.classes.map(c => print(`new ${c}().act()`))]), f.says.join(' | ')); fixes(f.fix);
    assert.equal(run([...f.code, f.learn[3].code[0], print('r.act()')]), w.dance);
    assert.equal(run(['class Robot { constructor(n) { this.name = n; } act() { return "Beep"; } }', 'class Dancer extends Robot {', ...f.learn[1].code, ...f.learn[2].code, '}', 'let d = new Dancer("Bit");', print('d.name + d.act()')]), 'Bit' + w.dance);
  });
}
test('sa tamang ayos lang lumalabas ang tamang output', () => {
  const d = js.boxes(WORDS.tl), right = d.output([0, 1, 2, 3]);
  assert.equal(perms([0, 1, 2, 3]).filter(s => d.output(s) === right).length, 1);
});
test('score', () => assert.deepEqual([0, 1, 6, 20].map(scoreFor), [100, 90, 40, 40]));
