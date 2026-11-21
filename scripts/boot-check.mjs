// Boots the guest in headless Chromium and checks it reaches the shell prompt and dojod.
// Usage: node scripts/boot-check.mjs   (after npm run v86)
// Exit 0 = booted; prints the boot time and the last serial lines either way.
import { createServer } from 'node:http';
import { readFileSync, existsSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';

const pub = fileURLToPath(new URL('../public/', import.meta.url));
const types = { '.html': 'text/html', '.mjs': 'text/javascript', '.wasm': 'application/wasm' };
const page = `<!doctype html><meta charset="utf-8"><script type="module">
import { V86 } from '/v86/libv86.mjs';
window.log0 = ''; window.log1 = '';
const emu = new V86({
  wasm_path: '/v86/v86.wasm', memory_size: 64 * 1024 * 1024, vga_memory_size: 2 * 1024 * 1024,
  bios: { url: '/v86/seabios.bin' }, vga_bios: { url: '/v86/vgabios.bin' },
  bzimage: { url: '/v86/bzImage' }, cmdline: 'console=ttyS0 quiet', uart1: true, autostart: true,
});
emu.add_listener('serial0-output-byte', (b) => { window.log0 += String.fromCharCode(b); });
emu.add_listener('serial1-output-byte', (b) => { window.log1 += String.fromCharCode(b); });
window.emu = emu;
</script>`;

const server = createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  if (url.pathname === '/') return res.end(page);
  const file = normalize(join(pub, url.pathname));
  if (!file.startsWith(pub) || !existsSync(file)) { res.statusCode = 404; return res.end(); }
  res.setHeader('content-type', types[extname(file)] ?? 'application/octet-stream');
  res.end(readFileSync(file));
}).listen(0, '127.0.0.1');
await new Promise((r) => server.once('listening', r));

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const tab = await browser.newPage();
tab.on('pageerror', (e) => console.error('pageerror:', e.message));
const t0 = Date.now();
await tab.goto(`http://127.0.0.1:${server.address().port}/`);
let ok = false;
try {
  await tab.waitForFunction(() => window.log1.includes('BOOTED') && /dojo@dojo:~\$ $/.test(window.log0), null, { timeout: 180_000, polling: 500 });
  ok = true;
} catch { /* reported below */ }
const secs = ((Date.now() - t0) / 1000).toFixed(1);
const { log0, log1 } = await tab.evaluate(() => ({ log0: window.log0, log1: window.log1 }));
console.log(`--- serial0 (last 1500 chars) ---\n${log0.slice(-1500)}\n--- serial1 ---\n${log1}`);
console.log(ok ? `BOOT OK in ${secs} s` : `BOOT FAILED after ${secs} s`);
await browser.close();
server.close();
process.exit(ok ? 0 : 1);
