import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import tl from '../src/i18n/tl.js';
import en from '../src/i18n/en.js';

test('pareho ang keys ng Tagalog at English', () => assert.deepEqual(Object.keys(tl).sort(), Object.keys(en).sort()));
test('walang blangko, at pareho ang {placeholder}', () => {
  const vars = s => (s.match(/\{\w+\}/g) ?? []).sort();
  for (const k in tl) { assert.ok(tl[k].trim() && en[k].trim(), k); assert.deepEqual(vars(tl[k]), vars(en[k]), k); }
});
test('may text ang bawat key na ginagamit sa code', () => {
  const files = readdirSync('src', { recursive: true }).filter(f => f.endsWith('.js')).map(f => 'src/' + f).concat('index.html');
  for (const f of files) for (const m of readFileSync(f, 'utf8').matchAll(/(?:\bt\(|data-t=")['"]?([\w.]+\w)['"]\s*[,)>\s]/g)) assert.ok(tl[m[1]], `${f}: ${m[1]}`);
});
test('may text ang mga key na binubuo habang naglalaro', async () => {
  const java = (await import('../src/data/java.js')).default, { pickWords } = await import('../src/i18n/index.js'), w = pickWords(tl);
  for (const l of ['sign', 'mixer', 'doors', 'rail', 'shelf', 'machine', 'blueprint', 'vault', 'family']) { java[l](w).learn.forEach((_, i) => assert.ok(tl[`${l}.java.${i}`], l + i)); for (const i of [0, 1]) assert.ok(tl[`${l}.fix.${i}`], l); }
  java.factory(w).rounds.forEach((_, n) => ['story.' + n, `why.${n}.0`, `why.${n}.1`].forEach(k => assert.ok(tl['factory.' + k], k)));
});
test('kumpleto ang 11 level at paliwanag sa bawat language, at may pinapalitan ang bawat key@language', async () => {
  const { LANGS } = await import('../src/data/index.js'), { pickWords } = await import('../src/i18n/index.js'), w = pickWords(tl);
  for (const [id, L] of Object.entries(LANGS)) for (const l of ['sign', 'mixer', 'doors', 'rail', 'shelf', 'machine', 'blueprint', 'vault', 'family']) L[l](w).learn.forEach((_, i) => assert.ok(tl[`${l}.${id}.${i}`], id + l + i));
  for (const s of [tl, en]) for (const [k, v] of Object.entries(s)) { if (/[.@]javascript/.test(k)) assert.doesNotMatch(v, /\bJava\b/, k); if (/[.@]python/.test(k) && k !== 'family.fix.1@python') assert.doesNotMatch(v, /Java/, k); }
  for (const k in tl) if (k.includes('@')) assert.ok(tl[k.split('@')[0]], k);
});
test('may kahulugan ang bawat salita sa glossary, at may linya si Byte', async () => {
  const { TERMS } = await import('../src/data/glossary.js'); assert.equal(new Set(TERMS.map(x => x[0])).size, 24);
  const { cardsOf } = await import('../src/data/glossary.js'), { LESSONS } = await import('../src/data/lessons.js'), { LANGS } = await import('../src/data/index.js'), { pickWords } = await import('../src/i18n/index.js'), w = pickWords(tl);
  for (const id in LANGS) { // nasa glossary ang bawat card ng bawat level
    const have = new Set(TERMS.flatMap(x => cardsOf(x, id)).map(c => c.join('.')));
    for (const [data, f] of Object.entries(LESSONS[id])) f(w, LANGS[id][data](w)).forEach((_, i) => assert.ok(have.delete(`${data}.${i}`), `${id} ${data} ${i}`));
    assert.equal(have.size, 0);
  }
  for (const [k] of TERMS) assert.ok(tl['term.' + k] && tl[`term.${k}.is`], k);
  for (const m of ['bad', 'win', 'joke']) for (let i = 0; i < 4; i++) assert.ok(tl[`byte.${m}.${i}`], m + i);
});
