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
test('kumpleto ang paliwanag sa Python, at may pinapalitan ang bawat key@python', async () => {
  const py = (await import('../src/data/python.js')).default, { pickWords } = await import('../src/i18n/index.js'), w = pickWords(tl);
  for (const l of ['sign', 'mixer', 'doors', 'rail', 'shelf', 'machine']) py[l](w).learn.forEach((_, i) => assert.ok(tl[`${l}.python.${i}`], l + i));
  for (const k in tl) if (k.includes('@')) assert.ok(tl[k.split('@')[0]], k);
});
