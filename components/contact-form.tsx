'use client';

import { FormEvent, useState } from 'react';
import { useLang } from '@/lib/i18n';
import type { SiteData } from '@/lib/site-data';

const WHATSAPP_NUMBER = '996501041617';

export function ContactForm({ config }: { config: NonNullable<SiteData['form']> }) {
  const { t, c } = useLang();
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [whatsappUrl, setWhatsappUrl] = useState('');

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors: Record<string, string> = {};
    for (const field of config.fields) {
      const value = answers[field.name]?.trim() || '';
      if (field.required && !value) nextErrors[field.name] = t.required;
      if (field.type === 'email' && value && !/^\S+@\S+\.\S+$/.test(value)) nextErrors[field.name] = t.badEmail;
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    const text = config.fields
      .map((field) => [field.label, answers[field.name]?.trim()])
      .filter(([, value]) => value)
      .map(([label, value]) => `${label}: ${value}`)
      .join('\n');
    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
    // Opened before the request: browsers block windows opened after an await
    const chat = window.open('', '_blank');
    if (chat) chat.opener = null;

    setSubmitting(true); setStatus('idle'); setWhatsappUrl(url);
    try {
      const response = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ answers }) });
      if (!response.ok) throw new Error('Unable to submit contact form');
      setStatus('success'); setAnswers({});
      chat?.location.replace(url);
    } catch {
      chat?.close();
      setStatus('error');
    } finally {
      setSubmitting(false);
    }
  };

  const input = 'w-full rtl:text-right rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-base text-slate-800 placeholder:text-slate-500 outline-none transition focus:border-gold focus:ring-2 focus:ring-gold/20';

  return (
    <form onSubmit={submit} className="rounded-3xl border border-gold/15 bg-white p-7 shadow-luxury sm:p-10">
      <h3 className="text-2xl font-bold text-navy">{c(config.title)}</h3>
      <p className="mt-1 text-sm text-slate-600">{c(config.subtitle)}</p>
      {status === 'success' && <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">{c(config.successMessage)}<a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="mt-2 block font-bold underline">{t.viaWhatsapp}</a></div>}
      {status === 'error' && <div className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-600">{t.failed}<a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="mt-2 block font-bold underline">{t.viaWhatsapp}</a></div>}
      <div className="mt-6 grid gap-3">
        {config.fields.map((field) => <div key={field.id}>
          {field.type === 'textarea' ? <textarea rows={4} className={input} aria-label={c(field.label)} placeholder={c(field.label)} required={field.required} value={answers[field.name] || ''} onChange={(event) => setAnswers((value) => ({ ...value, [field.name]: event.target.value }))} /> : <input type={field.type === 'phone' ? 'tel' : field.type} className={input} aria-label={c(field.label)} placeholder={c(field.label)} required={field.required} value={answers[field.name] || ''} onChange={(event) => setAnswers((value) => ({ ...value, [field.name]: event.target.value }))} />}
          {errors[field.name] && <small className="mt-1 block text-xs text-red-500">{errors[field.name]}</small>}
        </div>)}
      </div>
      <button disabled={submitting || config.fields.length === 0} className="mt-5 w-full rounded-xl bg-navy py-3.5 text-sm font-bold text-white transition-colors duration-300 hover:bg-navy/80 disabled:opacity-50">
        {submitting ? t.sending : c(config.buttonText)}
      </button>
    </form>
  );
}