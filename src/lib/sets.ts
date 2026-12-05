// Teacher mode: a class set is only a link (?set=1,4,16). No accounts, nothing stored, nothing sent anywhere else.

export const challengeNumber = (id: string) => Number(id.slice(0, 2));

/** The ids a link asks for, in challenge order. Anything that is not the number of an existing challenge is ignored. */
export function parseSet(search: string, ids: string[]): string[] {
  const raw = new URLSearchParams(search).get('set') ?? '';
  const wanted = new Set(raw.split(',').filter((s) => /^\d{1,2}$/.test(s)).map(Number));
  return ids.filter((id) => wanted.has(challengeNumber(id)));
}

export const setQuery = (ids: string[]) => (ids.length ? `?set=${ids.map(challengeNumber).join(',')}` : '');
