import { defineConfig } from 'vite';
import basicSsl from '@vitejs/plugin-basic-ssl';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';

/** Gumagawa ng sw.js: itinatago sa phone ang buong laro para gumana kahit walang internet. */
const offline = () => ({
  name: 'offline', apply: 'build', enforce: 'post',
  generateBundle(_, bundle) {
    const pub = readdirSync('public'); // icon at manifest: wala sa bundle, kaya idinadagdag dito
    const files = ['./', ...pub, ...Object.keys(bundle).filter(f => !f.endsWith('.html') && !f.endsWith('.map'))];
    const html = Object.values(bundle).find(f => f.fileName === 'index.html')?.source ?? '';
    const hash = createHash('sha256').update(files.join() + html); for (const f of pub) hash.update(readFileSync('public/' + f));
    const id = hash.digest('hex').slice(0, 10);
    this.emitFile({ type: 'asset', fileName: 'sw.js', source: readFileSync('src/sw.js', 'utf8').replaceAll('__ID__', id).replace("['__FILES__']", JSON.stringify(files)) });
  }
});

// npm run dev    -> laptop: http://localhost:5173 (walang babala)
// npm run phone  -> phone: https://...:5174, dahil kailangan ng HTTPS ng motion sensor
// base: './' para gumana rin sa GitHub Pages.
export default defineConfig(({ mode }) => {
  const phone = mode === 'phone';
  return {
    base: './',
    plugins: phone ? [basicSsl()] : [offline()],
    server: { port: phone ? 5174 : 5173, host: phone }
  };
});
