import { randomBytes } from 'node:crypto';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// Vite's React refresh preamble and injected styles need a nonce during development.
const nonce = randomBytes(18).toString('base64');
export default defineConfig({
  root: 'desktop',
  base: './',
  html: { cspNonce: nonce },
  plugins: [react(), tailwindcss(), {
    name: 'trusted-ui-csp',
    transformIndexHtml: html => html.replaceAll('BOARD_NONCE', nonce)
  }],
  build: { outDir: 'dist', emptyOutDir: true }
});
