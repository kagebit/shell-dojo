import { Terminal } from '@xterm/xterm';
import { FitAddon } from '@xterm/addon-fit';
import { checkFlag, type Challenge, type Lang } from '../lib/challenges';
import { explain } from '../lib/explain';
import { LineSplitter, asStudent, parseGuestLine, replyLine, setupLine, type GuestMessage } from '../lib/protocol';
import { exportProgress, loadProgress, resumeIndex, saveProgress } from '../lib/progress';
import { parseSet } from '../lib/sets';
import { ui } from '../i18n';

const COLS = 80; // the guest's shell wraps at 80; rows follow the panel height
const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

interface Emulator {
  add_listener(event: string, fn: (arg: any) => void): void;
  serial0_send(data: string): void;
  serial_send_bytes(port: number, data: Uint8Array): void;
}

export function start() {
  const { lang, challenges: all } = JSON.parse($('dojo-data').textContent!) as { lang: Lang; challenges: Challenge[] };
  // Teacher mode: ?set= narrows the dojo to a class set. Progress is the same as outside it.
  const set = parseSet(location.search, all.map((c) => c.id));
  const challenges = set.length ? all.filter((c) => set.includes(c.id)) : all;
  const t = ui[lang];
  const progress = loadProgress();
  const fromHash = challenges.findIndex((c) => c.id === location.hash.slice(1));
  let index = fromHash >= 0 ? fromHash : resumeIndex(progress, challenges.map((c) => c.id));
  let emu: Emulator | null = null;
  let guestReady = false;
  let lastLine = '';
  let typing = '';

  const current = () => challenges[index];
  const hintsUsed = () => progress.hints[current().id] ?? 0;

  // ---------- Kage ----------
  const kage = $<HTMLElement>('kage') as unknown as SVGSVGElement;
  function kageState(state: 'asleep' | 'neutral' | 'safe' | 'warn', said?: string) {
    kage.dataset.state = state;
    kage.querySelector('use')!.setAttribute('href', `#kage-${state}`);
    if (said !== undefined) $('kage-said').textContent = said;
  }
  function kageMove(kind: 'lean' | 'spin') {
    if (reduceMotion()) return;
    kage.classList.remove('lean', 'spin');
    void kage.getBoundingClientRect(); // restart the animation
    kage.classList.add(kind);
  }

  // ---------- Panel ----------
  function render() {
    const c = current();
    $('title').textContent = c.title[lang];
    $('story').textContent = c.story[lang];
    $('goal').textContent = c.goal[lang];
    $('counter').textContent = t.challengeOf(index + 1, challenges.length);
    $('level-label').textContent = t.level(c.level);
    $('belt').dataset.level = String(c.level);
    const used = hintsUsed();
    $('dots').setAttribute('aria-label', t.hintsUsed(used));
    $('dots').querySelectorAll('span').forEach((d, i) => d.classList.toggle('on', i < used));
    $<HTMLButtonElement>('prev').disabled = index === 0;
    $<HTMLButtonElement>('next-top').disabled = index === challenges.length - 1;
    const solved = progress.solved[c.id];
    $('solved').hidden = !solved;
    $('concept').textContent = c.concept[lang];
    $<HTMLButtonElement>('next-btn').hidden = index === challenges.length - 1;
    document.title = `${c.title[lang]} · shell-dojo`;
    // The other language opens the same challenge of the same set.
    const other = $<HTMLAnchorElement>('lang-switch');
    other.href = other.pathname + location.search + `#${c.id}`;
    $<HTMLAnchorElement>('set-all').href = `${location.pathname}#${c.id}`;
  }

  function go(to: number) {
    index = Math.min(challenges.length - 1, Math.max(0, to));
    history.replaceState(null, '', `#${current().id}`);
    render();
    if (guestReady) sendSetup();
    if (guestReady) kageState('neutral', t.kageIntro);
  }

  // ---------- Guest control channel ----------
  const encoder = new TextEncoder();
  const send1 = (line: string) => emu?.serial_send_bytes(1, encoder.encode(line));

  let sentRows = 0;
  // Every SETUP line gets one READY back. Buttons stay off until all of them are answered:
  // a hint or restart mid-setup would act on a half-built folder.
  let pendingSetups = 0;
  let setupWatch = 0;
  function sendSetupLine(script: string) {
    pendingSetups++;
    setButtons(false);
    clearTimeout(setupWatch);
    // A lost READY (dojod stuck) must not lock the buttons for good.
    setupWatch = window.setTimeout(() => {
      if (pendingSetups === 0) return;
      pendingSetups = 0;
      setButtons(true);
      kageState('warn', t.setupSlow);
    }, 30_000);
    send1(setupLine(script));
  }
  function setupAnswered() {
    pendingSetups = Math.max(0, pendingSetups - 1);
    if (pendingSetups > 0) return;
    clearTimeout(setupWatch);
    setButtons(true);
  }
  function sendSetup() {
    sentRows = term.rows;
    // stty tells the student's shell the real size of the terminal.
    sendSetupLine(`stty -F /dev/ttyS0 rows ${sentRows} cols ${COLS}\n${asStudent(current().setup)}`);
  }

  function nextHint(): string {
    const c = current();
    const used = hintsUsed();
    if (used >= 3) return t.noMoreHints;
    progress.hints[c.id] = used + 1;
    saveProgress(progress);
    render();
    return c.hints[used][lang];
  }

  async function onGuest(msg: GuestMessage) {
    if (msg.kind === 'BOOTED') return;
    if (msg.kind === 'READY') {
      setupAnswered();
      return;
    }
    if (msg.kind === 'HINT') {
      const hint = nextHint();
      kageState('neutral', hint);
      kageMove('lean');
      send1(replyLine(msg.id, `[Kage] ${hint}`));
      return;
    }
    if (msg.kind === 'EXPLAIN') {
      const text = explain(msg.arg || lastLine, lang);
      kageState('neutral', text);
      send1(replyLine(msg.id, text));
      return;
    }
    if (msg.kind === 'FLAG') {
      const c = current(); // the student may switch challenge while the hash is computed
      if (!msg.arg.trim()) return send1(replyLine(msg.id, t.flagEmpty));
      if (await checkFlag(c, msg.arg)) {
        progress.solved[c.id] = new Date().toISOString();
        saveProgress(progress);
        render();
        kageState('safe', t.flagOk);
        kageMove('spin');
        send1(replyLine(msg.id, `[Kage] ${t.flagOk}`));
      } else {
        kageState('warn', t.flagBad);
        send1(replyLine(msg.id, `[Kage] ${t.flagBad}`));
      }
    }
  }

  function setButtons(on: boolean) {
    for (const id of ['hint-btn', 'explain-btn', 'restart-btn']) $<HTMLButtonElement>(id).disabled = !on;
  }

  // ---------- Terminal ----------
  const term = new Terminal({
    cols: COLS,
    fontFamily: '"JetBrains Mono", ui-monospace, monospace',
    fontSize: 15,
    lineHeight: 1.4,
    cursorBlink: true,
    // kagebit palette: tinta, piedra, niebla, grafito
    theme: { background: '#0B0B10', foreground: '#E2E3E0', cursor: '#B4BBE0', selectionBackground: '#45454F' },
  });
  const fit = new FitAddon();
  term.loadAddon(fit);

  function fitRows() {
    const dims = fit.proposeDimensions();
    if (dims && dims.rows > 0) term.resize(COLS, dims.rows);
  }

  term.onData((data) => {
    if (!emu) return;
    // UTF-8 bytes: serial0_send would send UTF-16 code units and break é, ñ, ¿.
    emu.serial_send_bytes(0, encoder.encode(data));
    // Remember the last command for "explain" with no argument.
    // shortcut: arrow-key history and tab completion are not tracked (the line is reset); upgrade by reading ash history if users ask.
    if (data.startsWith('\x1b') || data === '\t') { typing = ''; return; }
    for (const ch of data) {
      if (ch === '\x03' || ch === '\x15') { typing = ''; continue; }
      if (ch === '\r') {
        const line = typing.trim();
        if (line && !/^(explain|explica)(\s|$)/.test(line)) lastLine = line;
        typing = '';
      } else if (ch === '\x7f') typing = typing.slice(0, -1);
      else if (ch >= ' ') typing += ch;
    }
  });

  // ---------- Boot ----------
  async function boot() {
    $('desktop-note').hidden = true;
    term.open($('terminal'));
    fitRows();
    let resizeTimer = 0;
    addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        fitRows();
        if (guestReady && term.rows !== sentRows) {
          sentRows = term.rows;
          sendSetupLine(`stty -F /dev/ttyS0 rows ${sentRows} cols ${COLS}`);
        }
      }, 200);
    });
    const status = $('boot-status');
    status.hidden = false;
    const bar = $('boot-bar');
    try {
      const { V86 } = await import(/* @vite-ignore */ `${location.origin}/v86/libv86.mjs`);
      emu = new V86({
        wasm_path: '/v86/v86.wasm',
        memory_size: 64 * 1024 * 1024,
        vga_memory_size: 2 * 1024 * 1024,
        bios: { url: '/v86/seabios.bin' },
        vga_bios: { url: '/v86/vgabios.bin' },
        bzimage: { url: '/v86/bzImage' },
        // loglevel=1: v86's harmless ACPI/MP-table warnings would scare a beginner; init's own lines still show.
        cmdline: 'console=ttyS0 loglevel=1',
        uart1: true,
        autostart: true,
        disable_keyboard: true,
        disable_mouse: true,
        disable_speaker: true,
      }) as Emulator;
    } catch {
      status.textContent = t.bootFailed;
      return;
    }
    emu.add_listener('download-progress', (e: { loaded: number; total: number; lengthComputable: boolean; file_name: string }) => {
      if (!e.lengthComputable || !e.file_name.endsWith('bzImage')) return;
      const pct = Math.round((e.loaded / e.total) * 100);
      status.firstChild!.textContent = t.downloading(pct);
      bar.style.transform = `scaleX(${e.loaded / e.total})`;
    });
    const decoder = new TextDecoder();
    let pending: number[] = [];
    emu.add_listener('serial0-output-byte', (b: number) => {
      if (b === 0xff) return; // stray UART byte at boot; never valid in UTF-8
      // setTimeout, not requestAnimationFrame: rAF stops in a hidden tab and the buffer would grow.
      if (pending.length === 0) setTimeout(() => {
        term.write(decoder.decode(new Uint8Array(pending), { stream: true }));
        pending = [];
      }, 16);
      pending.push(b);
    });
    const lines = new LineSplitter();
    emu.add_listener('serial1-output-byte', (b: number) => {
      for (const line of lines.push(String.fromCharCode(b))) {
        const msg = parseGuestLine(line);
        if (msg?.kind === 'BOOTED') {
          status.hidden = true;
          kageState('neutral', t.kageIntro);
          // From here a challenge change must send its setup; a respawned dojod forgets earlier SETUPs.
          guestReady = true;
          pendingSetups = 0;
          sendSetup();
          term.focus();
        }
        if (msg) void onGuest(msg);
      }
    });
    status.firstChild!.textContent = t.booting;
  }

  // ---------- Wiring ----------
  $('prev').addEventListener('click', () => go(index - 1));
  $('next-top').addEventListener('click', () => go(index + 1));
  $('next-btn').addEventListener('click', () => go(index + 1));
  $('hint-btn').addEventListener('click', () => { kageState('neutral', nextHint()); kageMove('lean'); });
  $('explain-btn').addEventListener('click', () => kageState('neutral', explain(lastLine, lang)));
  $('restart-btn').addEventListener('click', () => { sendSetup(); term.focus(); });
  $('export-btn').addEventListener('click', () => {
    const url = URL.createObjectURL(new Blob([exportProgress(progress)], { type: 'application/json' }));
    const a = Object.assign(document.createElement('a'), { href: url, download: 'shell-dojo-progress.json' });
    a.click();
    URL.revokeObjectURL(url);
  });
  $('share-btn').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(location.href);
      $('share-btn').textContent = t.linkCopied;
    } catch { /* clipboard blocked: the URL bar still has the link */ }
  });
  $('anyway-btn').addEventListener('click', () => void boot());

  if (new URLSearchParams(location.search).has('set')) {
    $('set-note').hidden = false;
    $('set-text').textContent = set.length ? t.classSet(set.length) : t.badSet;
    $('set-all').hidden = !set.length;
  }
  render();
  // Desktop-first: on narrow screens explain why and let the student choose.
  if (matchMedia('(max-width: 899px)').matches) {
    $('desktop-note').hidden = false;
    $('boot-status').hidden = true;
  } else {
    void boot();
  }
}
