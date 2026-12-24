import type { MetadataRoute } from 'next';
import { LANGS } from '@/lib/i18n-langs';
import { langUrls } from '@/lib/seo';

export default function sitemap(): MetadataRoute.Sitemap {
  return LANGS.map((lang) => ({ url: langUrls[lang], alternates: { languages: { ...langUrls, 'x-default': langUrls.ky } } }));
}
