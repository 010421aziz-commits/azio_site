import type { Metadata } from 'next';
import { Amiri, Amiri_Quran, Aref_Ruqaa, IBM_Plex_Sans_Arabic, Inter, Lora, Scheherazade_New } from 'next/font/google';
import './globals.css';

// cyrillic-ext нужен для кыргызских букв ң, ө, ү; latin-ext — для турецких ğ, ş, İ.
const inter = Inter({ subsets: ['latin', 'latin-ext', 'cyrillic', 'cyrillic-ext'], variable: '--font-inter', display: 'swap' });
const lora = Lora({ subsets: ['latin', 'latin-ext', 'cyrillic', 'cyrillic-ext'], variable: '--font-lora', display: 'swap' });
const amiri = Amiri({ subsets: ['arabic'], weight: ['400', '700'], variable: '--font-amiri', display: 'swap' });

// Письмо Усмани для страниц 3D-мусхафа; нужен только книге, поэтому без предзагрузки.
const amiriQuran = Amiri_Quran({ subsets: ['arabic'], weight: '400', variable: '--font-amiri-quran', display: 'swap', preload: false });
// Каллиграфия Бисмиллях на первой странице 3D-мусхафа.
const ruqaa = Aref_Ruqaa({ subsets: ['arabic'], weight: '700', variable: '--font-ruqaa', display: 'swap', preload: false });
// Книжный насх с точной расстановкой огласовок для хадиса.
const scheherazade = Scheherazade_New({ subsets: ['arabic'], weight: '700', variable: '--font-scheherazade', display: 'swap' });

// Обычный текст арабской версии сайта; остальным языкам не нужен.
const plexArabic = IBM_Plex_Sans_Arabic({ subsets: ['arabic'], weight: ['400', '700'], variable: '--font-plex-arabic', display: 'swap', preload: false });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
  title: { default: 'Куран Академия | Бишкек', template: '%s | Куран Академия' },
  description: 'Куран жаттоо жана ижаза алуу медресеси — Куран, тажвид, араб тили жана диний сабактар.',
  openGraph: { type: 'website', locale: 'ky_KG', siteName: 'Куран Академия' },
  twitter: { card: 'summary_large_image' },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ky" className={`${inter.variable} ${lora.variable} ${amiri.variable} ${ruqaa.variable} ${scheherazade.variable} ${plexArabic.variable} ${amiriQuran.variable}`}>
      <body>{children}</body>
    </html>
  );
}