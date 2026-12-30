// Kino-compile ng totoong javac ang bawat posibleng ilagay ng player.
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import java from '../src/data/java.js';
import { WORDS } from './helpers.js';

const dir = 'tests/output/java'; mkdirSync(dir, { recursive: true });
const has = spawnSync('javac', ['-version']).status === 0;
const cls = (n, lines) => `class ${n} { static void run() {\n${lines.join('\n')}\n} }`;

test('tugma ang mga error ng javac', { skip: !has && 'walang JDK' }, () => {
  const lines = [], want = {}; const d = java.boxes(WORDS.tl);
  const add = (src, err) => { lines.push(`class T${lines.length} { static void run() { ${src} } }`); if (err) want[lines.length] = err; };
  for (let v = 0; v < 4; v++) for (let b = 0; b < 4; b++) add(d.line(d.names[b], d.values[v]), d.reject(v, b));
  add([d.fix.options[1], ...d.fix.rest].join(' '), d.fix.results[1]);
  writeFileSync(`${dir}/Bad.java`, lines.join('\n'));
  const r = spawnSync('javac', ['-d', dir, `${dir}/Bad.java`], { encoding: 'utf8' }), got = {};
  for (const m of r.stderr.matchAll(/Bad\.java:(\d+): (error: .*)/g)) got[m[1]] = m[2].trim();
  assert.deepEqual(got, want);
});
test('tugma ang output ng Java', { skip: !has && 'walang JDK' }, () => {
  const progs = [], want = [];
  for (const w of Object.values(WORDS)) {
    const d = java.boxes(w);
    progs.push([...d.names.map((n, i) => d.line(n, d.values[i])), ...d.print]); want.push(...d.output().split(' | '));
    for (const i of [0, 2]) { progs.push([d.fix.options[i], ...d.fix.rest]); want.push(d.fix.results[i]); }
  }
  writeFileSync(`${dir}/Good.java`, `public class Good { public static void main(String[] a) { ${progs.map((_, i) => `G${i}.run();`).join(' ')} } }\n` + progs.map((p, i) => cls('G' + i, p)).join('\n'));
  const c = spawnSync('javac', ['-d', dir, `${dir}/Good.java`], { encoding: 'utf8' }); assert.equal(c.status, 0, c.stderr);
  const r = spawnSync('java', ['-cp', dir, 'Good'], { encoding: 'utf8' }); assert.deepEqual(r.stdout.trim().split(/\r?\n/), want);
});

const full = f => i => [...(f.before ?? []), f.options[i], ...f.rest];
const jrun = (name, lines, input = '') => {
  const d = `${dir}/${name}`; mkdirSync(d, { recursive: true });
  writeFileSync(`${d}/M.java`, `import java.util.Scanner;\npublic class M { public static void main(String[] a) {\n${lines.join('\n')}\n} }`);
  const r = spawnSync('java', [`${d}/M.java`], { encoding: 'utf8', input });
  return r.status === 0 ? r.stdout.trim().split(/\r?\n/).join(' | ') : (r.stderr.match(/error: .*/)?.[0] ?? r.stderr).trim();
};
for (const [l, w] of Object.entries(WORDS)) test(`Levels 1, 3, 4: tugma sa totoong Java (${l})`, { skip: !has && 'walang JDK' }, () => {
  const s = java.sign(w), m = java.mixer(w), d = java.doors(w);
  // pinagsama sa iisang program ang mga walang error para mabilis
  const block = x => ['{', ...x, '}'], good = [], want = [];
  m.ops.forEach((op, v) => { good.push(block([m.line('x', op), 'System.out.println(x);'])); want.push(String(m.calc(v))); });
  for (const f of [m.fix, d.fix]) f.options.forEach((_, i) => { good.push(block(full(f)(i))); want.push(f.results[i]); });
  good.push(block(full(s.fix)(2))); want.push(s.fix.results[2]);
  for (const age of [...d.ages, 12, 17]) { good.push(block([`int age = ${age}; String ${w.door};`, ...d.code, `System.out.println(${w.door});`])); want.push(d.names[d.door(age)]); }
  for (const c of [...m.learn, ...d.learn].flatMap(x => x.code)) { const [e, r] = c.split('//').map(x => x.trim()); if (r) { good.push(block([`System.out.println(${e});`])); want.push(r); } }
  assert.deepEqual(jrun(l + 'good', good.flat()).split(' | '), want);
  assert.equal(jrun(l + 'ask', [...s.setup, ...s.lines], 'Ana\n'), s.run([0, 1, 2]).out);
  if (l === 'tl') return; // pareho ang mga error sa dalawang wika
  assert.equal(jrun(l + 'late', [...s.setup, s.lines[1], s.lines[2], s.lines[0]], 'Ana\n'), s.run([1, 2, 0]).out);
  assert.equal(jrun(l + 'e1', [...s.setup, s.lines[0], s.lines[2], s.lines[1]]), s.run([0, 2, 1]).out);
  for (const i of [0, 1]) assert.equal(jrun(l + 'f' + i, full(s.fix)(i)), s.fix.results[i]);
});

