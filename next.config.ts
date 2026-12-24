import type { NextConfig } from 'next';
const nextConfig: NextConfig = {
  images: {
    formats: ['image/avif', 'image/webp'],
    remotePatterns: [{ protocol: 'https', hostname: 'i.ibb.co' }],
    // Для каждой ширины оригинал скачивается с ImgBB заново, поэтому ширин немного.
    deviceSizes: [640, 1080, 1920],
    imageSizes: [96, 384],
    // Фото по ссылке ImgBB не меняется, поэтому уменьшенную копию храним 31 день.
    minimumCacheTTL: 2678400,
  },
};
export default nextConfig;
