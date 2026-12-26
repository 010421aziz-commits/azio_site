'use client';

import { motion, useScroll, useTransform, type MotionValue } from 'framer-motion';
import { ArrowUpRight, BookOpen, Instagram, Landmark, Languages, MapPin, MessageCircle, ScrollText, type LucideIcon } from 'lucide-react';
import { useRef } from 'react';
import { useLang } from '@/lib/i18n';
import type { SiteData } from '@/lib/site-data';
import { DayIcon } from './day-icons';
import { HistoryPath } from './history-path';
import { Photo } from './photo';
import { ContactForm } from './contact-form';

const ease = [0.22, 1, 0.36, 1] as const;
// Только проявление, без сдвига: иначе блок едет сам и кажется, что страница отстаёт от пальца.
const rise = { initial: { opacity: 0 }, whileInView: { opacity: 1 }, viewport: { once: true, amount: 0.15 }, transition: { duration: 0.9, ease } };

export function Title({ children, copy, dark = true }: { children: string; copy?: string; dark?: boolean }) {
  return (
    <motion.div {...rise} className="mb-10 md:mb-16">
      <h2 className={`max-w-4xl text-balance text-3xl font-bold leading-[1.15] sm:text-5xl lg:text-6xl ${dark ? 'text-white' : 'text-navy'}`}>{children}</h2>
      {copy && <p className={`mt-5 max-w-xl text-base leading-7 sm:text-lg ${dark ? 'text-white/70' : 'text-slate-600'}`}>{copy}</p>}
    </motion.div>
  );
}

function Word({ children, progress, range }: { children: string; progress: MotionValue<number>; range: [number, number] }) {
  const opacity = useTransform(progress, range, [0.2, 1]);
  return <motion.span style={{ opacity }}>{children} </motion.span>;
}

