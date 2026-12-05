import type { Lang } from './challenges';

export const homePath = (lang: Lang) => (lang === 'es' ? '/es/' : '/');
export const dojoPath = (lang: Lang) => `${homePath(lang)}dojo/`;
export const teachersPath = (lang: Lang) => (lang === 'es' ? '/es/profes/' : '/teachers/');
