import { defineConfig } from 'astro/config';
import obfuscate from './scripts/obfuscate.mjs';

export default defineConfig({
  // Never inline our own CSS/JS: the CSP (public/_headers) allows same-origin scripts; inline <style> is allowed only because xterm.js injects some.
  build: { inlineStylesheets: 'never' },
  integrations: [obfuscate()],
  // Third-party code gets its own chunk, which the obfuscator leaves alone. No source maps in production.
  vite: { build: { assetsInlineLimit: 0, sourcemap: false, rollupOptions: { output: { manualChunks: (id) => (id.includes('node_modules') ? 'vendor' : undefined) } } } },
});
