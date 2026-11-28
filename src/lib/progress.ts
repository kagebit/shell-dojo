// Progress lives only in this browser (localStorage). Storage can be blocked or full: never throw.

export interface Progress {
  version: 1;
  solved: Record<string, string>; // challenge id -> ISO date
  hints: Record<string, number>; // challenge id -> hints used (0–3)
}

const KEY = 'shell-dojo:progress';
const empty = (): Progress => ({ version: 1, solved: {}, hints: {} });

export function loadProgress(storage: Pick<Storage, 'getItem'> | undefined = globalThis.localStorage): Progress {
  try {
    const raw = storage?.getItem(KEY);
    if (!raw) return empty();
    const data = JSON.parse(raw);
    if (data?.version !== 1 || typeof data.solved !== 'object' || typeof data.hints !== 'object') return empty();
    // Storage is user-editable: keep only well-formed entries.
    const solved: Progress['solved'] = {};
    for (const [id, date] of Object.entries(data.solved ?? {})) if (typeof date === 'string') solved[id] = date;
    const hints: Progress['hints'] = {};
    for (const [id, n] of Object.entries(data.hints ?? {})) {
      const v = Math.trunc(Number(n));
      if (Number.isFinite(v)) hints[id] = Math.min(3, Math.max(0, v));
    }
    return { version: 1, solved, hints };
  } catch {
    return empty();
  }
}

export function saveProgress(p: Progress, storage: Pick<Storage, 'setItem'> | undefined = globalThis.localStorage): boolean {
  try {
    storage?.setItem(KEY, JSON.stringify(p));
    return true;
  } catch {
    return false;
  }
}

export const exportProgress = (p: Progress) => JSON.stringify({ app: 'shell-dojo', exported: new Date().toISOString(), ...p }, null, 2);

/** Where to start when the URL names no challenge: the first unsolved one, or the last when all are solved. */
export function resumeIndex(p: Progress, ids: string[]): number {
  const i = ids.findIndex((id) => !p.solved[id]);
  return i === -1 ? Math.max(0, ids.length - 1) : i;
}