/* Pinagsasama sa isang program; hinuhuli ang Exception para maipakita ang mensahe. */
const batch = (name, blocks, methods = []) => {
  const d = `${dir}/${name}`; mkdirSync(d, { recursive: true });
  const body = blocks.map(b => `try {\n${b.join('\n')}\nSystem.out.println("~");\n} catch (RuntimeException e) { System.out.println(e.getClass().getSimpleName() + ": " + e.getMessage() + "\\n~"); }`);
  writeFileSync(`${d}/M.java`, `public class M {\n${methods.join('\n')}\npublic static void main(String[] a0) {\n${body.join('\n')}\n} }`);
  const r = spawnSync('java', [`${d}/M.java`], { encoding: 'utf8' }); assert.equal(r.status, 0, r.stderr);
  return r.stdout.split('~').slice(0, -1).map(s => s.trim().split(/\r?\n/).join(' | '));
};
for (const [l, w] of Object.entries(WORDS)) test(`Levels 5-8: tugma sa totoong Java (${l})`, { skip: !has && 'walang JDK' }, () => {
  const r = java.rail(w), s = java.shelf(w), m = java.machine(w), f = java.factory(w), blocks = [], want = [];
  const add = (b, x) => { blocks.push(b); want.push(x); };
  add(r.code([0, 1, 2].map(i => r.parts[i])), r.run([0, 1, 2]).out);
  for (const slot of [[2, 0, 3, 1], [0, 1, 2, 3], [3, 1, 0, 2]]) add([...s.setup, ...slot.map(s.line)], s.run(slot).out);
  add([...s.setup, s.line(4)], s.run([4, 0, 1, 2]).out);
  for (const x of [r.fix, s.fix]) x.options.forEach((_, i) => add(full(x)(i), x.results[i]));
  m.fix.options.forEach((o, i) => add([o, ...m.fix.rest], m.fix.results[i]));
  for (const i of [0, 1, 2]) for (const j of [0, 1, 2]) add([...m.calls(m.names[i], m.names[j]), 'System.out.println(b);'], String(m.apply(j, m.apply(i, 3))));
  for (const x of f.rounds) x.options.forEach((_, i) => { if (!x.results[i].startsWith('error')) add(full(x)(i), x.results[i]); });
  for (const { code } of [...r.learn, ...s.learn, ...m.learn]) for (const c of code) { const [e, v] = c.split('//').map(z => z.trim()); if (v && !v.includes('=')) add(['int[] nums = {7, 8, 9};', `System.out.println(${e});`], v); }
  assert.deepEqual(batch(l + 'late8', blocks, [...m.defs, m.fix.before.join('\n')]), want);
  if (l === 'tl') return;
  const errs = f.rounds.flatMap(x => x.options.map((_, i) => [full(x)(i), x.results[i]])).filter(x => x[1].startsWith('error'));
  errs.forEach(([c, e], i) => assert.equal(jrun('e8' + i, c), e));
});
test('iisa lang ang tamang pares ng makina', () => {
  const m = java.machine(WORDS.tl), ok = [0, 1, 2].flatMap(i => [0, 1, 2].filter(j => i !== j && m.apply(j, m.apply(i, 3)) === 16).map(j => [i, j]));
  assert.deepEqual(ok, [[1, 2]]);
});