// Слова загораются по мере прокрутки.
function LitText({ text }: { text: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.85', 'end 0.45'] });
  const words = text.split(/\s+/);
  return (
    <p ref={ref} className="max-w-5xl text-balance font-display text-2xl leading-snug text-gold-light sm:text-4xl lg:text-5xl lg:leading-[1.25]">
      {words.map((word, index) => <Word key={index} progress={scrollYProgress} range={[index / words.length, (index + 1) / words.length]}>{word}</Word>)}
    </p>
  );
}

export function About({ settings }: { settings: SiteData['settings'] }) {
  const { c, t } = useLang();
  const [lead, ...rest] = settings.aboutText.split('\n').filter((line) => line.trim());
  return (
    <section id="about" className="section bg-gradient-to-b from-night to-ink">
      <div className="container-x">
        <Title>{c(settings.aboutTitle)}</Title>
        {lead && <LitText text={c(lead)} />}

        <dl className="mt-16 grid grid-cols-2 gap-x-6 gap-y-10 border-t border-white/15 pt-10 md:mt-24 lg:grid-cols-4">
          {settings.stats.map(({ value, label }, index) => (
            <motion.div key={label} {...rise} transition={{ ...rise.transition, delay: index * 0.08 }} className="flex flex-col-reverse justify-end">
              <dt className="mt-2 text-sm text-white/70 sm:text-base">{c(label)}</dt>
              <dd className="font-display text-5xl font-bold text-gold sm:text-7xl"><bdi>{value}</bdi></dd>
            </motion.div>
          ))}
        </dl>
      </div>

      {/* Дорога слева той же высоты, что и текст справа, и на телефоне тоже. */}
      <div className="container-x mt-20 grid grid-cols-[7.5rem_minmax(0,1fr)] gap-x-5 sm:grid-cols-[15rem_minmax(0,1fr)] sm:gap-x-10 md:mt-28 lg:grid-cols-[23rem_minmax(0,1fr)] lg:gap-x-24">
        <HistoryPath />
        <div className="max-w-2xl space-y-6 lg:space-y-8">
          <h3 className="text-2xl font-bold text-gold-light sm:text-4xl">{t.history}</h3>
          {rest.map((paragraph) => <motion.p key={paragraph} {...rise} className="text-pretty text-base leading-7 text-white/80 sm:text-lg sm:leading-8 lg:text-xl lg:leading-9">{c(paragraph)}</motion.p>)}
        </div>
      </div>
    </section>
  );
}

const sheets = ['bg-[#f8efd9] text-dark', 'bg-[#e5c878] text-dark', 'bg-[#f8f5ee] text-dark', 'bg-[#cfdcf0] text-dark'];

export function Teachers({ title, teachers }: { title: string; teachers: SiteData['teachers'] }) {
  const { c, t } = useLang();
  if (!teachers.length) return null;
  // «Устаз» в статистике — это число учителей, а на карточке — один учитель, поэтому перевод отдельный.
  // Карточка занимает около двух третей экрана, следующая ложится поверх неё.
  const peek = 8;
  const height = `min(calc(var(--screen) * 0.68), calc(var(--screen) - 5.75rem - ${(teachers.length - 1) * peek}px))`;
  return (
    <section id="teachers" className="section bg-ink">
      <div className="container-x">
        <Title>{c(title)}</Title>
        {/* Расстояние между листами — это пауза: устаз остаётся на экране целиком, пока не подъедет следующий.
            На телефоне она короткая, почти как у программ ниже, чтобы не листать слишком долго. */}
        <div className="space-y-[calc(var(--screen)*0.14)] lg:space-y-[calc(var(--screen)*0.45)]">
          {teachers.map((teacher, index) => (
            <article key={teacher.id} style={{ top: `calc(4.75rem + ${index * peek}px)`, height }}
              className={`sticky flex min-h-[400px] flex-col overflow-hidden rounded-3xl shadow-[0_-14px_40px_rgba(6,13,31,.35)] lg:max-h-[680px] lg:flex-row ${sheets[index % sheets.length]}`}>
              <div className="relative min-h-0 flex-1 lg:order-2 lg:w-1/2 lg:flex-none">
                {teacher.image ? <Photo src={teacher.image} sizes="(min-width: 1024px) 620px, 80vw" alt={c(teacher.name)} className="absolute inset-0 h-full w-full object-cover object-[50%_22%]" /> : <div aria-hidden="true" className="grid h-full place-items-center bg-gradient-to-b from-[#16397a] to-night font-display text-[8rem] leading-none text-gold-light lg:text-[12rem]">{c(teacher.name).charAt(0)}</div>}
              </div>
              <div className="shrink-0 px-5 py-4 sm:px-10 sm:py-7 lg:flex lg:w-1/2 lg:flex-col lg:justify-end lg:p-14">
                <h3 className="text-balance text-[1.375rem] font-bold leading-tight text-navy sm:text-4xl lg:text-5xl">{c(teacher.name)}</h3>
                <p className="mt-1.5 text-lg font-bold leading-snug text-slate-900 sm:text-2xl lg:mt-6 lg:text-3xl">{teacher.position.trim() === 'Устаз' ? t.teacher : c(teacher.position)}</p>
                {teacher.bio && <p className="mt-0.5 text-base font-medium leading-snug text-slate-800 sm:text-xl lg:mt-2 lg:text-2xl">{c(teacher.bio)}</p>}
              </div>
            </article>
          ))}
          <div aria-hidden="true" />
        </div>
      </div>
    </section>
  );
}

export function Features({ title }: { title: string }) {
  const { c, t } = useLang();
  return (
    <section id="features" className="section bg-gradient-to-b from-ink to-deep">
      <div className="container-x">
        <Title>{c(title)}</Title>
        <dl className="border-t border-white/15">
          {t.features.map(([name, copy]) => (
            <motion.div key={name} {...rise} className="grid gap-2 border-b border-white/15 py-7 md:grid-cols-[5fr_7fr] md:gap-10 md:py-9">
              <dt className="font-display text-2xl font-semibold text-gold-light md:text-3xl">{name}</dt>
              <dd className="max-w-xl text-lg leading-8 text-white/80">{copy}</dd>
            </motion.div>
          ))}
        </dl>
      </div>
    </section>
  );
}

const programIcons: Record<string, LucideIcon> = { BookOpen, ScrollText, Languages, MessageCircle, Landmark };

export function Programs({ title, programs }: { title: string; programs: SiteData['programs'] }) {
  const { c, t } = useLang();
  if (!programs.length) return null;
  return (
    <section id="programs" className="section bg-deep">
      <div className="container-x">
        <Title copy={t.programsNote}>{c(title)}</Title>
        {/* Листы ложатся друг на друга, как страницы. */}
        <div className="space-y-6">
          {programs.map((program, index) => {
            const Icon = programIcons[program.icon] ?? BookOpen;
            return (
              <article key={program.id} style={{ top: `calc(5rem + ${index * 14}px)` }} className={`sticky flex min-h-[calc(var(--screen)*0.54)] flex-col justify-between gap-10 rounded-3xl p-7 shadow-[0_-14px_40px_rgba(6,13,31,.28)] sm:p-12 ${sheets[index % sheets.length]}`}>
                <div className="flex items-start justify-between gap-6">
                  <h3 className="text-3xl font-bold leading-tight text-navy sm:text-5xl lg:text-6xl">{c(program.title)}</h3>
                  <Icon aria-hidden="true" strokeWidth={1.25} className="h-10 w-10 shrink-0 text-navy sm:h-16 sm:w-16" />
                </div>
                <div className="grid gap-6 lg:grid-cols-2 lg:items-end">
                  <p className="max-w-xl text-lg leading-8 text-slate-800">{c(program.description)}</p>
                  <ul className="flex flex-wrap gap-2 lg:justify-end">
                    {program.topics.map((topic) => <li key={topic} className="rounded-full border border-navy/35 px-4 py-1.5 text-sm font-medium text-navy">{c(topic)}</li>)}
                  </ul>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

// Часов нет намеренно: расписание меняется, а порядок дня остаётся.
export function Routine({ items }: { items: SiteData['routine'] }) {
  const { c, t } = useLang();
  if (!items.length) return null;
  return (
    <section id="routine" className="section bg-cream">
      <div className="container-x grid lg:grid-cols-[5fr_7fr] lg:gap-16">
        <div className="lg:sticky lg:top-28 lg:self-start"><Title dark={false} copy={t.routineCopy}>{t.routineTitle}</Title></div>
        <ol className="gap-x-12 sm:columns-2">
          {items.map((item) => (
            <li key={item.id} className="flex min-h-16 break-inside-avoid items-center gap-4 border-b border-navy/15 py-3.5 text-navy">
              <DayIcon title={item.title} fallback={item.icon} />
              <span>
                <span className="block text-lg font-semibold leading-snug">{c(item.title)}</span>
                {item.description && <span className="mt-0.5 block text-sm text-slate-600">{c(item.description)}</span>}
              </span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function Contact({ title, form }: { title: string; form: SiteData['form'] }) {
  const { c, t } = useLang();
  const links: { icon: LucideIcon; name: string; value: string; href: string }[] = [
    { icon: MessageCircle, name: 'WhatsApp', value: '+996 501 041 617', href: 'https://wa.me/996501041617' },
    { icon: MapPin, name: t.address, value: t.addressValue, href: 'https://go.2gis.com/WW0vm' },
    { icon: Instagram, name: 'Instagram', value: '@quranacademy.kg', href: 'https://www.instagram.com/quranacademy.kg' },
  ];
  return (
    <section id="contact" className="section contact-dawn">
      <div className="container-x grid gap-12 lg:grid-cols-2 lg:gap-20">
        <div>
          <Title dark={false}>{c(title)}</Title>
          <ul className="border-t border-navy/20">
            {links.map(({ icon: Icon, name, value, href }) => (
              <li key={name} className="border-b border-navy/20">
                <a href={href} target="_blank" rel="noopener noreferrer" className="group flex items-center gap-5 py-5 text-navy">
                  <Icon size={24} strokeWidth={1.5} className="shrink-0" />
                  <span className="min-w-0 flex-1"><span className="block text-sm text-slate-700">{name}</span><span className="block text-lg font-semibold sm:text-xl"><bdi>{value}</bdi></span></span>
                  <ArrowUpRight size={22} className="shrink-0 transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1 rtl:-scale-x-100 rtl:group-hover:-translate-x-1" />
                </a>
              </li>
            ))}
          </ul>
        </div>
        {form && <motion.div {...rise}><ContactForm config={form} /></motion.div>}
      </div>
    </section>
  );
}

export function Footer() {
  const { c, t } = useLang();
  return (
    <footer className="bg-night py-12 text-white/70">
      <div className="container-x flex flex-col gap-3 !pe-20 sm:flex-row sm:!pe-24 2xl:!pe-8 sm:items-center sm:justify-between">
        <b className="font-display text-lg text-white">{c('Куран Академия')}</b>
        <div className="space-y-1 text-sm sm:text-end">
          <p suppressHydrationWarning>© {new Date().getFullYear()} {t.rights}</p>
          <p>{t.madeBy}: {t.developer}</p>
        </div>
      </div>
    </footer>
  );
}
