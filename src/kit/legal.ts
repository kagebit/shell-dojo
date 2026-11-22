// kagebit site kit (shared by every kagebit website). Source of truth: _hq/kit/site/.
// Copied by _hq/scripts/sync-site-kit.sh and pinned by sha256 in each repo's test/kit.test.ts:
// edit it in _hq, never in a repo.

export type Lang = 'en' | 'es';
export type Link = [label: string, href: string];
export interface Column { title: string; links: Link[] }

/** The five policy pages every kagebit website has, at the same paths in each site. */
export const LEGAL_PAGES = ['privacy', 'terms', 'trademarks', 'third-party', 'cookies'] as const;
export type LegalPage = (typeof LEGAL_PAGES)[number];

const PATHS: Record<Lang, Record<LegalPage, string>> = {
  en: { privacy: '/privacy/', terms: '/terms/', trademarks: '/trademarks/', 'third-party': '/third-party/', cookies: '/cookies/' },
  es: { privacy: '/es/privacidad/', terms: '/es/terminos/', trademarks: '/es/marcas/', 'third-party': '/es/terceros/', cookies: '/es/cookies/' },
};

const LABELS: Record<Lang, Record<LegalPage, string>> = {
  en: { privacy: 'Privacy', terms: 'Terms and license', trademarks: 'Trademarks', 'third-party': 'Third-party notices', cookies: 'Cookies and storage' },
  es: { privacy: 'Privacidad', terms: 'Términos y licencia', trademarks: 'Marcas', 'third-party': 'Avisos de terceros', cookies: 'Cookies y almacenamiento' },
};

export const legalPath = (lang: Lang, page: LegalPage) => PATHS[lang][page];

/** The same policy page in the other language, for the language switch. */
export const otherLang = (lang: Lang, page: LegalPage): [Lang, string] => {
  const other: Lang = lang === 'en' ? 'es' : 'en';
  return [other, PATHS[other][page]];
};

/** The footer's policies column: identical in every site. */
export const policiesColumn = (lang: Lang): Column => ({
  title: lang === 'es' ? 'Políticas' : 'Policies',
  links: LEGAL_PAGES.map((p) => [LABELS[lang][p], PATHS[lang][p]]),
});

export const DRAFT: Record<Lang, string> = {
  en: 'Draft, not legal advice. Pending review.',
  es: 'Borrador, no es asesoramiento legal. Pendiente de revisión.',
};
