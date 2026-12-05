import { getViteConfig } from 'astro/config';

// getViteConfig: test/landing.test.ts renders the front page. testTimeout: level 3 setups wait for their
// processes (a few seconds on a loaded CI runner).
export default getViteConfig({ test: { include: ['test/**/*.test.ts'], environment: 'node', testTimeout: 15_000 } });
