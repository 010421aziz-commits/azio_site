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

// Запоминает высоту экрана до первого показа страницы. Панель адреса её не меняет: пересчёт только
// при повороте телефона, в самом верху страницы (там прыгать нечему) и на компьютере.
const screenHeight = `(function(){var d=document.documentElement,w=0,fine=matchMedia('(hover:hover) and (pointer:fine)').matches;
function measure(){var p=document.createElement('div');p.style.cssText='position:absolute;visibility:hidden;width:0;height:100svh';document.body.appendChild(p);var h=p.offsetHeight||innerHeight;p.remove();if(h<200)return;d.style.setProperty('--screen',h+'px');w=d.clientWidth}
measure();addEventListener('resize',function(){if(fine||d.clientWidth!==w||scrollY<2)measure()})})()`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ky" suppressHydrationWarning className={`${inter.variable} ${lora.variable} ${amiri.variable} ${ruqaa.variable} ${scheherazade.variable} ${plexArabic.variable} ${amiriQuran.variable}`}>
      <body>
        <script dangerouslySetInnerHTML={{ __html: screenHeight }} />
        {children}
      </body>
    </html>
  );
}