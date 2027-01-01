// Ang hati-hating paliwanag: tugma ba ang bawat bahagi sa code, at gumagana ba talaga ang ibang pangalan?
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { loadPyodide } from 'pyodide';
import { LANGS } from '../src/data/index.js';
import { LESSONS, cardCode, versions, spans } from '../src/data/lessons.js';
import tl from '../src/i18n/tl.js';
import { WORDS } from './helpers.js';

const LEVELS = ['sign', 'boxes', 'mixer', 'doors', 'rail', 'shelf', 'machine', 'blueprint', 'vault', 'family'];
function* cards(id, w) { for (const l of LEVELS) { const d = LANGS[id][l](w), all = LESSONS[id][l](w, d); assert.equal(all.length, (d.learn ?? d.names).length, id + l); for (const [k, c] of all.entries()) yield { at: `${id} ${l} ${k}`, l, ...c, code: cardCode(d, k) }; } }

test('bawat bahagi ay nasa code, may kulay, at may paliwanag', () => {
  for (const id in LANGS) for (const w of Object.values(WORDS)) for (const c of cards(id, w)) {
    assert.ok(c.parts.length >= 2 && c.parts.length <= 6, c.at);
    const colored = c.code.flatMap(x => spans(x, c.parts)); assert.equal(colored.map(s => s[0]).join(''), c.code.join(''), c.at);
    for (const [tok, kind, role] of c.parts) {
      assert.ok(tl['part.' + role], `${c.at}: part.${role}`); assert.ok('fnvs'.includes(kind), c.at);
      for (const s of /^\S \S$/.test(tok) ? tok.split(' ') : [tok]) assert.ok(role === 'answer' ? c.code.join().includes(tok) : colored.some(([x, k]) => k === kind && x.includes(s)), `${c.at}: wala ang ${tok}`);
    }
    if (c.also) { const v = versions(c.also, c.code).map(x => x.join('\n')); assert.equal(new Set(v).size, c.also.to.length + 1, c.at); assert.ok(tl['also.' + c.also.kind], c.at); }
  }
});
const all = (id, w) => [...cards(id, w)].filter(c => c.also).flatMap(c => versions(c.also, c.code).map(code => ({ ...c, code })));
/* ilagay ang piraso sa buong program: may kailangan itong class, array, o Robot */
test('gumagana ang lahat ng pangalan sa JavaScript', () => {
  for (const w of Object.values(WORDS)) for (const c of all('javascript', w)) {
    const s = c.code.join('\n'), method = c.l === 'blueprint' && c.also.kind === 'fn';
    vm.runInNewContext(`{ ${method ? `class T { ${s} }` : `${/class (Robot|Machine|Dog)\b(?! ext)/.test(s) ? '' : 'class Robot { constructor(n) { this.name = n; } }'} ${c.also.kind === 'item' ? 'let nums = [7];' : ''} ${s}`} }`, { console: { log() {} }, prompt: () => 'Ana' });
  }
});
test('gumagana ang lahat ng pangalan sa Python', async () => {
  const p = await loadPyodide(); p.setStdin({ stdin: () => 'Ana' }); p.setStdout({ batched() {} });
  for (const w of Object.values(WORDS)) for (const c of all('python', w)) p.runPython(`class Robot:\n    def __init__(self, n): self.name = n\nnums = [7]\n${c.code.join('\n')}`);
});
test('tanggap ng totoong Java ang lahat ng pangalan', { skip: spawnSync('javac', ['-version']).status !== 0 && 'walang JDK' }, () => {
  const body = Object.values(WORDS).flatMap(w => all('java', w)).map((c, n) => {
    const s = c.code.join('\n'), k = c.also.kind, robot = 'static class Robot { String name; Robot(String n) { name = n; } Robot() { } }';
    const inner = k === 'class' ? `${c.l === 'family' ? robot : ''} static ${s}` : k === 'attr' ? `static ${s}` : k === 'param' || k === 'fn' ? `String name; ${s}` : `${robot} void go() { java.util.Scanner in = new java.util.Scanner(System.in); ${s} }`;
    return `class C${n} { ${inner} }`;
  });
  mkdirSync('tests/output/lessons', { recursive: true }); writeFileSync('tests/output/lessons/Names.java', body.join('\n'));
  const r = spawnSync('javac', ['-d', 'tests/output/lessons', 'tests/output/lessons/Names.java'], { encoding: 'utf8' }); assert.equal(r.status, 0, r.stderr);
});
