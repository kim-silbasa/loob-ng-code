import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { QUIZ } from '../src/data/quiz.js';
import tl from '../src/i18n/tl.js';
import { CODE_OK, UNKNOWN, newCode, newPerson, newTest, recordLevel, scoreTest, toCSV } from '../src/study/records.js';

test('16 tanong, 2 bawat level, 4 na magkakaibang choice', () => {
  assert.equal(QUIZ.length, 16);
  for (let n = 1; n <= 8; n++) assert.equal(QUIZ.filter(q => q.level === n).length, 2);
  for (const q of QUIZ) { assert.equal(new Set(q.choices).size, 4); assert.ok(tl['quiz.' + q.id]); q.choices.filter(c => c[0] === '@').forEach(c => assert.ok(tl[c.slice(1)], c)); }
});
test('code ng kalahok', () => { for (let i = 0; i < 200; i++) assert.match(newCode(), CODE_OK); assert.doesNotMatch('=SUM(A1)', CODE_OK); });
test('score, ulit na laro, at CSV', () => {
  const p = newPerson('K-1'), done = right => ({ ...newTest(), lang: 'tl', sec: 61.4, end: 'x', answers: Object.fromEntries(QUIZ.map((q, i) => [q.id, i < right ? 0 : i % 2 ? 2 : UNKNOWN])) });
  p.pre = { ...done(4), end: null }; assert.equal(scoreTest(p.pre), null); // hindi pa tapos
  p.pre = done(4); p.post = done(12);
  recordLevel(p, 'java', 3, { score: 60, miss: 4, sec: 90 }); recordLevel(p, 'java', 3, { score: 100, miss: 0, sec: 20 }); recordLevel(p, 'java', 9, { score: 80, miss: 2, sec: 30 }); // hindi kasama ang OOP sa bilang
  recordLevel(p, 'python', 2, { score: 90, miss: 1, sec: 9 });
  const [h, a, b] = toCSV([p, newPerson('K-2')]).trim().split('\r\n').map(l => l.split(',')), v = (r, k) => r[h.indexOf(k)];
  assert.deepEqual([a.length, b.length], [h.length, h.length]); assert.equal(new Set(h).size, h.length);
  assert.deepEqual(['pre_score', 'post_score', 'gain', 'pre_sec', 'pre_unknown', 'levels_done', 'l3_first', 'l3_best', 'l3_miss', 'l3_sec', 'l3_tries'].map(k => v(a, k)), ['4', '12', '8', '61', '6', '1', '60', '100', '4', '90', '2']);
  assert.deepEqual([v(b, 'pre_score'), v(b, 'gain'), v(b, 'pre_q1')], ['', '', '']);
});
test('tama sa totoong Java ang answer key', { skip: spawnSync('javac', ['-version']).status !== 0 && 'walang JDK' }, () => {
  const dir = 'tests/output/quiz'; mkdirSync(dir, { recursive: true });
  const get = id => QUIZ.find(q => q.id === id), out = c => `System.out.print(${c});`;
  // [mga linya, inaasahang output]; mga choice na hindi dapat ma-compile ay nasa bad
  const good = [2, 4, 5, 6, 7, 10, 11].map(id => [get(id).code, get(id).choices[0]]);
  good.push([[get(1).choices[0].replace('println', 'print')], 'Hi'], [[get(3).choices[0], out('x')], '25'], [get(9).code, '*'.repeat(+get(9).choices[0])], [[get(13).code[4]], get(13).choices[0]]);
  get(8).choices.forEach((c, i) => good.push([[...get(8).code, out(c)], String(i === 0)]));
  [['15'], ['ArrayIndexOutOfBoundsException'], null, ['ArrayIndexOutOfBoundsException']].forEach((w, i) => w && good.push([[...get(12).code, out(get(12).choices[i])], w[0]]));
  good.push([get(15).code, '1234']); ['12345', '123', ''].forEach((w, i) => good.push([[get(15).code[0].replace('i < 5', get(15).choices[i]), ...get(15).code.slice(1)], w]));
  good.push([get(16).code.map(l => l.replace('age = 18)', 'age == 18)')), 'OK']);
  const bad = [...[1, 2, 3].map(i => [get(1).choices[i]]), ...[1, 2, 3].map(i => [get(3).choices[i]]), [...get(12).code, out(get(12).choices[2])], [get(15).code[0].replace('i < 5', get(15).choices[3]), '}'], get(16).code];
  writeFileSync(`${dir}/Good.java`, `public class Good {\n${get(13).code.slice(0, 3).join('\n')}\npublic static void main(String[] z) {\n${good.map(([c]) => `try {\n${c.join('\n')}\n} catch (RuntimeException e) { System.out.print(e.getClass().getSimpleName()); }\nSystem.out.println();`).join('\n')}\n} }`);
  const r = spawnSync('java', [`${dir}/Good.java`], { encoding: 'utf8' }); assert.equal(r.status, 0, r.stderr);
  assert.deepEqual(r.stdout.split(/\r?\n/).slice(0, good.length), good.map(g => g[1]));
  writeFileSync(`${dir}/Bad.java`, bad.map((c, i) => `class B${i} { void run() { ${c.join(' ')} } }`).join('\n'));
  const e = spawnSync('javac', ['-d', dir, `${dir}/Bad.java`], { encoding: 'utf8' });
  assert.deepEqual([...new Set([...e.stderr.matchAll(/Bad\.java:(\d+): error/g)].map(m => +m[1]))], bad.map((_, i) => i + 1));
});
