import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { SitePage } from '@/components/site-page';
import { isLang } from '@/lib/i18n-langs';
import { langPath, pageMetadata } from '@/lib/seo';

// Изменения из админки видны сразу.
export const dynamic = 'force-dynamic';
export const metadata: Metadata = pageMetadata('ky');

export default async function Page() {
  // Кто уже выбирал язык, попадает на его адрес. У поисковиков выбора нет, они видят кыргызский.
  const saved = (await cookies()).get('lang')?.value;
  if (isLang(saved) && saved !== 'ky') redirect(langPath(saved));
  return <SitePage lang="ky" />;
}
