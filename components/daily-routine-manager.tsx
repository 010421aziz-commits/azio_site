'use client';

import { FormEvent, useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { ROUTINE_ICON_OPTIONS, getRoutineIcon } from '@/lib/routine-icons';

type DailyRoutine = { id: number; time?: string | null; title?: string | null; description?: string | null; icon?: string | null; order: number };

export function DailyRoutineManager() {
  const [items, setItems] = useState<DailyRoutine[]>([]);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => { fetch('/api/daily-routine', { cache: 'no-store' }).then((response) => response.ok ? response.json() : []).then(setItems).catch(() => setError('Расписание жүктөлгөн жок.')); }, []);

  const add = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); setSaving(true); setError('');
    const form = new FormData(event.currentTarget);
    try {
      const response = await fetch('/api/daily-routine', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ time: form.get('time') || undefined, title: form.get('title') || undefined, description: form.get('description') || undefined, icon: form.get('icon') || undefined, order: Number(form.get('order') || items.length) }) });
      if (!response.ok) throw new Error('Unable to create routine item');
      const item = await response.json();
      setItems((value) => [...value, item].sort((left, right) => left.order - right.order || String(left.time).localeCompare(String(right.time))));
      event.currentTarget.reset();
    } catch { setError('Пунктту сактоо ишке ашкан жок.'); }
    finally { setSaving(false); }
  };

  const remove = async (id: number) => {
    if (!confirm('Өчүрүүгө ишенесизби?')) return;
    const response = await fetch(`/api/daily-routine/${id}`, { method: 'DELETE' });
    if (!response.ok) { setError('Өчүрүү ишке ашкан жок.'); return; }
    setItems((value) => value.filter((item) => item.id !== id));
  };

  return <div className="mt-6 grid gap-5">
    <form onSubmit={add} className="grid gap-3 rounded-2xl bg-white p-6 shadow-sm md:grid-cols-[110px_1fr_1fr_150px_100px_auto] md:items-end">
      <label className="grid gap-1 text-sm font-semibold text-navy">Убакыт<input name="time" className="rounded-xl border p-3 font-normal" placeholder="08:00" /></label>
      <label className="grid gap-1 text-sm font-semibold text-navy">Аталышы<input name="title" className="rounded-xl border p-3 font-normal" placeholder="Чай" /></label>
      <label className="grid gap-1 text-sm font-semibold text-navy">Сүрөттөмө<input name="description" className="rounded-xl border p-3 font-normal" placeholder="Кошумча маалымат" /></label>
      <label className="grid gap-1 text-sm font-semibold text-navy">Иконка<select name="icon" defaultValue="clock" className="rounded-xl border p-3 font-normal">{ROUTINE_ICON_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select></label>
      <label className="grid gap-1 text-sm font-semibold text-navy">Тартиби<input name="order" type="number" min="0" defaultValue={items.length} className="rounded-xl border p-3 font-normal" /></label>
      <button disabled={saving} className="flex items-center justify-center gap-2 rounded-xl bg-gold px-4 py-3 font-bold text-navy disabled:opacity-50"><Plus size={17} />Кошуу</button>
    </form>
    <div className="grid gap-3">{items.map((item) => { const Icon = getRoutineIcon(item.icon); return <article key={item.id} className="flex items-center gap-4 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-100 transition-shadow hover:shadow-md"><span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gold/15 text-gold"><Icon size={20} /></span>{item.time && <span className="rounded-full bg-navy/5 px-3 py-1 text-xs font-bold text-navy">{item.time}</span>}<div className="min-w-0 flex-1"><b className="block text-navy">{item.title || 'Аталышы жок'}</b>{item.description && <p className="mt-1 text-sm text-slate-500">{item.description}</p>}</div><button onClick={() => remove(item.id)} className="text-red-500" aria-label="Өчүрүү"><Trash2 size={18} /></button></article>; })}</div>
    {items.length === 0 && <p className="text-sm text-slate-500">Расписание пока пустое.</p>}
    {error && <p className="text-sm text-red-600">{error}</p>}
  </div>;
}