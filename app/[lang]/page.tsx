import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { SitePage } from '@/components/site-page';
import { isLang } from '@/lib/i18n-langs';
import { pageMetadata } from '@/lib/seo';

export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ lang: string }> };

// Кыргызский живёт на главном адресе, второго ему не нужно.
async function getLang({ params }: Props) {
  const { lang } = await params;
  if (!isLang(lang) || lang === 'ky') notFound();
  return lang;
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  return pageMetadata(await getLang(props));
}

export default async function Page(props: Props) {
  return <SitePage lang={await getLang(props)} />;
}
