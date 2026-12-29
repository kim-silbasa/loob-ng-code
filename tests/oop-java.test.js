// Tinitingnan sa totoong Java ang Chapter 2. Hiwalay na class ang Robot dahil sa private.
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import java from '../src/data/java.js';
import { WORDS } from './helpers.js';

const has = spawnSync('javac', ['-version']).status === 0, full = (f, i) => [...(f.before ?? []), f.options[i], ...f.rest];
/* Bawat case: { tops: mga class, main: mga linya, want }. May sariling package ang bawat isa para isang compile lang. */
function check(name, cases) {
  const dir = `tests/output/oop-${name}`, files = cases.map((c, i) => {
    mkdirSync(`${dir}/p${i}`, { recursive: true });
    writeFileSync(`${dir}/p${i}/M.java`, `package p${i};\n${(c.tops ?? []).join('\n')}\npublic class M { public static void run() {\n${c.main.join('\n')}\n} }`); return `${dir}/p${i}/M.java`;
  });
  const isErr = c => c.want.startsWith('error'), ok = cases.map((c, i) => i).filter(i => !isErr(cases[i]));
  writeFileSync(`${dir}/Go.java`, `public class Go { public static void main(String[] a) { ${ok.map(i => `p${i}.M.run(); System.out.println("~");`).join(' ')} } }`);
  const c = spawnSync('javac', ['-d', dir, `${dir}/Go.java`, ...ok.map(i => files[i])], { encoding: 'utf8' }); assert.equal(c.status, 0, c.stderr);
  const r = spawnSync('java', ['-cp', dir, 'Go'], { encoding: 'utf8' });
  assert.deepEqual(r.stdout.split('~').slice(0, -1).map(s => s.trim().split(/\r?\n/).join(' | ')), ok.map(i => cases[i].want));
  cases.forEach((x, i) => { if (isErr(x)) assert.equal(spawnSync('javac', ['-d', dir, files[i]], { encoding: 'utf8' }).stderr.match(/error: .*/)?.[0].trim(), x.want); });
}
for (const [l, w] of Object.entries(WORDS)) test(`Levels 9-11: tugma sa totoong Java (${l})`, { skip: !has && 'walang JDK' }, () => {
  const b = java.blueprint(w), v = java.vault(w), f = java.family(w), print = e => `System.out.println(${e});`;
  const robot2 = ['class Robot { String name, color; Robot(String name, String color) { this.name = name; this.color = color; } }'], cases = [];
  const code = b.code([true, true, true, true]); cases.push({ tops: code.slice(0, 5), main: code.slice(5), want: b.out });
  const vault = v.code([true, true, true, true]); cases.push({ tops: vault, main: ['Robot r = new Robot(); r.setBattery(80);', print('r.getBattery()')], want: '80' });
  cases.push({ tops: ['class Robot {', v.learn[0].code[0], ...v.learn[2].code, ...v.learn[3].code, '}'], main: ['Robot r = new Robot(); r.setBattery(999);', print('r.getBattery()')], want: '50' }); // tinatanggihan ng setter ang 999
  cases.push({ tops: f.code, main: f.classes.map(c => print(`new ${c}().act()`)), want: f.says.join(' | ') });
  cases.push({ tops: f.code, main: [f.learn[3].code[0], print('r.act()')], want: w.dance });
  cases.push({ tops: ['class Robot { String name; Robot(String n) { name = n; } String act() { return "Beep"; } }', 'class Dancer extends Robot {', ...f.learn[1].code, ...f.learn[2].code, '}'], main: ['Dancer d = new Dancer("Bit");', print('d.name + d.act()')], want: 'Bit' + w.dance });
  const pick = l === 'en' ? [0, 1, 2] : [0, 2]; // pareho ang mga error sa dalawang wika
  for (const i of pick) { cases.push({ tops: robot2, main: full(b.fix, i), want: b.fix.results[i] }); if (l === 'en' || i) { cases.push({ tops: vault, main: full(v.fix, i), want: v.fix.results[i] }); cases.push({ tops: [f.code[0]], main: full(f.fix, i), want: f.fix.results[i] }); } }
  check(l, cases);
});
