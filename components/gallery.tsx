'use client';

import { useInView } from 'framer-motion';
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
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const near = useInView(section, { once: true, margin: '800px' });
  const [index, setIndex] = useState(0);
  const [{ offset, end }, setPosition] = useState({ offset: 0, end: false });
  const [selected, setSelected] = useState<number | null>(null);
  const total = images.length;
  const open = selected !== null;

  // Лента стоит на месте и едет только по кнопкам: ни прокрутка, ни палец её не двигают.
  useEffect(() => {
    const element = track.current;
    const frame = element?.parentElement;
    if (!element || !frame) return;
    const measure = () => {
      const [first, current] = [element.children[0], element.children[index]] as HTMLElement[];
      if (!current) { setIndex(0); return; }
      const furthest = Math.max(0, element.scrollWidth - frame.clientWidth);
      const wanted = current.offsetLeft - first.offsetLeft;
      setPosition({ offset: Math.min(wanted, furthest), end: wanted >= furthest - 1 });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    observer.observe(frame);
    return () => observer.disconnect();
  }, [index, total]);
  const turn = (delta: 1 | -1) => {
    // После последнего фото снова первое.
    if (delta === 1) { setIndex(end ? 0 : index + 1); return; }
    const element = track.current;
    if (index > 0 || !element) { setIndex(Math.max(0, index - 1)); return; }
    const items = [...element.children] as HTMLElement[];
    const furthest = element.scrollWidth - element.parentElement!.clientWidth;
    const last = items.findIndex((item) => item.offsetLeft - items[0].offsetLeft >= furthest - 1);
    setIndex(last < 0 ? total - 1 : last);
  };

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

  const turnButton = 'grid h-14 w-14 place-items-center rounded-full bg-navy text-white transition-colors duration-300 hover:bg-deep active:bg-night';
  const arrow = 'absolute top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-white/15 text-white transition hover:bg-white/30';

  return (
    <section id="gallery" ref={section} className="bg-cream py-20 md:py-28">
      <div className="container-x"><Title dark={false} copy={t.galleryCopy}>{c(title)}</Title></div>
      <div dir="ltr" className="relative overflow-clip">
        <div ref={track} style={{ transform: `translate3d(${-offset}px, 0, 0)` }} className="flex w-max gap-6 px-5 transition-transform duration-700 ease-out sm:px-8 lg:gap-6">
          {images.map((src, i) => (
            <button key={src} type="button" aria-label={`${t.photo} ${i + 1}. ${t.galleryHint}`} onClick={() => setSelected(i)} onFocus={(event) => { if (event.currentTarget.matches(':focus-visible')) setIndex(i); }}
              className={`group relative h-[78vw] w-[calc(100vw-2.5rem)] shrink-0 overflow-hidden rounded-3xl bg-cream-2 sm:h-[calc(var(--screen)*0.52)] sm:max-h-[640px] ${i % 3 === 1 ? 'sm:w-[340px] lg:w-[400px]' : 'sm:w-[560px] lg:w-[760px]'}`}>
              <Photo src={src} eager={near && i <= index + 2} sizes="(min-width: 1024px) 760px, 80vw" onGone={() => setGone((list) => [...list, src])} alt={`${t.photoAlt}, ${i + 1}`} className="h-full w-full object-cover transition-transform duration-1000 ease-out group-hover:scale-105" />
            </button>
          ))}
        </div>
      </div>
      {total > 1 && (
        <div dir="ltr" className="container-x mt-6 flex items-center justify-center gap-6 md:mt-8">
          <button type="button" aria-label={t.prev} onClick={() => turn(-1)} className={turnButton}><ChevronLeft size={28} /></button>
          <p aria-live="polite" className="min-w-16 text-center text-base font-semibold tabular-nums text-navy sm:hidden">{Math.min(index, total - 1) + 1} / {total}</p>
          <button type="button" aria-label={t.next} onClick={() => turn(1)} className={turnButton}><ChevronRight size={28} /></button>
        </div>
      )}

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
