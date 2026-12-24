import { BedDouble, Coffee, GraduationCap, LibraryBig, MoonStar, NotebookPen, Soup, Sunrise, UtensilsCrossed, Volleyball } from 'lucide-react';
import type { ComponentType, ReactNode } from 'react';
import { getRoutineIcon } from '@/lib/routine-icons';

type IconProps = { className?: string };

function Drawing({ className, children }: IconProps & { children: ReactNode }) {
  return <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">{children}</svg>;
}

// Раскрытый Коран на подставке.
const Quran = ({ className }: IconProps) => (
  <Drawing className={className}>
    <path d="M24 12C19 8 12 7 4 9v18c8-2 15-1 20 3 5-4 12-5 20-3V9c-8-2-15-1-20 3Z" fill="currentColor" fillOpacity=".18" />
    <path d="M24 12v18M10 15c3-.4 6 0 8 1M10 20.5c3-.4 6 0 8 1M38 15c-3-.4-6 0-8 1M38 20.5c-3-.4-6 0-8 1M10 44l17-12M38 44 21 32" />
  </Drawing>
);

// Мечеть с двумя минаретами.
const Mosque = ({ className }: IconProps) => (
  <Drawing className={className}>
    <path d="M13 26c0-8 11-9 11-16 0 7 11 8 11 16Z" fill="currentColor" fillOpacity=".18" />
    <path d="M24 10V5M12 26h24v18H12ZM20 44v-6a4 4 0 0 1 8 0v6M3.5 44V19L6 13l2.5 6v25M39.5 44V19L42 13l2.5 6v25M3 44h42" />
  </Drawing>
);

const Broom = ({ className }: IconProps) => (
  <Drawing className={className}>
    <path d="m15 21 16 8c-2 5-3 9-3 14-8 1.5-16 .5-23-4 5-5 8-11 10-18Z" fill="currentColor" fillOpacity=".18" />
    <path d="M36 4 24 25M13 41.5l5-9M21 43l2.5-7M38 36h.01M44 39h.01M38 43h.01" />
  </Drawing>
);

const lucide = (Icon: ComponentType<{ className?: string; strokeWidth?: number }>) => function LucideIcon({ className }: IconProps) {
  return <Icon className={className} strokeWidth={1.7} />;
};

// Иконка подбирается по словам в кыргызском названии из админки.
const rules: [RegExp, ComponentType<IconProps>][] = [
  [/намаз/i, Mosque],
  [/куран/i, Quran],
  [/туруу|ойгонуу/i, lucide(Sunrise)],
  [/тазал/i, Broom],
  [/таңкы тамак|чай/i, lucide(Coffee)],
  [/түшкү тамак/i, lucide(Soup)],
  [/тамак/i, lucide(UtensilsCrossed)],
  [/кошумча/i, lucide(NotebookPen)],
  [/сабак/i, lucide(GraduationCap)],
  [/уйку/i, lucide(BedDouble)],
  [/эс алуу|спорт|оюн/i, lucide(Volleyball)],
  [/китеп/i, lucide(LibraryBig)],
  [/уктоо/i, lucide(MoonStar)],
];

// Если в строке два дела («Куран окуу, Багымдат намазы»), показывается иконка намаза.
export function DayIcon({ title, fallback }: { title: string; fallback?: string | null }) {
  const Icon = rules.find(([pattern]) => pattern.test(title))?.[1] ?? getRoutineIcon(fallback);
  return <Icon aria-hidden="true" className="h-8 w-8 shrink-0 text-gold-dark" />;
}
