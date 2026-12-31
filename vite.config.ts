import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

function offlineAssets(): Plugin {
  return {
    name: 'bestiary-offline',
    apply: 'build',
    generateBundle(_options, bundle) {
      const worker = readFileSync(new URL('./services/offlineWorker.js', import.meta.url), 'utf8');
      const urls = ['index.html', 'book-creature.svg', 'bestiary-icon.svg', ...Object.keys(bundle).filter(name =>
        /\.(?:js|css|woff2?|webp|jpe?g|png)$/.test(name),
      )];
      const hash = createHash('sha256')
        .update(JSON.stringify(urls))
        .update(worker)
        .update(readFileSync(new URL('./index.html', import.meta.url)))
        .update(readFileSync(new URL('./public/book-creature.svg', import.meta.url)))
        .update(readFileSync(new URL('./public/bestiary-icon.svg', import.meta.url)))
        .digest('hex').slice(0, 16);
      this.emitFile({
        type: 'asset',
        fileName: 'offline.js',
        source: `const VERSION = ${JSON.stringify(hash)};\nconst FILES = ${JSON.stringify(urls)};\n${worker}`,
      });
    },
  };
}

export default defineConfig({
  server: {
    port: 3000,
    host: '0.0.0.0',
    watch: {
      ignored: ['**/android/**', '**/dist/**'],
    },
  },
  plugins: [tailwindcss(), react(), offlineAssets()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, '.'),
    },
  },
});
