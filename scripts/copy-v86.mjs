// Copies the v86 runtime, the BIOS and the guest image into public/v86/ (git-ignored). Hashes are pinned.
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

// Same pins as image/fetch-bios.sh: checked again here, at copy time.
const BIOS = {
  'seabios.bin': '73e3f359102e3a9982c35fce98eb7cd08f18303ac7f1ba6ebfbe6cdc1c244d98',
  'vgabios.bin': 'a4bc0d80cc3ca028c73dafa8fee396b8d054ce87ebd8abfbd31b06b437607880',
};
const bios = join(root, 'image', 'out', 'bios');
for (const [f, sum] of Object.entries(BIOS)) {
  need(join(bios, f), 'run image/fetch-bios.sh');
  if (sha256(join(bios, f)) !== sum) { console.error(`${f} hash mismatch`); process.exit(1); }
  copyFileSync(join(bios, f), join(dest, f));
}

const image = join(root, 'image', 'out', 'bzImage');
need(image, 'run image/build.sh');
// The expected hash is committed (image/bzImage.sha256): a swapped image is caught, not just a corrupt one.
const expected = readFileSync(join(root, 'image', 'bzImage.sha256'), 'utf8').split(/\s+/)[0];
const actual = sha256(image);
if (expected !== actual) {
  console.error(`bzImage hash mismatch: expected ${expected}, got ${actual}`);
  process.exit(1);
}
copyFileSync(image, join(dest, 'bzImage'));
console.log(`public/v86 ready (bzImage ${actual.slice(0, 12)}…)`);
