// The front page: sends old challenge links on to the dojo, paints the belts from the stored progress (it
// only reads it) and runs the small hero preview. No emulator here.
import { landing } from '../landing-i18n';
import type { Lang } from '../lib/challenges';
import { loadProgress } from '../lib/progress';

const CHALLENGE_HASH = /^#\d{2}-[a-z0-9-]+$/;
const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;

export function start() {
  const { lang, dojo, hints } = JSON.parse($('landing-data').textContent!) as { lang: Lang; dojo: string; hints: string[] };
  const t = landing[lang];

  // The dojo used to live here: /#02-hidden-files still opens that challenge. replace(): Back skips this hop.
  const forward = () => { if (CHALLENGE_HASH.test(location.hash)) location.replace(dojo + location.search + location.hash); };
  forward();
  addEventListener('hashchange', forward);

  function paintBelts() {
    const solved = loadProgress().solved;
    let total = 0;
    for (const bar of document.querySelectorAll<HTMLElement>('.belt-bar li')) {
      let n = 0;
      for (const notch of bar.querySelectorAll<HTMLElement>('i[data-id]')) {
        const on = notch.dataset.id! in solved;
        notch.classList.toggle('on', on);
        if (on) n++;
      }
      bar.querySelector('[data-solved]')!.textContent = String(n);
      total += n;
    }
    $('solved-total').textContent = String(total);
    $('resume').hidden = total === 0;
    for (const a of document.querySelectorAll<HTMLElement>('.level a[data-id]')) a.querySelector<HTMLElement>('.done')!.hidden = !(a.dataset.id! in solved);
  }
  paintBelts();
  addEventListener('pageshow', paintBelts); // coming Back from the dojo
  addEventListener('storage', paintBelts); // solved in another tab

  const form = $<HTMLFormElement>('try');
  const input = $<HTMLInputElement>('cmd');
  const log = $('log');
  let next = 0;
  const line = (className: string, ...parts: (string | HTMLElement)[]) => {
    const p = Object.assign(document.createElement('p'), { className });
    p.append(...parts);
    log.append(p);
    while (log.childElementCount > 6) log.firstElementChild!.remove();
  };
  form.hidden = false;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const cmd = input.value.trim();
    if (!cmd) return;
    input.value = '';
    if (cmd === 'clear') return log.replaceChildren();
    line('cmdline', Object.assign(document.createElement('span'), { className: 'ps', textContent: 'dojo@dojo:~$' }), ` ${cmd}`);
    const word = cmd.split(/\s+/)[0];
    if (word === 'hint' || word === 'pista') line('say', `[Kage] ${next < hints.length ? hints[next++] : t.lastHint}`);
    else if (word === 'help' || word === 'ayuda') line('say', `[Kage] ${t.help}`);
    else line('say', `[Kage] ${t.needsDojo(cmd)}`);
  });
}
