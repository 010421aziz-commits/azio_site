'use client';

import dynamic from 'next/dynamic';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { useReducedMotion } from 'framer-motion';
import { useLang } from '@/lib/i18n';
import { dirOf } from '@/lib/i18n-langs';
import { holdAtOpenBook } from '@/lib/hero-stop';
import type { SiteData } from '@/lib/site-data';

// 3D загружается отдельно, чтобы текст появился сразу.
const QuranScene = dynamic(() => import('./quran-scene').catch(() => ({ default: SceneUnavailable })), { ssr: false });
function SceneUnavailable({ onFail }: { onFail: () => void; onUse: () => void; onZoom: (zoomed: boolean) => void }) {
  useEffect(onFail, [onFail]);
  return null;
}

// Насколько нужно прокрутить, чтобы Коран открылся.
const OPEN_AFTER = 40;

export function Hero({ settings }: { settings: SiteData['settings'] }) {
  const { lang, t, c } = useLang();
  const still = Boolean(useReducedMotion());
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [used, setUsed] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const section = useRef<HTMLElement>(null);
  const onReady = useCallback(() => setReady(true), []);
  const onUse = useCallback(() => setUsed(true), []);
  const onFail = useCallback(() => setFailed(true), []);

  useEffect(() => {
    const onScroll = () => setOpen(window.scrollY > OPEN_AFTER);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Точка остановки — конец закреплённого экрана: следующее касание сразу ведёт вниз.
  useEffect(() => holdAtOpenBook(() => {
    const element = section.current;
    return element ? element.offsetHeight - (element.firstElementChild as HTMLElement).offsetHeight : 0;
  }), []);

  return (
    <section ref={section} className="relative h-[calc(var(--screen)*1.6)] bg-night" data-open={open}>
      <div className="sticky top-0 h-[var(--screen)] min-h-[540px] overflow-hidden">
        <div aria-hidden="true" className="hero-sky" />
        {!failed && <div className={`absolute inset-0 transition-opacity duration-1000 ${ready ? 'opacity-100' : 'opacity-0'}`}><QuranScene open={open} still={still} onReady={onReady} onFail={onFail} onUse={onUse} onZoom={setZoomed} /></div>}
        {!failed && <p className={`pointer-events-none absolute bottom-5 left-[73.5%] hidden -translate-x-1/2 text-sm text-white/65 transition-opacity duration-700 lg:block ${open && ready && !used ? 'opacity-100 [transition-delay:4s]' : 'opacity-0'}`}>{t.bookHint}</p>}
        {failed && <div aria-hidden="true" className="hero-cover"><span lang="ar" dir="rtl">القرآن الكريم</span></div>}

        {/* Пока Коран приближён, текст спрятан и не мешает читать. */}
        {/* Книга всегда справа, поэтому и на арабском текст стоит слева от неё. */}
        <div dir="ltr" inert={zoomed} className={`container-x pointer-events-none relative z-10 flex h-full items-end pb-10 transition-opacity duration-500 lg:items-center lg:pb-0 lg:pt-16 ${zoomed ? 'opacity-0' : 'opacity-100'}`}>
          <div dir={dirOf(lang)} className="grid w-full lg:w-[46%]">
            {/* Книга закрыта: хадис */}
            <div inert={open} className={`hero-stage ${open ? 'hero-stage-before' : 'pointer-events-auto'}`}>
              <figure>
                <blockquote>
                  <p lang="ar" dir="rtl" className={`hero-arabic text-balance text-center font-calligraphy text-[min(2.05rem,8.6vw)] font-bold leading-[1.8] sm:text-[3.3rem] sm:leading-[1.8] ${lang === 'ar' ? 'lg:text-right' : 'lg:text-left'} lg:text-[2.9rem] lg:leading-[1.8] xl:text-[3.6rem] xl:leading-[1.8]`}>
                    خَيْرُكُمْ مَنْ تَعَلَّمَ الْقُرْآنَ وَعَلَّمَهُ
                  </p>
                  {t.hadith && <p className="hero-translation mt-4 text-balance text-center font-display text-lg leading-relaxed text-white sm:text-2xl lg:mt-7 lg:text-start">{lang === 'en' || lang === 'tr' ? `“${t.hadith}”` : `«${t.hadith}»`}</p>}
                </blockquote>
                <figcaption className="hero-translation mt-3 text-center text-sm text-white/65 lg:text-start">{t.hadithSource}</figcaption>
              </figure>
              <p className="hero-translation mt-6 flex items-center justify-center gap-2 text-sm font-medium text-champagne lg:mt-12 lg:justify-start"><ChevronDown size={18} className="animate-bounce" />{t.scroll}</p>
            </div>

            {/* Книга раскрыта: академия */}
            <div inert={!open} className={`hero-stage text-center lg:text-start ${open ? 'pointer-events-auto [transition-delay:900ms]' : 'hero-stage-after'}`}>
              {!failed && <p className={`pointer-events-none mb-4 text-xs text-white/65 transition-opacity duration-700 [@media(max-height:719px)]:hidden lg:hidden ${used ? 'opacity-0' : 'opacity-100'}`}>{t.bookHint}</p>}
              <h1 className="text-4xl font-bold leading-tight text-white sm:text-6xl xl:text-7xl">{c(settings.heroTitle)}</h1>
              <p className="mx-auto mt-4 max-w-xl text-base leading-7 text-white/80 sm:text-xl sm:leading-8 lg:mx-0 lg:mt-6">{c(settings.heroSubtitle)}</p>
              <p className="mt-3 text-sm text-gold-light">{c(settings.heroLocation)}</p>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-3 lg:mt-9 lg:justify-start">
                <a href="#about" className="rounded-xl bg-gold px-6 py-3.5 text-sm font-bold text-dark transition-colors duration-300 hover:bg-gold-light">{t.about}</a>
                <a href="#programs" className="rounded-xl border border-white/35 px-6 py-3.5 text-sm font-bold text-white transition-colors duration-300 hover:bg-white/10">{t.programs}</a>
                <a href="#contact" className="flex items-center gap-1 px-3 py-3 text-sm font-bold text-gold-light transition-colors hover:text-white">{t.contact}<ChevronRight size={16} className="rtl:rotate-180" /></a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
