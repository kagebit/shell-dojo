// What the front page says about the challenges comes from the data: the YAML files that exist and the
// plan (challenges/plan.json: how many each level is meant to have). A number with no file is "planned".
import type { Challenge } from './challenges';
import { challengeNumber } from './sets';

export interface Slot { number: number; challenge?: Challenge }
export interface Level { level: number; solvable: number; slots: Slot[] }

export function curriculum(challenges: Challenge[], plan: Record<string, number>): Level[] {
  const used = new Set(challenges.map((c) => challengeNumber(c.id)));
  let free = 0;
  const nextFree = () => { do free++; while (used.has(free)); return free; };
  return Object.entries(plan)
    .map(([level, planned]) => ({ level: Number(level), planned }))
    .sort((a, b) => a.level - b.level)
    .map(({ level, planned }) => {
      const real: Slot[] = challenges.filter((c) => c.level === level).map((c) => ({ number: challengeNumber(c.id), challenge: c }));
      const missing: Slot[] = Array.from({ length: Math.max(0, planned - real.length) }, () => ({ number: nextFree() }));
      return { level, solvable: real.length, slots: [...real, ...missing] };
    });
}
