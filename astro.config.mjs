import { defineConfig } from 'astro/config';

export default defineConfig({
  // Never inline our own CSS/JS: the CSP (public/_headers) allows same-origin scripts; inline <style> is allowed only because xterm.js injects some.
  build: { inlineStylesheets: 'never' },
  vite: { build: { assetsInlineLimit: 0 } },
});
