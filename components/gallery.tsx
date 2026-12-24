'use client';

import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { photo } from '@/lib/image';
import { useLang } from '@/lib/i18n';
import { Photo } from './photo';
import { Title } from './sections';

type GalleryProps = { title: string; images: string[] };

export function Gallery(props: GalleryProps) {
  return props.images.length ? <GallerySection {...props} /> : null;
}

function GallerySection({ title, images: all }: GalleryProps) {
  const [gone, setGone] = useState<string[]>([]);
  const images = all.filter((src) => !gone.includes(src));
  const { t, c } = useLang();
  const reduced = useReducedMotion();
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [distance, setDistance] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const total = images.length;
  const open = selected !== null;

  // На компьютере лента едет вбок при прокрутке. На телефоне её листают пальцем.
  useEffect(() => {
    const element = track.current;
    if (!element) return;
    const wide = window.matchMedia('(min-width: 1024px) and (pointer: fine)');
    const measure = () => setDistance(wide.matches && !reduced ? Math.max(0, element.scrollWidth - element.clientWidth) : 0);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    wide.addEventListener('change', measure);
    return () => { observer.disconnect(); wide.removeEventListener('change', measure); };
  }, [reduced, total]);

  const { scrollYProgress } = useScroll({ target: section, offset: ['start start', 'end end'] });
  const x = useTransform(scrollYProgress, (value) => -value * distance);

  const step = (delta: number) => setSelected((current) => current === null ? null : (current + delta + total) % total);
  // Пока фото открыто: Esc закрывает, стрелки листают, страница под ним не прокручивается.
  useEffect(() => {
    if (!open) return;
    const move = (delta: number) => setSelected((current) => current === null ? null : (current + delta + total) % total);
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setSelected(null);
      if (event.key === 'ArrowLeft') move(-1);
      if (event.key === 'ArrowRight') move(1);
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = ''; };
  }, [open, total]);

  const pinned = distance > 0;
  const arrow = 'absolute top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-white/15 text-white transition hover:bg-white/30';

  return (
    <section id="gallery" ref={section} className="relative bg-cream" style={pinned ? { height: `calc(100svh + ${distance}px)` } : undefined}>
      <div className={pinned ? 'sticky top-0 flex h-[100svh] flex-col justify-center overflow-hidden pt-16' : 'py-20'}>
        <div className={`container-x ${pinned ? '[&>div]:mb-8 [&_h2]:text-5xl' : ''}`}><Title dark={false} copy={t.galleryCopy}>{c(title)}</Title></div>
        <motion.div ref={track} style={{ x }} className={`flex gap-4 px-5 sm:px-8 lg:gap-6 ${pinned ? '' : 'snap-x snap-mandatory overflow-x-auto pb-4'}`}>
          {images.map((src, index) => (
            <button key={src} type="button" aria-label={`${t.photo} ${index + 1}. ${t.galleryHint}`} onClick={() => setSelected(index)}
              className={`group relative h-[62vw] sm:h-[52svh] max-h-[640px] shrink-0 snap-center overflow-hidden rounded-3xl bg-cream-2 ${index % 3 === 1 ? 'w-[72vw] sm:w-[340px] lg:w-[400px]' : 'w-[82vw] sm:w-[560px] lg:w-[760px]'}`}>
              <Photo src={src} sizes="(min-width: 1024px) 760px, 82vw" onGone={() => setGone((list) => [...list, src])} alt={`${t.photoAlt}, ${index + 1}`} className="h-full w-full object-cover transition-transform duration-1000 ease-out group-hover:scale-105" />
            </button>
          ))}
        </motion.div>
      </div>

      {selected !== null && images[selected] && (
        <div role="dialog" aria-modal="true" aria-label={t.gallery} className="fixed inset-0 z-[60] grid place-items-center bg-night/95 p-4 sm:p-10" onClick={() => setSelected(null)}>
          <img onClick={(event) => event.stopPropagation()} {...photo(images[selected], '100vw')} alt={`${t.photoAlt}, ${selected + 1}`} className="max-h-[82svh] w-auto max-w-full rounded-xl object-contain" />
          <button type="button" autoFocus aria-label={t.close} className="absolute right-4 top-4 grid h-12 w-12 place-items-center rounded-full bg-white/15 text-white transition hover:bg-white/30"><X size={24} /></button>
          {total > 1 && <>
            <button type="button" aria-label={t.prev} className={`${arrow} left-3`} onClick={(event) => { event.stopPropagation(); step(-1); }}><ChevronLeft size={24} /></button>
            <button type="button" aria-label={t.next} className={`${arrow} right-3`} onClick={(event) => { event.stopPropagation(); step(1); }}><ChevronRight size={24} /></button>
            <p className="absolute bottom-4 text-sm text-white/75">{selected + 1} / {total}</p>
          </>}
        </div>
      )}
    </section>
  );
}
