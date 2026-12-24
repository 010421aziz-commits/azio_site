'use client';

import { motion, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from 'framer-motion';
import { ScrollText } from 'lucide-react';
import { useRef } from 'react';
import { useLang } from '@/lib/i18n';
import { dirOf } from '@/lib/i18n-langs';

// Выпускники по годам: [год, сколько каары].
const GRADUATES = [[2022, 23], [2023, 25], [2024, 25], [2025, 33], [2026, 24]] as const;
const IJAZAH = 10;

const COUNT = GRADUATES.length + 2;
const LEFT = 14;
const RIGHT = 86;
// Остановки по очереди слева и справа, поэтому дорога идёт змейкой. Всё в процентах от её размера.
const stopX = (index: number) => (index % 2 ? RIGHT : LEFT);
const stopY = (index: number) => (index / (COUNT - 1)) * 100;
const LINE = Array.from({ length: COUNT }, (_, i) => {
  if (!i) return `M${stopX(0)} 0`;
  const middle = (stopY(i - 1) + stopY(i)) / 2;
  return `C${stopX(i - 1)} ${middle} ${stopX(i)} ${middle} ${stopX(i)} ${stopY(i)}`;
}).join('');

// Где дорога находится по горизонтали на этой высоте: огонёк должен идти точно по ней.
function lineX(progress: number) {
  const position = Math.min(1, Math.max(0, progress)) * (COUNT - 1);
  const index = Math.min(COUNT - 2, Math.floor(position));
  const target = position - index;
  let [low, high] = [0, 1];
  for (let i = 0; i < 14; i++) {
    const t = (low + high) / 2;
    if (1.5 * t - 1.5 * t * t + t * t * t < target) low = t; else high = t;
  }
  return stopX(index) + (stopX(index + 1) - stopX(index)) * (3 * low * low - 2 * low * low * low);
}

function Road({ lit = false }: { lit?: boolean }) {
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" fill="none" strokeLinecap="round" className="absolute inset-0 h-full w-full overflow-visible">
      {(lit ? [['#d4af37', 16, 0.16], ['#d4af37', 9, 0.3], ['#e2b94a', 5, 1], ['#fff3cf', 1.5, 0.9]] as const : [['#efd58a', 5, 0.16]] as const).map(([colour, width, opacity]) => (
        <path key={width} d={LINE} stroke={colour} strokeWidth={width} strokeOpacity={opacity} vectorEffect="non-scaling-stroke" />
      ))}
    </svg>
  );
}

function Stop({ index, progress, title, lines }: { index: number; progress: MotionValue<number>; title: string; lines: string[] }) {
  const { lang } = useLang();
  const at = index / (COUNT - 1);
  const last = index === COUNT - 1;
  const light = useTransform(progress, [at - 0.05, at - 0.005], index ? [0, 1] : [1, 1]);
  const label = useTransform(light, [0, 1], [0.35, 1]);
  const right = index % 2 === 1;
  return (
    <li className="absolute left-0 w-full" style={{ top: `${at * 100}%` }}>
      <span aria-hidden="true" className={`absolute grid -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 border-[#6d6242] bg-ink ${last ? 'h-9 w-9 sm:h-14 sm:w-14' : 'h-5 w-5 sm:h-6 sm:w-6'}`} style={{ left: `${stopX(index)}%` }}>
        <motion.span style={{ opacity: light }} className="absolute -inset-0.5 grid place-items-center rounded-full bg-gradient-to-b from-[#fff0c2] to-gold text-night shadow-[0_0_22px_rgba(226,185,74,.75)]">
          {last && <ScrollText strokeWidth={1.75} className="h-5 w-5 sm:h-7 sm:w-7" />}
        </motion.span>
      </span>
      <motion.div dir={dirOf(lang)} style={{ opacity: label, ...(right ? { right: `calc(${100 - RIGHT}% + var(--gap))`, textAlign: 'right' as const } : { left: `calc(${LEFT}% + var(--gap))`, textAlign: 'left' as const }) }}
        className={`absolute w-[calc(86%-var(--gap))] -translate-y-1/2 ${last ? '[--gap:1.5rem] sm:[--gap:2.5rem]' : '[--gap:1rem] sm:[--gap:1.5rem]'}`}>
        <span className="block font-display text-[1.375rem] font-bold leading-none text-gold-light sm:text-4xl">{title}</span>
        {lines.map((line, i) => <span key={line} className={i ? 'mt-0.5 block text-[0.6875rem] leading-tight text-white/75 sm:text-sm' : 'mt-1.5 block text-[0.8125rem] font-semibold leading-tight text-white sm:text-lg'}>{line}</span>)}
      </motion.div>
    </li>
  );
}

// Золотая дорога истории: загорается вместе с прокруткой и вся светится к концу текста рядом.
export function HistoryPath() {
  const { t } = useLang();
  const still = useReducedMotion();
  const area = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: area, offset: ['start 0.7', 'end 0.7'] });
  // Пружина сглаживает рывки прокрутки, чтобы огонёк плыл, а не дрожал.
  const smooth = useSpring(scrollYProgress, { stiffness: 140, damping: 32, restDelta: 0.0004 });
  const progress = useTransform(smooth, (value) => (still ? 1 : Math.min(1, Math.max(0, value))));
  // Дорога открывается сдвигом двух слоёв навстречу друг другу: так телефону не нужно её перерисовывать.
  const curtain = useTransform(progress, (value) => `${(value - 1) * 100}%`);
  const counter = useTransform(progress, (value) => `${(1 - value) * 100}%`);
  const sparkX = useTransform(progress, (value) => `${lineX(value)}%`);
  const sparkY = useTransform(progress, (value) => `${value * 100}%`);
  const finish = useTransform(progress, [0.96, 1], [0, 1]);

  const stops: { title: string; lines: string[] }[] = [
    { title: '2019', lines: [t.pathStart] },
    ...GRADUATES.map(([year, count], index) => ({ title: String(year), lines: index ? [t.qari(count)] : [t.qari(count), t.pathFirst] })),
    { title: String(IJAZAH), lines: [t.pathIjazah] },
  ];

  return (
    <div dir="ltr" className="relative">
      <div ref={area} className="absolute inset-x-0 bottom-10 top-7">
        <Road />
        <motion.div aria-hidden="true" style={{ y: curtain }} className="absolute inset-0 overflow-hidden">
          <motion.div style={{ y: counter }} className="absolute inset-0"><Road lit /></motion.div>
        </motion.div>
        <motion.div aria-hidden="true" style={{ opacity: finish }} className="absolute inset-0"><Road lit /></motion.div>
        <motion.div aria-hidden="true" style={{ x: sparkX, y: sparkY }} className="pointer-events-none absolute inset-0">
          <span className="absolute -left-5 -top-5 h-10 w-10 rounded-full bg-[radial-gradient(circle,#fffbe9_0%,#fff0c2_14%,rgba(226,185,74,.5)_32%,transparent_68%)]" />
        </motion.div>
        <ol>{stops.map((stop, index) => <Stop key={index} index={index} progress={progress} {...stop} />)}</ol>
      </div>
    </div>
  );
}
