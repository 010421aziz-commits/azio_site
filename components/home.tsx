'use client';

import { MotionConfig } from 'framer-motion';
import { useEffect, useState } from 'react';
import { MessageCircle } from 'lucide-react';
import { LangContext, getUI } from '@/lib/i18n';
import { dirOf, type Lang } from '@/lib/i18n-langs';
import { SEO, langPath } from '@/lib/seo';
import type { SiteData } from '@/lib/site-data';
import { Navbar } from './navbar';
import { Hero } from './hero';
import { About, Contact, Features, Footer, Programs, Routine, Teachers } from './sections';
import { Gallery } from './gallery';

export const WHATSAPP_NUMBER = '996501041617';

export function Home({ data, initialLang }: { data: SiteData; initialLang: Lang }) {
  const [lang, setLang] = useState(initialLang);
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  const change = (next: Lang) => {
    setLang(next);
    document.cookie = `lang=${next}; path=/; max-age=31536000; samesite=lax`;
    // У каждого языка свой адрес. Меняем его без перезагрузки, чтобы страница осталась на том же месте.
    window.history.replaceState(null, '', langPath(next) + window.location.search + window.location.hash);
    document.title = SEO[next].title;
  };

  return (
    <LangContext.Provider value={{ lang, setLang: change }}>
      <MotionConfig reducedMotion="user">
        <main id="top" lang={lang} dir={dirOf(lang)} className="site">
          <Navbar logo={data.settings.logo} />
          <Hero settings={data.settings} />
          <About settings={data.settings} />
          <Teachers title={data.settings.teachersTitle} teachers={data.teachers} />
          <Features title={data.settings.featuresTitle} />
          <Programs title={data.settings.programsTitle} programs={data.programs} />
          <div aria-hidden="true" className="dawn" />
          <Routine items={data.routine} />
          <Gallery title={data.settings.galleryTitle} images={data.gallery} />
          <Contact title={data.settings.contactTitle} form={data.form} />
          <Footer />
          <a href={`https://wa.me/${WHATSAPP_NUMBER}`} target="_blank" rel="noopener noreferrer" aria-label={getUI(lang).whatsapp}
            className="whatsapp-button fixed bottom-5 right-5 z-40 rtl:left-5 rtl:right-auto grid h-14 w-14 place-items-center rounded-full bg-[#1fa855] text-white shadow-[0_10px_30px_rgba(0,0,0,.35)] transition duration-300 hover:scale-105">
            <MessageCircle size={26} />
          </a>
        </main>
      </MotionConfig>
    </LangContext.Provider>
  );
}
