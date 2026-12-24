import { cookies } from 'next/headers';
import { Home } from '@/components/home';
import { isLang } from '@/lib/i18n-langs';
import { getSiteData } from '@/lib/site-data';

// Изменения из админки видны сразу.
export const dynamic = 'force-dynamic';

export default async function Page() {
  const [data, cookieStore] = await Promise.all([getSiteData(), cookies()]);
  const saved = cookieStore.get('lang')?.value;
  return <Home data={data} initialLang={isLang(saved) ? saved : 'ky'} />;
}
