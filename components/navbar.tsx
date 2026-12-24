'use client';

import { ChevronDown, Globe, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { photo } from '@/lib/image';
import { getUI, useLang } from '@/lib/i18n';
import { LANGS, type Lang } from '@/lib/i18n-langs';

function LangSwitch() {
  const { lang, setLang, t } = useLang();
  return (
    <label className="relative flex items-center">
      <span className="sr-only">{t.language}</span>
      <Globe aria-hidden="true" size={16} className="pointer-events-none absolute left-3 text-gold-light" />
      <select value={lang} onChange={(event) => setLang(event.target.value as Lang)} className="cursor-pointer appearance-none rounded-full border border-white/25 bg-night py-2 pl-9 pr-8 text-sm font-medium text-white transition-colors hover:border-gold-light">
        {LANGS.map((item) => <option key={item} value={item} lang={item}>{getUI(item).langName}</option>)}
      </select>
      <ChevronDown aria-hidden="true" size={14} className="pointer-events-none absolute right-3 text-white/70" />
    </label>
  );
}

export function Navbar({ logo }: { logo: string }) {
  const { t, c } = useLang();
  const [open, setOpen] = useState(false);
  const links = [[t.about, '#about'], [t.teachers, '#teachers'], [t.programs, '#programs'], [t.routine, '#routine'], [t.gallery, '#gallery']];
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-white/10 bg-night/95 backdrop-blur-md">
      <div className="container-x flex h-16 items-center justify-between gap-4">
        <a href="#top" className="flex items-center gap-3">
          {logo && <img {...photo(logo, '40px')} alt="" className="h-10 w-10 rounded-full border border-gold/60 object-cover" />}
          <b className="hidden font-display text-base text-white min-[400px]:block">{c('Куран Академия')}</b>
        </a>
        <nav className="hidden gap-6 xl:flex">
          {links.map(([label, href]) => <a key={href} href={href} className="text-sm font-medium text-white/80 transition-colors hover:text-gold-light">{label}</a>)}
        </nav>
        <div className="flex items-center gap-3">
          <LangSwitch />
          <a href="#contact" className="hidden rounded-xl bg-gold px-5 py-2.5 text-sm font-bold text-dark transition-colors hover:bg-gold-light sm:block">{t.signUp}</a>
          <button type="button" aria-label={t.menu} aria-expanded={open} className="grid h-10 w-10 place-items-center text-white xl:hidden" onClick={() => setOpen(!open)}>{open ? <X size={24} /> : <Menu size={24} />}</button>
        </div>
      </div>
      {open && (
        <nav className="border-t border-white/10 bg-night px-5 pb-6 xl:hidden">
          {[...links, [t.contact, '#contact']].map(([label, href]) => <a key={href} href={href} onClick={() => setOpen(false)} className="block border-b border-white/10 py-4 font-display text-xl text-white">{label}</a>)}
        </nav>
      )}
    </header>
  );
}
