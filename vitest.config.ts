import { defineConfig } from 'vitest/config';

// testTimeout: level 3 setups wait for their processes (a few seconds on a loaded CI runner).
export default defineConfig({ test: { include: ['test/**/*.test.ts'], environment: 'node', testTimeout: 15_000 } });
