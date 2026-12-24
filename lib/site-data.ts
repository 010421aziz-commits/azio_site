import { prisma } from '@/lib/prisma';

// Фото, которые лежат в самом сайте. Ссылка на фото из админки важнее.
const localPhotos: Record<string, string> = { cmy1narlc0000d7oc66sv9tnx: '/teachers/eldiyar.jpg' };

const fallbackSettings = {
  heroLocation: 'Бишкек · Кыргызстан', heroTitle: 'Куран Академия', heroSubtitle: 'Куранды туура окууга, жаттоого жана ижаза алууга жол ачкан билим ордосу.',
  aboutTitle: 'Курандын нуру менен тарбияланган муун', aboutText: 'Куран Академиясы — Куран менен башталган билим, тарбия жана келечек жолу.', featuresTitle: 'Илим, адеп жана ишеним бир жерде', programsTitle: 'Максатыңызга ылайык түзүлгөн окуу багыттары', teachersTitle: 'Билимин аманат катары жеткирген устаздар', galleryTitle: 'Академиянын жашоосунан көз ирмемдер', contactTitle: 'Билим жолун бүгүн баштаңыз.', logo: '',
  stats: [] as { value: string; label: string }[],
};

// Ошибка одного запроса не должна ронять весь сайт.
async function safe<T>(query: Promise<T>, fallback: T): Promise<T> {
  try { return await query; } catch (error) { console.error('Site data query failed', error); return fallback; }
}

export async function getSiteData() {
  const [settings, teachers, programs, routine, gallery, form] = await Promise.all([
    safe(prisma.siteSettings.findUnique({ where: { id: 'main' } }), null),
    safe(prisma.teacher.findMany({ where: { active: true }, orderBy: { order: 'asc' } }), []),
    safe(prisma.program.findMany({ where: { active: true }, orderBy: { order: 'asc' } }), []),
    safe(prisma.dailyRoutine.findMany({ orderBy: [{ order: 'asc' }, { time: 'asc' }] }), []),
    safe(prisma.gallery.findMany({ orderBy: { order: 'asc' } }), []),
    safe(prisma.formConfig.findUnique({ where: { id: 'main' }, include: { fields: { orderBy: { order: 'asc' } } } }), null),
  ]);
  const s = settings ?? fallbackSettings;
  return {
    settings: {
      heroLocation: s.heroLocation, heroTitle: s.heroTitle, heroSubtitle: s.heroSubtitle,
      aboutTitle: s.aboutTitle, aboutText: s.aboutText, featuresTitle: s.featuresTitle, programsTitle: s.programsTitle, teachersTitle: s.teachersTitle, galleryTitle: s.galleryTitle, contactTitle: s.contactTitle,
      logo: s.logo,
      stats: Array.isArray(s.stats) ? (s.stats as { value: string; label: string }[]) : [],
    },
    teachers: teachers.map(({ id, name, position, bio, image }) => ({ id, name, position, bio: bio ?? '', image: image || localPhotos[id] || '' })),
    programs: programs.map(({ id, title, description, icon, topics }) => ({ id, title, description, icon, topics })),
    routine: routine.filter((item) => item.title?.trim()).map(({ id, title, description, icon }) => ({ id, title: title ?? '', description: description ?? '', icon })),
    gallery: [...new Set(gallery.map((item) => item.image.trim()).filter(Boolean))],
    form: form && { title: form.title, subtitle: form.subtitle, buttonText: form.buttonText, successMessage: form.successMessage, fields: form.fields.map(({ id, label, name, type, required }) => ({ id, label, name, type, required })) },
  };
}
export type SiteData = Awaited<ReturnType<typeof getSiteData>>;
