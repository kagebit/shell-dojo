// Production only: obfuscates our own chunks after the build. Third-party code (vendor-*) stays as shipped.
// It raises the cost of copying; it cannot prevent it (the browser must be able to run the code).
import { readdir, readFile, writeFile } from 'node:fs/promises';
import JavaScriptObfuscator from 'javascript-obfuscator';

const options = {
  seed: 1, // same source, same output: file names are content-hashed and cached as immutable
  target: 'browser-no-eval', // the CSP has no 'unsafe-eval'
  identifierNamesGenerator: 'hexadecimal',
  controlFlowFlattening: true,
  controlFlowFlatteningThreshold: 0.75,
  deadCodeInjection: true,
  deadCodeInjectionThreshold: 0.3,
  stringArray: true,
  stringArrayEncoding: ['base64', 'rc4'],
  stringArrayThreshold: 0.75,
  splitStrings: true,
  transformObjectKeys: true,
  selfDefending: true,
  disableConsoleOutput: true,
  sourceMap: false,
};

export default function obfuscate() {
  return {
    name: 'obfuscate',
    hooks: {
      'astro:build:done': async ({ dir, logger }) => {
        const assets = new URL('_astro/', dir);
        const ours = (await readdir(assets)).filter((f) => f.endsWith('.js') && !f.startsWith('vendor'));
        for (const file of ours) {
          const url = new URL(file, assets);
          await writeFile(url, JavaScriptObfuscator.obfuscate(await readFile(url, 'utf8'), options).getObfuscatedCode());
        }
        logger.info(`obfuscated ${ours.length} scripts`);
      },
    },
  };
}
