import type { Metadata } from 'next';
import { LANGS, type Lang } from './i18n-langs';

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '');

// Кыргызский — главный язык и живёт на главном адресе, у остальных свой: /ru, /tr…
export const langPath = (lang: Lang) => (lang === 'ky' ? '/' : `/${lang}`);

// Заголовок и описание, которые видны в поиске. Слова выбраны те, которыми люди ищут медресе.
export const SEO: Record<Lang, { name: string; title: string; description: string; locale: string }> = {
  ky: { name: 'Куран Академия', locale: 'ky_KG', title: 'Куран Академия — Бишкектеги медресе | Куран жаттоо, ижаза', description: 'Бишкектеги Куран медресеси: Куран жаттоо (хафиз, каары), тажвид, ижаза, араб тили, англис тили жана диний сабактар. Дарек: Кызыл-Адыр 156.' },
  ru: { name: 'Куран Академия', locale: 'ru_RU', title: 'Куран Академия — медресе в Бишкеке | Заучивание Корана', description: 'Медресе в Бишкеке: заучивание Корана (хафиз, кары), таджвид, иджаза, арабский и английский языки, исламские предметы. Адрес: Кызыл-Адыр 156.' },
  tr: { name: 'Kur’an Akademisi', locale: 'tr_TR', title: 'Kur’an Akademisi — Bişkek’te medrese | Hafızlık ve icazet', description: 'Bişkek’te Kur’an medresesi: hafızlık, tecvid, icazet, Arapça, İngilizce ve dinî dersler. Adres: Kızıl-Adır 156.' },
  uz: { name: 'Qurʼon Akademiyasi', locale: 'uz_UZ', title: 'Qurʼon Akademiyasi — Bishkekdagi madrasa | Qurʼon yodlash', description: 'Bishkekdagi Qurʼon madrasasi: Qurʼon yodlash (hofiz, qori), tajvid, ijoza, arab va ingliz tillari, diniy fanlar. Manzil: Qizil-Adir 156.' },
  kk: { name: 'Құран Академиясы', locale: 'kk_KZ', title: 'Құран Академиясы — Бішкектегі медресе | Құран жаттау', description: 'Бішкектегі Құран медресесі: Құран жаттау (хафиз, қари), тәжуид, ижаза, араб және ағылшын тілдері, діни пәндер. Мекенжайы: Қызыл-Адыр 156.' },
  en: { name: 'Quran Academy', locale: 'en_US', title: 'Quran Academy — madrasa in Bishkek | Quran memorization', description: 'Quran madrasa in Bishkek, Kyrgyzstan: Quran memorization (hifz), tajweed, ijazah, Arabic, English and Islamic studies. Address: 156 Kyzyl-Adyr.' },
  ar: { name: 'أكاديمية القرآن', locale: 'ar_AR', title: 'أكاديمية القرآن — مدرسة قرآنية في بيشكيك | حفظ القرآن', description: 'مدرسة قرآنية في بيشكيك، قيرغيزستان: حفظ القرآن والتجويد والإجازة واللغة العربية والإنجليزية والعلوم الشرعية. العنوان: شارع قيزيل أدير، 156.' },
};

export const langUrls = Object.fromEntries(LANGS.map((lang) => [lang, `${SITE_URL}${langPath(lang)}`])) as Record<Lang, string>;

export function pageMetadata(lang: Lang): Metadata {
  const { name, title, description, locale } = SEO[lang];
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: langUrls[lang], languages: { ...langUrls, 'x-default': langUrls.ky } },
    openGraph: { type: 'website', siteName: name, title, description, url: langUrls[lang], locale, alternateLocale: LANGS.filter((item) => item !== lang).map((item) => SEO[item].locale) },
  };
}

// Карточка академии для поисковиков: название, адрес, телефон, Instagram.
export function schoolJsonLd(lang: Lang, logo: string): string {
  const { name, description } = SEO[lang];
  const school = {
    '@context': 'https://schema.org',
    '@type': 'EducationalOrganization',
    '@id': `${SITE_URL}/#school`,
    name,
    alternateName: [...new Set(Object.values(SEO).map((item) => item.name))].filter((item) => item !== name),
    description,
    url: langUrls[lang],
    ...(logo && { logo: new URL(logo, SITE_URL).href, image: new URL(logo, SITE_URL).href }),
    foundingDate: '2019',
    telephone: '+996501041617',
    address: { '@type': 'PostalAddress', streetAddress: 'Кызыл-Адыр 156', addressLocality: 'Бишкек', addressCountry: 'KG' },
    hasMap: 'https://go.2gis.com/WW0vm',
    sameAs: ['https://www.instagram.com/quranacademy.kg'],
  };
  return JSON.stringify(school).replace(/</g, '\\u003c');
}
