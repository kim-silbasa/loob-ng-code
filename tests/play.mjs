// Nilalaro ang laro sa Chrome: node tests/play.mjs tl boxes   (wika: tl, en; bahagi: PARTS sa ibaba).
// Kapag walang nakalagay, lahat ay tatakbo nang tigdalawang sabay. Kailangan muna ng npm run build.
import puppeteer from 'puppeteer-core';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { spawn } from 'node:child_process';
import assert from 'node:assert/strict';

const PARTS = ['start', 'boxes', 'levels', 'late', 'oop', 'python', 'js', 'oopjs', 'ooppy', 'vr', 'study', 'extra'];
if (!process.argv[2]) {
  const jobs = PARTS.flatMap(p => ['tl', 'en'].map(l => [l, p])); let failed = 0;
  const worker = async () => { for (let j; (j = jobs.shift());) failed += await new Promise(r => spawn(process.execPath, [process.argv[1], ...j], { stdio: 'inherit' }).on('exit', c => r(c ? 1 : 0))); };
  await Promise.all([worker(), worker()]); process.exit(failed ? 1 : 0);
}
const lang = process.argv[2], part = process.argv[3] ?? 'boxes', t0 = Date.now(), out = 'tests/output'; mkdirSync(out, { recursive: true });
const chrome = [process.env.CHROME, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(p => p && existsSync(p));
const mime = { html: 'text/html', js: 'text/javascript', css: 'text/css', woff2: 'font/woff2' };
const server = createServer(async (q, s) => {
  const p = q.url === '/' ? '/index.html' : q.url.split('?')[0];
  try { const b = await readFile('dist' + p); s.writeHead(200, { 'content-type': mime[p.split('.').pop()] ?? '' }).end(b); } catch { s.writeHead(404).end(); }
}).listen(0);
await new Promise(r => server.once('listening', r));
const browser = await puppeteer.launch({ executablePath: chrome, args: [...(process.env.SOFT ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] : ['--use-angle=d3d11']), '--mute-audio'] /* SOFT=1 kung walang GPU */ });
const errors = [], scales = [];
try {
  const small = { width: 320, height: 180 }, big = { width: 800, height: 450 }; // maliit habang naglalaro para mabilis
  const page = await browser.newPage(); await page.setViewport(small);
  page.on('pageerror', e => errors.push(String(e))); page.on('console', m => m.type() === 'error' && errors.push(m.text()));
  page.on('request', r => { if (!/^(http:\/\/localhost|data:|blob:)/.test(r.url())) errors.push('lumabas sa internet: ' + r.url()); });
  await page.goto(`http://localhost:${server.address().port}/`);
  const st = async () => { const s = await page.evaluate(() => loob.state); if (s.title) scales.push([s.scale, s.title, s.msg]); return s; };
  const press = async k => { await page.evaluate(k => loob.press(k), k); return st(); };
  const aim = async id => { assert.ok(await page.evaluate(id => loob.aim(id), id), 'walang target: ' + id); await page.waitForFunction(id => loob.hover === id, { timeout: 8000 }, id); };
  const pick = async id => { await aim(id); return press('x'); };
  const choose = async i => { for (let n = 0; n < 3; n++) if ((await st()).choice === i) return; else await press('right'); assert.equal((await st()).choice, i); };
  const shot = async n => { await page.setViewport(big); await new Promise(r => setTimeout(r, 300)); await page.screenshot({ path: `${out}/${lang}-${n}.png` }); await page.setViewport(small); };

  if (part !== 'start') await page.evaluate(() => localStorage.setItem('loob-tutorial', 'true'));
  // isa-isang nagbubukas ang mga level, kaya inihahanda rito ang mga natapos na bago ang susubukan
  const had = { boxes: [1], vr: [1], extra: [1, 6], levels: [2], python: [2], js: [2], late: [4], oop: [8], oopjs: [8], ooppy: [8] }[part];
  if (had) await page.evaluate(ns => { const p = () => Object.fromEntries(ns.map(n => [n, 70])); localStorage.setItem('loob-progress', JSON.stringify({ java: p(), javascript: p(), python: p() })); }, had);
  const closed = async n => assert.equal((await pick('level-' + n)).scene, 'menu', 'dapat naka-lock: ' + n);
  await page.click(`[data-lang=${lang}]`);
  if (part === 'start') {
    // si Byte sa gilid: nagsasalita, at walang natatakpang button o text sa iba't ibang sukat
    for (const [name, width, height] of [['laptop', 1365, 627], ['tablet', 1000, 700], ['phone', 390, 780], ['tagilid', 844, 390]]) {
      await page.setViewport({ width, height }); await page.evaluate(() => { document.querySelector('#start').scrollTop = 0; document.querySelector('#start .peek button').click(); });
      assert.ok(await page.$eval('#start .say', e => !e.hidden && e.textContent.length > 10)); await page.click('#check'); await new Promise(r => setTimeout(r, 1900)); await page.screenshot({ path: `${out}/${lang}-byte-${name}.png` });
      const hit = await page.evaluate(() => { const b = document.querySelector('#start .peek button').getBoundingClientRect(); return [...document.querySelectorAll('#start>div:first-child button, #start>div:first-child p, #start h1, #report:not([hidden])')].filter(e => { const q = document.createRange(); q.selectNodeContents(e); const r = (e.id === 'report' || e.tagName === 'BUTTON' ? e : q).getBoundingClientRect(); return r.width && r.right > b.left && r.left < b.right && r.bottom > b.top && r.top < b.bottom; }).map(e => e.id || e.textContent.slice(0, 30)); });
      assert.deepEqual(hit, [], name); assert.ok(await page.$eval('#start', e => getComputedStyle(e).overflowX === 'hidden'), 'may pahalang na scroll: ' + name);
    }
    await page.setViewport(small);
    await page.click('#play'); await page.evaluate(() => { document.getElementById('toast').hidden = true; });
    let s = await st(); assert.equal(s.scene, 'tutorial'); assert.equal(s.step, 'x'); await shot('tutorial-x'); assert.equal((await press('run')).step, 'x');
    assert.equal((await pick('box')).step, 'run'); assert.equal((await press('run')).step, 'swap'); await page.evaluate(() => loob.press('center')); await shot('tutorial-swap');
    await press('right'); assert.equal((await press('right')).step, 'o'); assert.equal((await press('o')).scene, 'lobby');
    await page.click('#exit'); await page.click('#play'); assert.equal((await st()).scene, 'lobby'); // isang beses lang nang kusa
    assert.equal((await pick('help')).scene, 'tutorial'); assert.equal((await press('o')).scene, 'lobby'); await shot('lobby-new');
    // titig lang sa VR, sukat ng phone
    await page.evaluate(() => localStorage.removeItem('loob-tutorial')); await page.click('#exit'); await page.click('#vr');
    for (const [id, next] of [['box', 'run'], ['run', 'swap'], ['swap', 'o']]) { await page.evaluate(i => loob.aim(i), id); await page.waitForFunction(n => loob.state.step === n, { timeout: 20000 }, next); }
    await page.evaluate(() => loob.aim('back')); await page.waitForFunction(() => loob.state.scene === 'lobby', { timeout: 20000 }); await page.click('#exit');
    // ending: 10 level na ang tapos, kulang ng Level 7; at abiso ng Chapter 2 sa Level 8
    await page.evaluate(() => localStorage.setItem('loob-progress', JSON.stringify({ java: Object.fromEntries([1, 2, 3, 4, 5, 6, 8, 9, 10, 11].map(n => [n, n < 5 ? 100 : 80])), python: { 7: 70 } }))); await page.click('#play'); await pick('door-java'); await pick('level-7');
    while (!/R2/.test((await press('run')).out)); await press('run'); for (const [v, i] of [[1, 0], [2, 1]]) { await pick('tok-' + v); await pick('slot-' + i); } await press('run'); await press('run'); await choose(2); await press('run');
    s = await press('run'); assert.equal(s.scene, 'ending'); assert.match(s.code[0], /89\/100/); await new Promise(r => setTimeout(r, 400)); await shot('ending'); assert.equal((await press('run')).scene, 'menu');
    await press('o'); await pick('door-python'); await pick('level-8'); await press('run'); for (let n = 0; n < 4; n++) { await choose(2); s = await press('run'); } assert.match(s.msg, /Chapter 2/); assert.equal((await press('run')).scene, 'menu');
    // Magsimula ulit: dalawang pindot, balik sa Level 1 at tutorial, hindi gagalaw ang testing
    await page.click('#exit'); const study = JSON.stringify({ active: null, people: { X: { code: 'X', levels: {} } } }); await page.evaluate(x => localStorage.setItem('loob-study', x), study);
    const reset = () => page.$eval('#testing button:nth-child(3)', e => e.click()), kept = () => page.evaluate(() => localStorage.getItem('loob-progress'));
    const before = await kept(); await reset(); assert.equal(await kept(), before); await page.setViewport({ width: 390, height: 780 }); await page.screenshot({ path: `${out}/${lang}-reset-sure.png` });
    await reset(); assert.equal(await kept(), '{}'); assert.equal(await page.evaluate(() => localStorage.getItem('loob-study')), study); assert.equal((await page.$$('#testing button')).length, 2); await page.screenshot({ path: `${out}/${lang}-reset-done.png` }); await page.setViewport(small);
    await page.click('#play'); assert.equal((await st()).scene, 'tutorial'); await press('o'); await pick('door-java'); await closed(2); await closed(9); assert.equal((await pick('level-1')).step, 'learn');
  }
  if (part === 'boxes') {
  await shot('start'); await page.click('#play'); await page.evaluate(() => { document.getElementById('toast').hidden = true; }); await shot('lobby');
  for (const L of ['java', 'javascript', 'python']) {
    await pick('door-' + L); if (L === 'java') await shot('menu');
    for (const n of [3, 4, 9]) await closed(n);
    let s = await pick('level-2'); assert.equal(s.step, 'learn');
    assert.equal((await press('run')).step, 'learn');
    // nabuksan na ng R2 ang unang card; X at R2, parehong nagbubukas ng susunod na pahina
    const center = async n => { await page.evaluate(() => loob.press('center')); await shot(n); };
    s = await pick('box-0'); assert.equal(s.page, '2/3'); await center(L + '-parts'); s = await press('run'); assert.equal(s.page, '3/3'); await center(L + '-name');
    for (let i = 1; i < 4; i++) { assert.equal((await pick('box-' + i)).page, '1/3'); await press('run'); await press('run'); }
    s = await press('run'); assert.equal(s.step, 'try'); await shot(L + '-try');
    // sadyang mali: "Ana" sa kahon ng edad
    await pick('tok-0'); s = await pick('box-1');
    if (L === 'java') { assert.equal(s.miss, 1); assert.match(s.out, /String cannot be converted to int/); await shot('java-reject'); await press('o'); }
    else {
      for (const [v, b] of [[1, 0], [2, 2], [3, 3]]) { await pick('tok-' + v); await pick('box-' + b); }
      s = await press('run'); assert.equal(s.miss, 1); assert.ok(s.bad); await shot(L + '-wrong');
      for (const b of [0, 1]) { await pick('box-' + b); await press('o'); }
    }
    s = await page.evaluate(() => loob.state);
    for (let i = 0; i < 4; i++) if (s.slot[i] === null) { await pick('tok-' + i); await pick('box-' + i); }
    s = await press('run'); assert.equal(s.step, 'tried', JSON.stringify(s));
    s = await press('run'); assert.equal(s.step, 'fix'); await shot(L + '-fix');
    await choose(1); assert.equal((await press('run')).miss, 2);
    await choose(2); s = await press('run'); assert.equal(s.step, 'end'); assert.match(s.msg, /80\/100.*Level 3/); await shot(L + '-end');
    assert.equal((await press('run')).scene, 'menu'); await closed(4); if (L === 'java') await shot('menu-next'); assert.equal((await pick('level-3')).step, 'learn'); await press('o'); await press('o'); await press('o');
  }
  // paglipat ng wika sa lobby
  const title = await page.evaluate(() => document.documentElement.lang); await pick('switch');
  assert.notEqual(await page.evaluate(() => document.documentElement.lang), title); await pick('switch');
  }

  if (['levels', 'late', 'oop', 'python', 'js', 'oopjs', 'ooppy'].includes(part)) {
    await page.click('#play'); await page.evaluate(() => { document.getElementById('toast').hidden = true; });
    await pick(/py/.test(part) ? 'door-python' : /js/.test(part) ? 'door-javascript' : 'door-java');
    // paliwanag -> gawin; ibabalik ang state pagkatapos ng R2
    // R2 lang: dadaan sa lahat ng pahina ng lahat ng card
    const lesson = async n => { let s, k = 0; while (!/R2/.test((s = await press('run')).out)) { assert.equal(s.step, 'learn'); assert.ok(++k < 20); if (s.rows) { assert.doesNotMatch(s.rows.map(r => r.text).join(), /undefined|\{/); await shot((/py/.test(part) ? 'py' : /js/.test(part) ? 'js' : '') + n + '-part' + k); } } assert.ok(k > 6); };
    const open = async n => { await pick('level-' + n); await center(n + '-learn'); await lesson(n); assert.equal((await press('run')).step, 'try'); await center(n + '-try'); };
    const center = async name => { await page.evaluate(() => loob.press('center')); await shot((part.startsWith('oop') ? part.slice(3) : part === 'js' ? 'js' : '') + name); };
    const put = async (v, i) => { await pick('tok-' + v); return pick('slot-' + i); };
    const fix = async (n, misses) => {
      assert.equal((await press('run')).step, 'fix'); await center(n + '-fix');
      assert.equal((await press('run')).miss, misses + 1); await choose(1); assert.equal((await press('run')).miss, misses + 2);
      await choose(2); const s = await press('run'); assert.equal(s.step, 'end'); assert.match(s.msg, new RegExp(100 - (misses + 2) * 10 + '/100')); await center(n + '-end');
      assert.equal((await press('run')).scene, 'menu');
    };
    let s;
    if (part === 'python') {
      const seen = async re => { const x = await st(); assert.doesNotMatch(x.msg + x.code.join(' ') + x.out, /Java|System\.out|else if|;$/); if (re) assert.match(x.out, re); return x; };
      await open(1, 4); await put(0, 0); await put(2, 1); await put(1, 2); await press('run'); await seen(/NameError/); await center('py1-wrong');
      await pick('slot-1'); await pick('slot-2'); await put(1, 1); s = await press('run'); assert.equal(s.step, 'tried', JSON.stringify(s)); await fix(1, 1);
      await open(3, 5); await seen(); for (let i = 0; i < 4; i++) await put(i, i); s = await press('run'); assert.equal(s.step, 'tried'); await fix(3, 0);
      await open(4, 5); s = await put(1, 0); assert.equal(s.miss, 1); await seen(/13 >= 18: False/); await center('py4-wrong'); await pick('slot-1'); await put(0, 2); await put(2, 0); await put(3, 0);
      s = await press('run'); assert.equal(s.step, 'tried'); await fix(4, 1);
      await open(5, 4); await put(0, 0); await put(1, 1); await put(3, 2); s = await press('run'); assert.equal(s.miss, 1); assert.equal(s.out, ''); await center('py5-empty');
      await put(2, 2); s = await press('run'); assert.equal(s.step, 'tried', JSON.stringify(s)); await fix(5, 1);
      await open(6, 4); for (const [v, i] of [[4, 0], [0, 1], [3, 2], [1, 3]]) await put(v, i); await press('run'); await seen(/IndexError/); await put(2, 0); s = await press('run'); assert.equal(s.step, 'tried'); await center('py6-solved'); await fix(6, 1);
      await open(7, 4); await seen(); await put(1, 0); await put(2, 1); s = await press('run'); assert.equal(s.out, '16'); await fix(7, 0);
      await pick('level-8'); await press('run');
      for (let n = 0; n < 4; n++) { await seen(); if (n === 1) await center('py8-bug2'); await press('run'); await choose(1); await press('run'); await seen(); await choose(2); s = await press('run'); }
      assert.equal(s.step, 'end'); assert.equal((await press('run')).scene, 'menu'); assert.equal((await pick('level-9')).step, 'learn'); // bukas na ang Chapter 2
    } else if (part === 'js') {
      const seen = async re => { const x = await st(); assert.doesNotMatch(x.msg + x.code.join(' ') + x.out, /\bJava\b|System\.out|String |\bint\b/); if (re) assert.match(x.out, re); return x; };
      await open(1, 4); await put(0, 0); await put(2, 1); await put(1, 2); await press('run'); await seen(/ReferenceError/); await center('1-wrong');
      await pick('slot-1'); await pick('slot-2'); await put(1, 1); s = await press('run'); assert.equal(s.step, 'tried', JSON.stringify(s)); await fix(1, 1);
      await open(3, 5); await seen(); for (let i = 0; i < 4; i++) await put(i, i); s = await press('run'); assert.equal(s.step, 'tried'); await seen(/^3\.4/); await fix(3, 0);
      await open(4, 5); await put(1, 1); await put(0, 2); await put(2, 0); await put(3, 0); s = await press('run'); assert.equal(s.step, 'tried'); await fix(4, 0);
      await open(5, 4); await put(0, 0); await put(1, 1); await put(3, 2); await press('run'); await seen(/-1/); await put(2, 2); s = await press('run'); assert.equal(s.step, 'tried'); await fix(5, 1);
      await open(6, 4); for (const [v, i] of [[4, 0], [0, 1], [3, 2], [1, 3]]) await put(v, i); await press('run'); await seen(/undefined/); await center('6-over'); await put(2, 0); s = await press('run'); assert.equal(s.step, 'tried'); await fix(6, 1);
      await open(7, 4); await seen(); await put(1, 0); await put(2, 1); s = await press('run'); assert.equal(s.out, '16'); await fix(7, 0);
      await pick('level-8'); await press('run');
      for (let n = 0; n < 4; n++) { await seen(); if (n === 1) await center('8-bug2'); await press('run'); await choose(1); await press('run'); await seen(); await choose(2); s = await press('run'); }
      assert.equal(s.step, 'end'); assert.equal((await press('run')).scene, 'menu');
    } else if (part === 'late') {
      await closed(6); await open(5, 4);
      await pick('tok-0'); assert.equal((await pick('slot-1')).miss, 1); await pick('slot-0'); await put(1, 1); await put(3, 2);
      s = await press('run'); assert.equal(s.miss, 2); assert.match(s.out, /-1/); await new Promise(r => setTimeout(r, 2500)); await center('5-endless');
      await put(2, 2); s = await press('run'); assert.equal(s.step, 'tried', JSON.stringify(s)); await new Promise(r => setTimeout(r, 1500)); await center('5-solved'); await fix(5, 2);
      await open(6, 4);
      for (const [v, i] of [[4, 0], [0, 1], [3, 2], [1, 3]]) await put(v, i);
      s = await press('run'); assert.equal(s.miss, 1); assert.match(s.out, /out of bounds/); await center('6-crash');
      await put(2, 0); s = await press('run'); assert.equal(s.step, 'tried', JSON.stringify(s)); await fix(6, 1);
      await open(7, 4);
      await put(0, 0); await put(2, 1); s = await press('run'); assert.equal(s.out, '36'); await center('7-wrong');
      await put(1, 0); s = await press('run'); assert.equal(s.step, 'tried'); await fix(7, 1);
      await pick('level-8'); await center('8-intro'); s = await press('run'); assert.equal(s.step, 'fix');
      await page.evaluate(() => loob.setClock(.01)); await page.waitForFunction(() => loob.state.miss === 1, { timeout: 5000 }); await st(); await center('8-timeup');
      for (let n = 0; n < 4; n++) {
        assert.equal((await st()).round, n); await center('8-bug' + (n + 1)); await press('run'); await choose(1); await press('run'); await choose(2); s = await press('run');
      }
      assert.equal(s.step, 'end'); assert.equal(s.miss, 9); assert.match(s.msg, /40\/100/); await center('8-end'); assert.equal((await press('run')).scene, 'menu');
    } else if (part.startsWith('oop')) {
      await shot('menu-open'); await closed(10); await closed(11); await open(9, 5);
      await pick('tok-2'); s = await pick('slot-1'); assert.equal(s.miss, 1); await pick('slot-2');
      for (const i of [0, 1, 3]) await put(i, i);
      s = await press('run'); assert.equal(s.step, 'tried', JSON.stringify(s)); assert.equal(s.out, 'Byte'); await center('9-solved'); await fix(9, 1);
      await open(10, 4);
      await pick('tok-0'); s = await pick('slot-1'); assert.equal(s.miss, 1); await center('10-wrong'); await pick('slot-0');
      await pick('tok-2'); s = await pick('slot-0'); assert.equal(s.miss, 2); await pick('slot-1');
      await put(1, 0); await put(3, 1); s = await press('run'); assert.equal(s.step, 'tried'); await center('10-solved'); await fix(10, 2);
      await open(11, 4);
      await put(0, 0); await put(1, 1); await put(3, 2); s = await press('run'); assert.equal(s.miss, 1); await center('11-wrong');
      await put(2, 2); s = await press('run'); assert.equal(s.step, 'tried', JSON.stringify(s)); await center('11-solved'); await fix(11, 1);
    } else {
    await open(1, 4);
    assert.equal((await press('run')).step, 'try');
    await put(2, 0); await put(1, 1); await put(0, 2); s = await press('run'); assert.match(s.out, /cannot find symbol/); assert.equal(s.miss, 1);
    await pick('slot-0'); await press('o'); await pick('slot-1'); await press('o'); await pick('slot-2'); await press('o');
    await put(1, 0); await put(0, 1); await put(2, 2); s = await press('run'); assert.equal(s.miss, 2); // hindi nagtanong muna
    await pick('slot-0'); await pick('slot-1'); await put(0, 0); // nagpalit ng puwesto ang dalawang linya
    s = await press('run'); assert.equal(s.step, 'tried', JSON.stringify(s)); await center('1-solved'); await fix(1, 2);
    await open(3, 5);
    for (const [v, i] of [[1, 0], [0, 1], [2, 2], [3, 3]]) await put(v, i);
    s = await press('run'); assert.equal(s.miss, 1); assert.equal(s.out, '2 | 3 | 85 | 22');
    for (const i of [0, 1]) { await pick('slot-' + i); await press('o'); }
    await put(0, 0); await put(1, 1); s = await press('run');
    assert.equal(s.step, 'tried', JSON.stringify(s)); await fix(3, 1);
    await open(4, 5);
    s = await put(2, 1); assert.equal(s.miss, 1); assert.equal(s.out, '18 >= 18: true'); await center('4-wrong'); // hawak pa rin
    await pick('slot-0'); await put(3, 0); await put(1, 1); s = await put(0, 2); assert.equal(s.out, '8 >= 18: false | 8 >= 13: false');
    s = await press('run'); assert.equal(s.step, 'tried'); await fix(4, 1); await shot('menu-done');
    }
  }

  if (part === 'study') {
    const phone = async n => { await page.setViewport({ width: 390, height: 780 }); await page.screenshot({ path: `${out}/${lang}-study-${n}.png` }); };
    const hit = async sel => { await page.waitForSelector(sel); await page.$eval(sel, e => e.click()); };
    const vis = id => page.$eval(id, e => !e.hidden);
    const saved = () => page.evaluate(() => { const s = JSON.parse(localStorage.getItem('loob-study')); return s.people[s.active]; });
    const spots = [0, 0, 0, 0]; // saan lumalabas ang tamang sagot
    const answer = async (right, from, to) => { for (let n = from; n <= to; n++) { await page.waitForSelector('.choice'); spots[await page.$$eval('.choice', b => b.findIndex(x => x.dataset.i === '0'))]++; await hit(`.choice[data-i="${n <= right ? 0 : n % 2 ? 1 : -1}"]`); await hit('.choices + .row button'); } };
    await phone('start'); await hit('#testing button:nth-child(1)');
    await page.$eval('#code', e => { e.value = 'ana maria'; }); await hit('#study .row button'); assert.ok(await page.$eval('[role=alert]', e => e.textContent)); // bawal ang may space
    await page.$eval('#code', e => { e.value = 'k-test'; }); await hit('#study .row button'); assert.ok(await vis('#study')); // wala pang check
    await phone('join'); await hit('#agree'); await hit('#study .row button');
    assert.equal(await vis('#play'), false); await phone('needpre'); // bawal maglaro bago ang pre-test
    await hit('#testing button'); await phone('question'); await answer(5, 1, 6);
    await page.reload(); await hit(`[data-lang=${lang}]`); await hit('#testing button'); // nagsara ang phone sa gitna
    assert.equal(Object.keys((await saved()).pre.answers).length, 6); await answer(5, 7, 16); await phone('predone');
    assert.equal(Object.values((await saved()).pre.answers).filter(a => a === 0).length, 5);
    await hit('#study .row button'); assert.equal(await vis('#play'), true);
    await page.setViewport(small); await page.click('#play');
    await pick('door-java'); await closed(2); await closed(7); await pick('level-1'); while (!/R2/.test((await press('run')).out)); await press('run');
    for (const [v, i] of [[0, 0], [1, 1], [2, 2]]) { await pick('tok-' + v); await pick('slot-' + i); }
    await press('run'); await press('run'); await choose(2); assert.equal((await press('run')).step, 'end');
    await page.click('#exit'); assert.equal(await vis('#toast'), false); await phone('menu');
    await hit('#testing button'); assert.equal(await vis('#study'), false); await hit('#testing button'); // kulang pa ng level: dalawang pindot
    await answer(13, 1, 16); console.log('puwesto ng tamang sagot:', spots); assert.ok(Math.max(...spots) < 24); await phone('postdone'); await hit('#study .row button');
    await hit('#testing button'); await hit('#testing button'); // palitan ang kalahok
    await hit('#testing button:nth-child(2)'); await phone('researcher');
    const dir = `${process.cwd()}/${out}/csv-${lang}`; rmSync(dir, { recursive: true, force: true }); mkdirSync(dir);
    const cdp = await browser.target().createCDPSession(); await cdp.send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: dir.replaceAll('/', '\\') });
    await hit('#study .row button'); for (let i = 0; i < 40 && !readdirSync(dir).some(x => x.endsWith('.csv')); i++) await new Promise(r => setTimeout(r, 100));
    const csv = readFileSync(`${dir}/${readdirSync(dir)[0]}`, 'utf8'); assert.equal(csv[0], '\ufeff');
    const [head, row] = csv.slice(1).trim().split('\r\n').map(l => l.split(',')), got = Object.fromEntries(head.map((h, i) => [h, row[i]]));
    assert.equal(head.length, row.length);
    for (const [k, v] of Object.entries({ code: 'K-TEST', pre_lang: lang, pre_score: '5', post_score: '13', gain: '8', levels_done: '1', l1_first: '100', l1_tries: '1', l7_first: '' })) assert.equal(got[k], v, k);
    assert.equal(head.filter((h, i) => h.startsWith('pre_q') && row[i] === '1').length, 5);
    await hit('.danger'); assert.equal(await page.$$eval('tbody tr', x => x.length), 1); await hit('.danger'); assert.equal(await page.$$eval('tbody tr', x => x.length), 0);
  }

  if (part === 'extra') {
    // boses: pekeng listahan para masubukan kahit walang Tagalog na boses ang computer
    await page.evaluate(l => { window.said = []; speechSynthesis.getVoices = () => [{ lang: l === 'tl' ? 'fil-PH' : 'en-US', localService: true, name: 'test' }]; window.SpeechSynthesisUtterance = class { constructor(x) { this.text = x; } }; speechSynthesis.speak = u => said.push(u.text); speechSynthesis.dispatchEvent(new Event('voiceschanged')); }, lang);
    await page.click('#play'); await page.evaluate(() => { document.getElementById('toast').hidden = true; });
    await pick('byte'); await shot('byte'); await page.evaluate(() => loob.press('center'));
    await pick('door-java'); await pick('level-2'); assert.equal(await page.evaluate(() => said.length), 0); await press('o'); await press('o'); await press('o'); // sarado ang boses sa simula
    await pick('voice'); assert.equal(await page.evaluate(() => said.length), 1);
    await page.evaluate(() => loob.press('center')); await pick('glossary'); await shot('glossary-lang'); await press('o'); assert.equal((await st()).scene, 'lobby');
    for (const L of ['java', 'javascript', 'python']) {
      await pick('glossary'); let s = await pick('lang-' + L); assert.equal(s.scene, 'glossary'); if (L === 'java') await shot('glossary');
      const other = { java: /JavaScript|Python/, javascript: /\bJava\b|Python|System\.out/, python: /\bJava\b(?!\.)|JavaScript|System\.out/ }[L], terms = new Set(); let n = 0;
      for (;;) { // R2 lang: dadaan sa lahat ng pahina ng 24 na salita
        s = await press('run'); if (n && s.step === 'print' && s.page.startsWith('1/')) break; terms.add(s.step); assert.ok(++n < 200);
        const all = [s.title, s.msg, ...s.code, s.out, ...(s.rows ?? []).map(r => r.text)].join(' '); assert.ok(s.code.length || (/^(bug|syntax)$/.test(s.step) && s.page === '1/3'), s.title); assert.doesNotMatch(all, /undefined(?! )|\{\w+\}/); if (!/Pang-Java|extends is for Java/.test(all)) assert.doesNotMatch(all, other);
        if (L === 'java' && ['type', 'bug', 'abstraction'].includes(s.step) && /^[12]\//.test(s.page)) { await page.evaluate(() => loob.press('center')); await shot('glossary-' + s.step + s.page[0]); }
      }
      assert.equal(terms.size, 24); console.log(L, 'glossary:', n, 'pahina'); await press('left'); assert.equal((await st()).step, 'abstraction'); await press('o'); await press('o'); assert.equal((await st()).scene, 'lobby');
    }
    // sa loob ng level: babalik sa mismong kinaroroonan
    await pick('door-java'); await pick('level-7'); let s7; while (!/R2/.test((s7 = await press('run')).out)); await press('run'); await pick('tok-1'); await pick('slot-0'); await pick('tok-2'); s7 = await st(); await page.evaluate(() => loob.press('center')); await shot('level-button');
    assert.equal((await pick('glossary')).scene, 'glossary'); await pick('term-return'); await shot('glossary-inside'); await press('words'); await press('o');
    { const b = await st(); for (const k of ['scene', 'step', 'held', 'miss', 'title', 'msg', 'color']) assert.equal(b[k], s7[k], k); assert.deepEqual(b.slot, s7.slot); assert.deepEqual(b.code, s7.code); }
    assert.equal((await pick('slot-1')).slot[1], 2); assert.equal((await press('run')).step, 'tried'); await press('run'); await press('words'); assert.equal((await st()).scene, 'glossary'); await press('o'); await choose(2); assert.equal((await press('run')).step, 'end');
    await press('words'); await page.click('#exit'); await page.click('#play'); assert.equal((await st()).scene, 'lobby'); // lumabas habang bukas ang glossary
    await pick('glossary'); await pick('lang-java');
    for (const k of ['print', 'loop', 'array', 'method', 'class', 'abstraction']) { const s = await pick('term-' + k); assert.ok(s.msg.length > 20); assert.equal(await page.evaluate(() => said.at(-1)), s.msg); }
    await page.evaluate(() => loob.press('center')); await shot('glossary-open'); await press('o'); assert.equal((await press('o')).scene, 'lobby');
    // offline: patay ang server, pero bubukas pa rin ang laro
    await page.evaluate(() => navigator.serviceWorker.ready); await page.waitForFunction(() => navigator.serviceWorker.controller, { timeout: 8000 });
    server.closeAllConnections(); await new Promise(r => server.close(r)); await page.reload(); await page.click(`[data-lang=${lang}]`); await page.click('#play'); assert.equal((await st()).scene, 'lobby');
    assert.ok(await page.evaluate(() => document.fonts.check('700 40px "IBM Plex Mono"'))); await pick('door-python'); assert.equal((await pick('level-1')).step, 'learn');
    errors.splice(0, errors.length, ...errors.filter(e => !/ERR_CONNECTION_REFUSED/.test(e)));
  }

  if (part === 'vr') {

  // VR: titig lang, walang controller
  await page.click('#vr'); await page.evaluate(() => loob.aim('door-java'));
  await page.waitForFunction(() => loob.state.scene === 'menu', { timeout: 20000 });
  await page.evaluate(() => loob.aim('level-2')); await page.waitForFunction(() => loob.state.step === 'learn', { timeout: 20000 });
  await page.evaluate(() => { document.getElementById('toast').hidden = true; }); await page.evaluate(() => { loob.press('run'); loob.press('run'); }); await shot('vr');
  await page.setViewport({ width: 844, height: 390, deviceScaleFactor: 2 }); await new Promise(r => setTimeout(r, 300)); await page.screenshot({ path: `${out}/${lang}-vr-phone.png` }); await page.setViewport(small);
  // galaw ng ulo: nakatayong phone, tapos 52 degrees pakaliwa papunta sa Bumalik
  await page.evaluate(() => { window.turn = a => dispatchEvent(new DeviceOrientationEvent('deviceorientation', { alpha: a, beta: 90, gamma: 0 })); loob.press('center'); turn(100); });
  await new Promise(r => setTimeout(r, 400)); assert.equal(await page.evaluate(() => loob.hover), undefined);
  await page.evaluate(() => turn(152)); await page.waitForFunction(() => loob.hover === 'back', { timeout: 1500, polling: 50 });
  await page.evaluate(() => turn(100));
  // controller
  await page.evaluate(() => { window.pad = { id: 'DualSense', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) }; navigator.getGamepads = () => [pad]; });
  await new Promise(r => setTimeout(r, 300));
  const tap = async n => { for (const v of [true, false]) { await page.evaluate((n, v) => { pad.buttons[n].pressed = v; }, n, v); await new Promise(r => setTimeout(r, 250)); } };
  await tap(1); await tap(1); assert.equal((await st()).scene, 'menu');
  }
  assert.deepEqual(errors, []);
  scales.sort((a, b) => a[0] - b[0]); console.log(`${lang} ${part}: OK (${Math.round((Date.now() - t0) / 1000)}s). Pinakamaliit na text:`, scales[0]?.slice(0, 2));
} finally { await browser.close(); server.close(); }
