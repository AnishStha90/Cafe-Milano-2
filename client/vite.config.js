import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// Dev proxy target: VITE_DEV_API, else the PORT from server/.env, else 5000.
// Reading server/.env keeps the proxy pointed at this project's API even if
// PORT was changed there (for example because another app uses 5000).
function serverPort() {
  try {
    const m = readFileSync(new URL('../server/.env', import.meta.url), 'utf8').match(/^\s*PORT\s*=\s*(\d+)/m);
    return m ? m[1] : '5000';
  } catch {
    return '5000';
  }
}
const API = process.env.VITE_DEV_API || `http://localhost:${serverPort()}`;
console.log(`[vite] proxying /api and /uploads to ${API}`);

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    proxy: {
      '/api': { target: API, changeOrigin: true },
      '/uploads': { target: API, changeOrigin: true },
    },
  },
  preview: {
    port: 4173,
    proxy: {
      '/api': { target: API, changeOrigin: true },
      '/uploads': { target: API, changeOrigin: true },
    },
  },
  build: {
    target: 'es2020',
    chunkSizeWarningLimit: 1200,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (/three|@react-three/.test(id)) return 'three';
            if (/gsap|lenis/.test(id)) return 'motion-gsap';
            if (/motion|framer/.test(id)) return 'motion';
            if (/react-router|react-dom|scheduler|\/react\//.test(id)) return 'react';
          }
          return undefined;
        },
      },
    },
  },
});
