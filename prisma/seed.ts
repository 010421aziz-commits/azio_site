import { PrismaClient } from '@prisma/client'; import bcrypt from 'bcryptjs';
const db = new PrismaClient();
async function ensureAdmin() {
 if (await db.admin.count()) return;
 const email = process.env.ADMIN_EMAIL, password = process.env.ADMIN_PASSWORD;
 if (!email || !password || password.length < 8) throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD (8+ characters) to create the first admin');
 await db.admin.create({ data: { email, password: await bcrypt.hash(password, 12), name: 'Quran Academy' } });
}
async function main() { await ensureAdmin();
 if (!await db.contact.count()) await db.contact.create({data:{id:'academy-contact',address:'Бишкек шаары, Кызыл-Адыр 156',phone:'+996 501 041 617',instagram:'https://www.instagram.com/quranacademy.kg'}});
 const formConfig = await db.formConfig.findUnique({ where: { id: 'main' } });
 if (!formConfig) await db.formConfig.create({ data: { id: 'main', fields: { create: [
  { label: 'Аты-жөнүңүз', name: 'name', type: 'text', required: true, order: 0 },
  { label: 'Телефон номериңиз', name: 'phone', type: 'phone', required: true, order: 1 },
  { label: 'Email (милдеттүү эмес)', name: 'email', type: 'email', required: false, order: 2 },
  { label: 'Сурооңуз', name: 'message', type: 'textarea', required: true, order: 3 },
 ] } } });
 await db.siteSettings.upsert({where:{id:'main'},update:{},create:{id:'main',heroLocation:'БИШКЕК · КЫРГЫЗСТАН',heroTitle:'Куран Академия',heroSubtitle:'Куранды туура окууга, жаттоого жана ижаза алууга жол ачкан билим ордосу.',heroDescription:'Сапаттуу билим, жеке көзөмөл жана бекем тарбия аркылуу окуучунун Куран менен байланышын күчөтөбүз.',heroImage:'',aboutTitle:'Курандын нуру менен тарбияланган муун',aboutText:'Куран Академия — Куран жаттоо, тажвид жана ижаза багытында системалуу билим берген медресе.\nБиз ар бир окуучуга түшүнүктүү программа, тажрыйбалуу устаз жана жылуу чөйрө сунуштайбыз.',featuresTitle:'Илим, адеп жана ишеним бир жерде',programsTitle:'Максатыңызга ылайык түзүлгөн окуу багыттары',teachersTitle:'Билимин аманат катары жеткирген устаздар',galleryTitle:'Академиянын жашоосунан көз ирмемдер',contactTitle:'Билим жолун бүгүн баштаңыз.',logo:'',aboutImage:'',stats:[{value:'500+',label:'Окуучу'},{value:'10+',label:'Устаз'},{value:'5',label:'Программа'},{value:'100%',label:'Берилгендик'}]}});
 // Only fills an empty table, so restored or edited programs are left alone
 if (await db.program.count()) return;
 const programs: [string,string,string,string[]][]=[['Куран жаттоо','Куранды туура окуу, жаттоо жана бекем кайталоо үчүн комплекстүү программа.','BookOpen',['Жаттоо','Кайталоо','Тажвид']],['Ижаза','Санад менен окууну өркүндөтүп, ижаза алууга системалуу даярдык.','ScrollText',['Санад','Кыраат','Жеке көзөмөл']],['Араб тили','Курандын тилин түшүнүү үчүн грамматика, сөз байлыгы жана сүйлөө көндүмдөрү.','Languages',['Нахв','Сарф','Окуу','Сүйлөө']],['Англис тили','Окуу, сүйлөө жана күнүмдүк баарлашуу үчүн практикалык тил программасы.','MessageCircle',['Grammar','Speaking','Reading','Listening']],['Диний сабактар','Фикх, акыйда, хадис, сира жана тафсир боюнча системалуу негизги билим.','Landmark',['Фикх','Акыйда','Хадис','Сира','Тафсир']]];
 for (const [index, row] of programs.entries()) { const [title,description,icon,topics]=row; await db.program.create({data:{id:`program-${index}`,title,description,icon,topics,order:index}}); }
}
main().finally(()=>db.$disconnect());
