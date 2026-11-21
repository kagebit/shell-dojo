import { defineConfig } from 'astro/config';

export default defineConfig({
  // Never inline: the CSP allows only same-origin scripts and styles.
  build: { inlineStylesheets: 'never' },
  vite: { build: { assetsInlineLimit: 0 } },
});
