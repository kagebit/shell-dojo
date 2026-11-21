import { parse } from 'yaml';

export type Lang = 'en' | 'es';
export type Text = Record<Lang, string>;

export interface Challenge {
  id: string;
  level: number;
  title: Text;
  story: Text;
  goal: Text;
  concept: Text;
  hints: [Text, Text, Text];
  flag_sha256: string;
  setup: string;
}

/** Parses the raw YAML files (keyed by path) and sorts them by id. Validation lives in the tests (ajv). */
export function parseChallenges(raw: Record<string, string>): Challenge[] {
  return Object.values(raw)
    .map((text) => parse(text) as Challenge)
    .sort((a, b) => a.id.localeCompare(b.id));
}

export async function sha256Hex(text: string): Promise<string> {
  const data = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/** Spaces around the flag are forgiven; case is not (a flag is exact). */
export async function checkFlag(challenge: Challenge, input: string): Promise<boolean> {
  return (await sha256Hex(input.trim())) === challenge.flag_sha256;
}
