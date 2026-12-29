import { defineConfig } from 'vite';
import basicSsl from '@vitejs/plugin-basic-ssl';

// npm run dev    -> laptop: http://localhost:5173 (walang babala)
// npm run phone  -> phone: https://...:5174, dahil kailangan ng HTTPS ng motion sensor
// base: './' para gumana rin sa GitHub Pages.
export default defineConfig(({ mode }) => {
  const phone = mode === 'phone';
  return {
    base: './',
    plugins: phone ? [basicSsl()] : [],
    server: { port: phone ? 5174 : 5173, host: phone }
  };
});
