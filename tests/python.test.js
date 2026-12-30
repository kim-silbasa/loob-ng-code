// Pinapatakbo ang totoong Python (Pyodide) at itinutugma sa ipinapakita ng laro.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadPyodide } from 'pyodide';
import py from '../src/data/python.js';
import { WORDS, perms } from './helpers.js';

const p = await loadPyodide();
p.runPython(`
import io, contextlib, builtins
def _go(src, answer):
    out = io.StringIO(); builtins.input = lambda *a: answer
    with contextlib.redirect_stdout(out):
        try: exec(compile(src, "laro.py", "exec"), {})
        except BaseException as e: print(("" if out.getvalue().endswith("\\n") or not out.getvalue() else "\\n") + type(e).__name__ + ": " + (str(e.msg) if isinstance(e, SyntaxError) else str(e)))
    return out.getvalue()
`);
const go = p.globals.get('_go'), run = (lines, answer = '') => go(lines.join('\n'), answer).trim().split('\n').join(' | ');
const fixes = (f, top = []) => f.options.forEach((o, i) => assert.equal(run([...top, ...(f.before ?? []), o, ...f.rest]), f.results[i], o));
const learn = d => d.learn.flatMap(x => x.code).forEach(c => { const [e, v] = c.split(/ +# /); if (v && !v.includes('=')) assert.equal(run(['nums = [7, 8, 9]', ...(d.defs ?? []), `print(${e})`]), v, c); });

for (const [l, w] of Object.entries(WORDS)) {
  test(`Python Level 1: lahat ng ayos ng linya (${l})`, () => { const d = py.sign(w); for (const o of perms([0, 1, 2])) assert.equal(run(o.map(i => d.lines[i]), 'Ana'), d.run(o).out); fixes(d.fix); });
  test(`Python Level 2: lahat ng ayos ng kahon (${l})`, () => { const d = py.boxes(w); for (const s of perms([0, 1, 2, 3])) assert.equal(run([...d.names.map((n, i) => d.line(n, d.values[s[i]])), ...d.print]), d.output(s)); fixes(d.fix); });
  test(`Python Level 3 at 4 (${l})`, () => {
    const m = py.mixer(w), d = py.doors(w); m.ops.forEach((op, v) => assert.equal(run([m.line('x', op), 'print(x)']), String(m.calc(v)))); fixes(m.fix); learn(m);
    for (const age of [...d.ages, 12, 17]) { assert.equal(run([`age = ${age}`, ...d.code, `print(${w.door})`]), d.names[d.door(age)]); for (const x of d.trace(age).split(' | ')) { const [e, v] = x.split(': '); assert.equal(run([`print(${e})`]), v); } } fixes(d.fix); learn(d);
  });
  test(`Python Level 5: lahat ng puwedeng range (${l})`, () => {
    const d = py.rail(w); let ok = 0;
    for (const s of new Set(perms([0, 1, 2, 3]).map(x => x.slice(0, 3).join()))) { const slot = s.split(',').map(Number), r = d.run(slot); assert.equal(run(d.code(slot.map(v => d.parts[v]))), r.out); if (!r.why) { ok++; assert.deepEqual(slot, [0, 1, 2]); } }
    assert.equal(ok, 1); fixes(d.fix); learn(d);
  });
  test(`Python Level 6 hanggang 8 (${l})`, () => {
    const s = py.shelf(w), m = py.machine(w); for (const slot of perms([0, 1, 2, 3])) assert.equal(run([...s.setup, ...slot.map(s.line)]), s.run(slot).out);
    assert.equal(run([...s.setup, s.line(4)]), s.run([4, 0, 1, 2]).out); fixes(s.fix); learn(s);
    for (const i of [0, 1, 2]) for (const j of [0, 1, 2]) assert.equal(run([...m.defs, ...m.calls(m.names[i], m.names[j]), 'print(b)']), String(m.apply(j, m.apply(i, 3)))); fixes(m.fix); learn(m);
    py.factory(w).rounds.forEach(f => fixes(f));
  });
  test(`Python Level 9 hanggang 11 (${l})`, () => {
    const b = py.blueprint(w), v = py.vault(w), f = py.family(w), all = [true, true, true, true], tab = a => a.map(x => '    ' + x);
    assert.equal(run(b.code(all)), b.out); fixes(b.fix, ['class Robot:', '    def __init__(self, name, color): self.name = name; self.color = color']);
    assert.equal(run(['class Robot:', ...tab(b.learn[1].code), ...tab(b.learn[3].code), ...b.learn[4].code, `a.${w.greet}(); b.${w.greet}()`]), 'Byte | Bit');
    assert.equal(run([...v.code(all), 'r = Robot(); r.set_battery(80)', 'print(r.get_battery())']), '80'); fixes(v.fix, v.code(all));
    assert.equal(run(['class Robot:', '    def __init__(self):', '        ' + v.learn[0].code[0], ...tab(v.learn[2].code), ...tab(v.learn[3].code), 'r = Robot(); r.set_battery(999)', 'print(r.get_battery())']), '50');
    assert.equal(run([...f.code, ...f.classes.map(c => `print(${f.call(c)})`)]), f.says.join(' | ')); fixes(f.fix);
    assert.equal(run([...f.code, f.learn[3].code[0], 'print(r.act())']), w.dance);
    assert.equal(run(['class Robot:', '    def __init__(self, n): self.name = n', 'class Dancer(Robot):', ...tab(f.learn[1].code), ...tab(f.learn[2].code), 'd = Dancer("Bit")', 'print(d.name + d.act())']), 'Bit' + w.dance);
  });
}
