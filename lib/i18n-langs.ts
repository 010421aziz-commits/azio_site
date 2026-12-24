export const LANGS = ['ky', 'ru', 'tr', 'uz', 'kk', 'en', 'ar'] as const;
export type Lang = (typeof LANGS)[number];
export const isLang = (value: unknown): value is Lang => LANGS.includes(value as Lang);
export const dirOf = (lang: Lang) => (lang === 'ar' ? 'rtl' : 'ltr');
