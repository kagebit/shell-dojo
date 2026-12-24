// The front page: sends old challenge links on to the dojo, paints the belts from the stored progress (it
// only reads it) and runs the page's own prompt, which walks Kage over the mats and the reader over the page.
// No emulator here.
import { landing } from '../landing-i18n';
import type { Lang } from '../lib/challenges';
import { loadProgress } from '../lib/progress';

interface Scroll { id: string; title: string; story: string; hints: string[] }
const CHALLENGE_HASH = /^#\d{2}-[a-z0-9-]+$/;
const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;

export function start() {
  const { lang, dojo, total, scrolls } = JSON.parse($('landing-data').textContent!) as { lang: Lang; dojo: string; total: number; scrolls: Record<string, Scroll> };
  const t = landing[lang];

  // The dojo used to live here: /#02-hidden-files still opens that challenge. replace(): Back skips this hop.
  const forward = () => { if (CHALLENGE_HASH.test(location.hash)) location.replace(dojo + location.search + location.hash); };
  forward();
  addEventListener('hashchange', forward);

  function paintBelts() {
    const solved = loadProgress().solved;
    let total = 0;
    for (const bar of document.querySelectorAll<HTMLElement>('.belt-bar > li')) {
      let n = 0;
      for (const notch of bar.querySelectorAll<HTMLElement>('i[data-id]')) {
        const on = notch.dataset.id! in solved;
        notch.classList.toggle('on', on);
        if (on) n++;
      }
      bar.querySelector('[data-solved]')!.textContent = String(n);
      total += n;
    }
    for (const mat of document.querySelectorAll<HTMLElement>('[data-mat]')) mat.classList.toggle('solved', scrolls[mat.dataset.mat!]!.id in solved);
    $('solved-total').textContent = String(total);
    $('resume').hidden = total === 0;
    for (const a of document.querySelectorAll<HTMLElement>('.level a[data-id]')) a.querySelector<HTMLElement>('.done')!.hidden = !(a.dataset.id! in solved);
  }
  paintBelts();
  addEventListener('pageshow', paintBelts); // coming Back from the dojo
  addEventListener('storage', paintBelts); // solved in another tab

  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const form = $<HTMLFormElement>('try');
  const input = $<HTMLInputElement>('cmd');
  const log = $('log');
  const kage = $('kage');
  const room = kage.parentElement!;
  const mats = [...room.querySelectorAll<HTMLElement>('[data-mat]')];
  let mat = 0; // where Kage stands
  let asked = 0; // hints given on this mat
  let path = '~';

  const line = (className: string, ...parts: (string | HTMLElement)[]) => {
    const p = Object.assign(document.createElement('p'), { className });
    p.append(...parts);
    log.append(p);
    while (log.childElementCount > 6) log.firstElementChild!.remove();
    log.scrollTop = log.scrollHeight;
  };
  const go = (to: string) => { path = to; $('ps').textContent = `dojo@dojo:${path}$`; };

  /* ---------- Kage walks from mat to mat ---------- */
  const spot = (i: number) => {
    const r = mats[i]!.getBoundingClientRect(), o = room.getBoundingClientRect();
    return `translate(${r.left - o.left + r.width / 2}px, ${r.top - o.top + r.height / 2}px)`;
  };
  const stand = () => { kage.style.transform = spot(mat); };
  function walk(to: number) {
    const from = mat;
    mat = to;
    const hops = Math.abs(to - from);
    if (!still.matches && hops) {
      const stops = Array.from({ length: hops + 1 }, (_, k) => from + k * Math.sign(to - from));
      const frames = stops.flatMap((i, k) => (k ? [{ transform: `${spot(stops[k - 1]!)} translateY(-34px) scale(0.97, 1.05)`, easing: 'cubic-bezier(0.55, 0, 0.8, 0.5)' }, { transform: spot(i), easing: 'cubic-bezier(0.2, 0.6, 0.4, 1)' }] : [{ transform: spot(i) }]));
      kage.getAnimations().forEach((a) => a.cancel());
      kage.animate(frames, { duration: Math.min(260 * hops, 1500) });
    }
    stand();
    asked = 0;
    const key = mats[to]!.dataset.mat!, s = scrolls[key]!, n = Number(key);
    mats.forEach((m, i) => (i === to ? m.setAttribute('aria-current', 'true') : m.removeAttribute('aria-current')));
    $('scroll-path').textContent = `~/tatami/${key}`;
    $('scroll-where').textContent = t.where(n, total);
    $('scroll-title').textContent = s.title;
    $('scroll-story').textContent = s.story;
    $<HTMLAnchorElement>('start').href = `${dojo}#${s.id}`;
    $('start').textContent = t.start(n);
    if (!still.matches) $('scroll').animate([{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 420, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }); // the scroll unrolls
    return `${key}  ${s.title}`;
  }

  // on a short window the last rows of the floor lie under the prompt: bring the mat out from under it
  const clearOfDock = (m: HTMLElement) => {
    const under = m.getBoundingClientRect().bottom - $('dock').getBoundingClientRect().top;
    if (under > 0 && matchMedia('(min-width: 900px)').matches) scrollBy({ top: under + 8, behavior: still.matches ? 'instant' : 'smooth' });
  };

  /* ---------- the prompt: a few words that act on the page itself ---------- */
  const show = (id: string) => (location.hash === `#${id}` ? $(id).scrollIntoView() : (location.hash = id));
  const dirs = Object.entries(t.dirs);
  function cd(arg: string) {
    const to = arg.replace(/\/+$/, '').replace(/^~\/?/, '').replace(/^(\.\.\/)+/, '').replace(/^tatami\//, '');
    const i = mats.findIndex((m) => /^\d{1,2}$/.test(to) && Number(m.dataset.mat) === Number(to));
    const dir = dirs.find(([, name]) => name === to);
    if (i >= 0) { go(`~/tatami/${mats[i]!.dataset.mat}`); line('out', walk(i)); $('scroll').scrollIntoView({ block: 'nearest' }); clearOfDock(mats[i]!); }
    else if (dir) { go(`~/${to}`); show(dir[0]); }
    else if (['', '..', 'tatami'].includes(to)) { go(to === 'tatami' ? '~/tatami' : '~'); show('hall'); }
    else line('out', t.noDir(arg));
  }
  function run(cmd: string) {
    $('dock').classList.remove('low');
    if (cmd === 'clear') return log.replaceChildren();
    line('cmdline', Object.assign(document.createElement('span'), { className: 'ps', textContent: `dojo@dojo:${path}$` }), ` ${cmd}`);
    const [word, arg = '', ...rest] = cmd.split(/\s+/);
    const hints = scrolls[mats[mat]!.dataset.mat!]!.hints;
    if (word === 'hint' || word === 'pista') line('say', `[Kage] ${asked < hints.length ? hints[asked++] : t.lastHint}`);
    else if (word === 'help' || word === 'ayuda') line('say', `[Kage] ${t.help}`);
    else if (word === 'cd' && !rest.length) cd(arg);
    else if (cmd === 'pwd') line('out', path.replace('~', '/home/dojo'));
    else if (word === 'ls' && !rest.length && /^(~\/?)?(tatami\/?)?$/.test(arg)) line('out', /tatami/.test(arg || path) ? mats.map((m) => m.dataset.mat).join('  ') : ['tatami', ...dirs.map(([, name]) => name)].map((d) => `${d}/`).join('  '));
    else line('say', `[Kage] ${t.needsDojo(cmd, Number(mats[mat]!.dataset.mat))}`);
  }
  $('dock').hidden = false;
  // Past the hall only the prompt stays: scrolling folds away what it printed, the next command brings it back.
  let away = false;
  const fold = () => $('dock').classList.toggle('low', away);
  new IntersectionObserver(([e]) => { away = !e!.isIntersecting; fold(); }).observe($('hall'));
  for (const type of ['wheel', 'touchmove']) addEventListener(type, fold, { passive: true });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const cmd = input.value.trim();
    input.value = '';
    if (cmd) run(cmd);
  });

  // Whatever is pressed writes its command first. From the keyboard, or without motion, it just runs.
  let typing = 0;
  document.addEventListener('click', (e) => {
    const el = (e.target as Element).closest<HTMLElement>('[data-cmd]');
    if (!el || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    clearInterval(typing);
    const cmd = el.dataset.cmd!;
    if (e.detail === 0 || still.matches) return run(cmd);
    let n = 0;
    typing = window.setInterval(() => {
      input.value = cmd.slice(0, ++n);
      if (n < cmd.length) return;
      clearInterval(typing);
      input.value = '';
      run(cmd);
    }, 18);
  });

  /* ---------- arrival: the floor is laid mat by mat and Kage steps onto the first one ---------- */
  stand();
  new ResizeObserver(stand).observe(room);
  if (!still.matches && !location.hash && scrollY < 80) {
    mats.forEach((m, i) => m.animate([{ opacity: 0, transform: 'translateY(-28px)' }, { opacity: 1, transform: 'none' }], { duration: 360, delay: i * 34, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'backwards' }));
    kage.animate([{ transform: `${spot(0)} translateY(-60vh)` }, { transform: `${spot(0)} scale(1.06, 0.92)`, offset: 0.7 }, { transform: spot(0) }], { duration: 620, delay: 700, easing: 'cubic-bezier(0.5, 0, 0.75, 0.6)', fill: 'backwards' });
  }
}
