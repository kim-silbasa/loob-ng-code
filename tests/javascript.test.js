// Pinapatakbo ang totoong JavaScript at itinutugma sa ipinapakita ng laro.
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import js from '../src/data/javascript.js';
import { scoreFor } from '../src/core/score.js';
import { WORDS, perms } from './helpers.js';

test('tugma ang output ng JavaScript', () => {
  const progs = [], want = [];
  for (const w of Object.values(WORDS)) {
    const d = js.boxes(w);
    for (const s of perms([0, 1, 2, 3])) { progs.push([...d.names.map((n, i) => d.line(n, d.values[s[i]])), ...d.print]); want.push(d.output(s)); }
    d.fix.options.forEach((o, i) => { progs.push([o, ...d.fix.rest]); want.push(d.fix.results[i]); });
  }
  const r = spawnSync(process.execPath, ['-'], { input: progs.map(p => `{\n${p.join('\n')}\n}`).join('\n'), encoding: 'utf8' });
  assert.equal(r.stderr, ''); assert.deepEqual(r.stdout.trim().split(/\r?\n/), want);
});
test('sa tamang ayos lang lumalabas ang tamang output', () => {
  const d = js.boxes(WORDS.tl), right = d.output([0, 1, 2, 3]);
  assert.equal(perms([0, 1, 2, 3]).filter(s => d.output(s) === right).length, 1);
});
test('score', () => assert.deepEqual([0, 1, 6, 20].map(scoreFor), [100, 90, 40, 40]));
