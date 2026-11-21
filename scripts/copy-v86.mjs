// Copies the v86 runtime, the BIOS and the guest image into public/v86/ (git-ignored).
// The guest image comes from image/build.sh; its hash is checked against image/out/bzImage.sha256.
import { createHash } from 'node:crypto';
import { copyFileSync, existsSync, mkdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dest = join(root, 'public', 'v86');
mkdirSync(dest, { recursive: true });

const sha256 = (file) => createHash('sha256').update(readFileSync(file)).digest('hex');

function need(file, hint) {
  if (!existsSync(file)) {
    console.error(`missing ${file}\n  → ${hint}`);
    process.exit(1);
  }
}

const v86 = join(root, 'node_modules', 'v86', 'build');
for (const f of ['libv86.mjs', 'v86.wasm']) {
  need(join(v86, f), 'run npm install');
  copyFileSync(join(v86, f), join(dest, f));
}

const bios = join(root, 'image', 'out', 'bios');
for (const f of ['seabios.bin', 'vgabios.bin']) {
  need(join(bios, f), 'run image/fetch-bios.sh');
  copyFileSync(join(bios, f), join(dest, f));
}

const image = join(root, 'image', 'out', 'bzImage');
need(image, 'run image/build.sh');
const expected = readFileSync(`${image}.sha256`, 'utf8').split(/\s+/)[0];
const actual = sha256(image);
if (expected !== actual) {
  console.error(`bzImage hash mismatch: expected ${expected}, got ${actual}`);
  process.exit(1);
}
copyFileSync(image, join(dest, 'bzImage'));
console.log(`public/v86 ready (bzImage ${actual.slice(0, 12)}…)`);
