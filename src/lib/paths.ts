import type { Lang } from './challenges';

export const dojoPath = (lang: Lang) => (lang === 'es' ? '/es/' : '/');
export const teachersPath = (lang: Lang) => (lang === 'es' ? '/es/profes/' : '/teachers/');
