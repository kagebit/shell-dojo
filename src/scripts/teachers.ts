import { setQuery } from '../lib/sets';

export function start() {
  const form = document.getElementById('set-form') as HTMLFormElement;
  const link = document.getElementById('set-link') as HTMLInputElement;
  const copy = document.getElementById('set-copy') as HTMLButtonElement;
  const open = document.getElementById('set-open') as HTMLAnchorElement;
  const status = document.getElementById('set-status')!;
  const text = form.dataset;
  const update = () => {
    const ids = [...form.querySelectorAll<HTMLInputElement>('input[type=checkbox]:checked')].map((i) => i.value);
    const url = ids.length ? new URL(text.dojo! + setQuery(ids), location.origin).href : '';
    link.value = url;
    copy.disabled = !url;
    open.hidden = !url;
    open.href = url || text.dojo!;
    status.textContent = ids.length ? `${text.chosen} ${ids.length}` : text.none!;
    copy.textContent = text.copy!;
  };
  form.addEventListener('change', update);
  form.addEventListener('submit', (e) => e.preventDefault());
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(link.value);
      copy.textContent = text.copied!;
    } catch { link.select(); } // clipboard blocked: the link is selected, ready to copy by hand
  });
  update(); // a reload keeps the browser's ticked boxes
}
