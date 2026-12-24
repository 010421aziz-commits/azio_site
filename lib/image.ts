import { getImageProps } from 'next/image';

// Фото из ImgBB сайт уменьшает сам. Ссылки с других адресов показываются как есть.
// Если добавить хост сюда, его нужно добавить и в next.config.ts.
const OPTIMIZED_PREFIX = 'https://i.ibb.co/';

// Лёгкие копии этих фото лежат в самом сайте (public/photos). Пока уменьшенной копии нет в кэше, хостинг отдаёт
// оригинал на несколько мегабайт, и страница дёргается. Имя файла — код из ссылки ImgBB.
// Новые фото из админки по-прежнему уменьшаются на лету.
const LOCAL = new Set(['0yzNqkKg', '27b5XkKX', '7Jr4Tv8Y', '7t3gHJqF', '8LVSSBBp', 'gMqDr546', 'HDSL0p73', 'hJjZc651', 'HLNMWbdk', 'JwD609CQ', 'JWKq1HGk', 'KcJ8WJTm', 'MkGJPBFz', 'Mx7Knpx4']);

// sizes: какую ширину картинка занимает на экране. Для телефона пишем 80vw: на больших iPhone со 100vw
// браузер берёт копию 1920 вместо 1080, а она вдвое тяжелее и на глаз не отличается.
export function photo(src: string, sizes: string) {
  if (!src.startsWith(OPTIMIZED_PREFIX)) return { src };
  const id = src.slice(OPTIMIZED_PREFIX.length).split('/')[0];
  if (LOCAL.has(id)) return { src: `/photos/${id}-1080.webp`, srcSet: `/photos/${id}-1080.webp 1080w, /photos/${id}-1920.webp 1920w`, sizes };
  const { props } = getImageProps({ src, alt: '', width: 1920, height: 1920, sizes });
  return { src: props.src, srcSet: props.srcSet, sizes: props.sizes };
}
