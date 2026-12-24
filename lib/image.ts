import { getImageProps } from 'next/image';

// Фото из ImgBB сайт уменьшает сам. Ссылки с других адресов показываются как есть.
// Если добавить хост сюда, его нужно добавить и в next.config.ts.
const OPTIMIZED_PREFIX = 'https://i.ibb.co/';

// sizes: какую ширину картинка занимает на экране.
export function photo(src: string, sizes: string) {
  if (!src.startsWith(OPTIMIZED_PREFIX)) return { src };
  const { props } = getImageProps({ src, alt: '', width: 1920, height: 1920, sizes });
  return { src: props.src, srcSet: props.srcSet, sizes: props.sizes };
}
