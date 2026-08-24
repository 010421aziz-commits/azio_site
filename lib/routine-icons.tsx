import { BookOpen, Clock3, Landmark, Moon, Sunrise, Utensils, type LucideIcon } from 'lucide-react';

export const ROUTINE_ICON_OPTIONS: { value: string; label: string; icon: LucideIcon }[] = [
  { value: 'sunrise', label: 'Эртең мененки', icon: Sunrise },
  { value: 'prayer', label: 'Намаз', icon: Landmark },
  { value: 'lesson', label: 'Сабак', icon: BookOpen },
  { value: 'meal', label: 'Тамактануу', icon: Utensils },
  { value: 'night', label: 'Кечки', icon: Moon },
  { value: 'clock', label: 'Стандарттуу', icon: Clock3 },
];

const ROUTINE_ICON_MAP: Record<string, LucideIcon> = Object.fromEntries(ROUTINE_ICON_OPTIONS.map(({ value, icon }) => [value, icon]));

export function getRoutineIcon(icon?: string | null): LucideIcon {
  return (icon && ROUTINE_ICON_MAP[icon]) || Clock3;
}
