import type { Lang } from '@/lib/i18n-langs';
import { photo } from '@/lib/image';
import { schoolJsonLd } from '@/lib/seo';
import { getSiteData } from '@/lib/site-data';
import { Home } from './home';

export async function SitePage({ lang }: { lang: Lang }) {
  const data = await getSiteData();
  const { logo } = data.settings;
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: schoolJsonLd(lang, logo && (photo(logo, '512px').src ?? '')) }} />
      <Home data={data} initialLang={lang} />
    </>
  );
}
