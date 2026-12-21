import { defineConfig } from 'astro/config';
import obfuscate from './scripts/obfuscate.mjs';

// SITE_URL=https://… at build time turns on canonical links and absolute social image URLs. Unset until the domain is decided.
const site = process.env.SITE_URL || undefined;

export default defineConfig({
  site,
  // Never inline our own CSS/JS: the CSP (public/_headers) allows same-origin scripts; inline <style> is allowed only because xterm.js injects some.
  build: { inlineStylesheets: 'never' },
  integrations: [obfuscate()],
  // Third-party code gets its own chunk, which the obfuscator leaves alone. No source maps in production.
  vite: { build: { assetsInlineLimit: 0, sourcemap: false, rollupOptions: { output: { manualChunks: (id) => (id.includes('node_modules') ? 'vendor' : undefined) } } } },
});
