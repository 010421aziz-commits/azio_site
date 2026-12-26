'use client';

import { createContext, useContext } from 'react';

import type { Lang } from './i18n-langs';
import { arContent, arUI } from './i18n-ar';
import { moreContent, moreUI } from './i18n-more';

const ui = {
  ...moreUI,
  ar: arUI,
  ky: {
    langName: 'Кыргызча', about: 'Биз жөнүндө', teacher: 'Устаз', teachers: 'Устаздар', programs: 'Программалар', routine: 'Күн тартиби', gallery: 'Галерея', contact: 'Байланыш', signUp: 'Катталуу', menu: 'Меню', language: 'Тил',
    hadith: 'Силердин эң жакшыңар — Куранды үйрөнүп, аны башкаларга үйрөткөнүңөр', hadithSource: 'Пайгамбарыбыздын ﷺ хадиси, Бухари, 5027', bookHint: 'Куранды айлантып, барактап көрсөңүз болот', scroll: 'Куранды ачуу үчүн ылдый жылдырыңыз',
    history: 'Биздин тарых', pathStart: 'Академия ачылды', pathFirst: 'Алгачкы бүтүрүүчүлөр', pathIjazah: 'окуучу Курандан ижаза алды', qari: (n: number) => `${n} каары`, programsNote: 'Окуу багыттары', routineTitle: 'Академиядагы бир күн', routineCopy: 'Таңкы намаздан кечки китепке чейин ар бир саат пайдалуу өтөт.', galleryCopy: 'Илим жолундагы күндөрдөн ирмемдер.', galleryHint: 'Сүрөттү чоңойтуу үчүн басыңыз',
    photo: 'Сүрөт', close: 'Жабуу', prev: 'Мурунку сүрөт', next: 'Кийинки сүрөт', photoAlt: 'Куран Академиянын жашоосу',
    address: 'Дарек', addressValue: 'Бишкек шаары, Кызыл-Адыр 156', whatsapp: 'WhatsApp аркылуу жазуу', sending: 'Жөнөтүлүүдө...', required: 'Бул талаа милдеттүү.', badEmail: 'Email туура эмес.', failed: 'Ката кетти. Кайра аракет кылыңыз же WhatsApp аркылуу жазыңыз.', viaWhatsapp: 'WhatsApp аркылуу жөнөтүү', madeBy: 'Сайтты иштеп чыккан', developer: 'Ибраев Абдулазиз', rights: 'Бардык укуктар корголгон.',
    features: [['Ижаза алуу', 'Санадга негизделген окуу жана устаздын жеке көзөмөлү.'], ['Тажвид', 'Ар бир тамганы туура айтууга жана көркөм окууга көңүл бурабыз.'], ['Тажрыйбалуу устаздар', 'Ар бир окуучуга көңүл бурган окутуучулар жамааты.'], ['Ыйман жана тарбия', 'Билимди адеп, жоопкерчилик жана жакшы мүнөз менен айкалыштырабыз.']],
  },
  ru: {
    langName: 'Русский', about: 'О нас', teacher: 'Учитель', teachers: 'Учителя', programs: 'Программы', routine: 'Распорядок дня', gallery: 'Галерея', contact: 'Контакты', signUp: 'Записаться', menu: 'Меню', language: 'Язык',
    hadith: 'Лучший из вас — тот, кто изучает Коран и обучает ему других', hadithSource: 'Хадис Пророка ﷺ, аль-Бухари, 5027', bookHint: 'Коран можно покрутить и полистать', scroll: 'Листайте вниз, чтобы открыть Коран',
    history: 'Наша история', pathStart: 'Академия открылась', pathFirst: 'Первые выпускники', pathIjazah: 'учеников получили иджазу по Корану', qari: (n: number) => `${n} ${[2, 3, 4].includes(n % 10) ? 'хафиза' : 'хафизов'}`, programsNote: 'Направления обучения', routineTitle: 'Один день в академии', routineCopy: 'От утреннего намаза до вечерней книги каждый час проходит с пользой.', galleryCopy: 'Мгновения из дней на пути знания.', galleryHint: 'Нажмите на фото, чтобы увеличить',
    photo: 'Фото', close: 'Закрыть', prev: 'Предыдущее фото', next: 'Следующее фото', photoAlt: 'Жизнь Куран Академии',
    address: 'Адрес', addressValue: 'г. Бишкек, Кызыл-Адыр 156', whatsapp: 'Написать в WhatsApp', sending: 'Отправляем...', required: 'Это поле обязательно.', badEmail: 'Неверный email.', failed: 'Произошла ошибка. Попробуйте ещё раз или напишите в WhatsApp.', viaWhatsapp: 'Отправить через WhatsApp', madeBy: 'Разработчик сайта', developer: 'Ибраев Абдулазиз', rights: 'Все права защищены.',
    features: [['Получение иджазы', 'Обучение по санаду под личным наблюдением учителя.'], ['Таджвид', 'Уделяем внимание правильному произношению каждой буквы и красивому чтению.'], ['Опытные учителя', 'Коллектив преподавателей, внимательных к каждому ученику.'], ['Вера и воспитание', 'Соединяем знания с адабом, ответственностью и добрым нравом.']],
  },
  tr: {
    langName: 'Türkçe', about: 'Hakkımızda', teacher: 'Hoca', teachers: 'Hocalar', programs: 'Programlar', routine: 'Günlük düzen', gallery: 'Galeri', contact: 'İletişim', signUp: 'Kayıt ol', menu: 'Menü', language: 'Dil',
    hadith: 'Sizin en hayırlınız, Kur’an’ı öğrenen ve öğretendir', hadithSource: 'Hadis-i şerif ﷺ, Buhârî, 5027', bookHint: 'Kur’an’ı döndürebilir, sayfalarını çevirebilirsiniz', scroll: 'Kur’an’ı açmak için aşağı kaydırın',
    history: 'Hikâyemiz', pathStart: 'Akademi açıldı', pathFirst: 'İlk mezunlar', pathIjazah: 'öğrenci Kur’an icazeti aldı', qari: (n: number) => `${n} hafız`, programsNote: 'Eğitim alanları', routineTitle: 'Akademide bir gün', routineCopy: 'Sabah namazından akşam kitabına kadar her saat faydayla geçer.', galleryCopy: 'İlim yolundaki günlerden kareler.', galleryHint: 'Büyütmek için fotoğrafa dokunun',
    photo: 'Fotoğraf', close: 'Kapat', prev: 'Önceki fotoğraf', next: 'Sonraki fotoğraf', photoAlt: 'Kur’an Akademisi’nde yaşam',
    address: 'Adres', addressValue: 'Bişkek, Kızıl-Adır 156', whatsapp: 'WhatsApp’tan yazın', sending: 'Gönderiliyor...', required: 'Bu alan zorunludur.', badEmail: 'E-posta hatalı.', failed: 'Bir hata oluştu. Tekrar deneyin veya WhatsApp’tan yazın.', viaWhatsapp: 'WhatsApp ile gönder', madeBy: 'Site geliştiricisi', developer: 'Ibraev Abdulaziz', rights: 'Tüm hakları saklıdır.',
    features: [['İcazet', 'Senede dayalı eğitim ve hocanın birebir takibi.'], ['Tecvid', 'Her harfin doğru telaffuzuna ve güzel okuyuşa önem veriyoruz.'], ['Tecrübeli hocalar', 'Her öğrenciyle ilgilenen bir hoca kadrosu.'], ['İman ve terbiye', 'İlmi edep, sorumluluk ve güzel ahlakla birleştiriyoruz.']],
  },
};
export type UI = (typeof ui)['ky'];
export const getUI = (lang: Lang): UI => ui[lang];

// Тексты из админки пишутся на кыргызском. Здесь их переводы: [кыргызский, русский, турецкий].
// Узбекский, казахский и английский лежат в i18n-more.ts, арабский — в i18n-ar.ts.
// Если текст в админке изменить, а перевод не добавить, на всех языках покажется кыргызский.
const content: [string, string, string][] = [
  ['Бишкек · Кыргызстан', 'Бишкек · Кыргызстан', 'Bişkek · Kırgızistan'],
  ['Куран Академия', 'Куран Академия', 'Kur’an Akademisi'],
  ['Куранды туура окууга, жаттоого жана ижаза алууга жол ачкан билим ордосу.', 'Центр знаний, открывающий путь к правильному чтению Корана, заучиванию и получению иджазы.', 'Kur’an’ı doğru okumaya, ezberlemeye ve icazet almaya kapı açan ilim yuvası.'],
  ['Сапаттуу билим, жеке көзөмөл жана бекем тарбия аркылуу окуучунун Куран менен байланышын күчөтөбүз.', 'Качественным обучением, личным вниманием и крепким воспитанием мы укрепляем связь ученика с Кораном.', 'Nitelikli eğitim, birebir takip ve sağlam terbiye ile öğrencinin Kur’an’la bağını güçlendiriyoruz.'],
  ['Курандын нуру менен тарбияланган муун', 'Поколение, воспитанное светом Корана', 'Kur’an’ın nuruyla yetişen nesil'],
  ['Куран Академиясы — Куран менен башталган билим, тарбия жана келечек жолу.', 'Куран Академия — путь знаний, воспитания и будущего, который начинается с Корана.', 'Kur’an Akademisi, Kur’an ile başlayan ilim, terbiye ve gelecek yoludur.'],
  ['Куран Академиясы 2019-жылы жаштарга Куранды терең үйрөтүү, аларды билимдүү, адептүү жана коомго пайдалуу инсан кылып тарбиялоо максатында өз ишин баштаган.', 'Куран Академия начала работу в 2019 году, чтобы глубоко обучать молодёжь Корану и воспитывать образованных, благонравных и полезных обществу людей.', 'Kur’an Akademisi, gençlere Kur’an’ı derinlemesine öğretmek ve onları bilgili, edepli, topluma faydalı insanlar olarak yetiştirmek amacıyla 2019 yılında faaliyete başladı.'],
  ['Бүгүнкү күндө Академияда 80 окуучу билим алып, Куранды окуп, жаттап, Кыргызстандын Мусулмандарынын Дин башкармалыгы түзгөн программа боюнча окуусун улантып келет. Билим берүү менен катар окуучулардын адеп-ахлагына, тартибине жана ар тараптуу өнүгүүсүнө өзгөчө көңүл бурулат.', 'Сегодня в Академии учатся 80 учеников: они читают и заучивают Коран и занимаются по программе Духовного управления мусульман Кыргызстана. Наряду с учёбой особое внимание уделяется нравственности, дисциплине и всестороннему развитию.', 'Bugün Akademide 80 öğrenci eğitim görüyor; Kur’an okuyup ezberliyor ve Kırgızistan Müslümanları Dinî İdaresi’nin hazırladığı programa göre öğrenimini sürdürüyor. Eğitimin yanında öğrencilerin ahlakına, disiplinine ve çok yönlü gelişimine özel önem veriliyor.'],
  ['2019-жылдан бери Академияны 130дан ашык хафиз аяктап, алардын ичинен 10 окуучу Курандан ижаза алган. Бүтүрүүчүлөрдүн арасында Ибн Халдун ислам институтунда, Египеттеги Аль-Азхар университетинде жана башка жогорку окуу жайларда билимин улантып жаткандар бар.', 'С 2019 года Академию окончили более 130 хафизов, 10 из них получили иджазу по Корану. Среди выпускников есть те, кто продолжает учёбу в исламском институте Ибн Халдун, университете аль-Азхар в Египте и других вузах.', '2019’dan bu yana Akademiden 130’dan fazla hafız mezun oldu; bunlardan 10’u Kur’an icazeti aldı. Mezunlarımız arasında İbn Haldun İslam Enstitüsü’nde, Mısır’daki El-Ezher Üniversitesi’nde ve diğer yükseköğretim kurumlarında eğitimine devam edenler var.'],
  ['Академиянын устаздарынын эмгеги, окуучулардын жетишкендиктери жана колдоочулардын салымы бул жолдун өнүгүшүнө чоң түрткү болуп келет. Окуучулар Куран жарыштарына катышып, Рамазан айында таравих намаздарында Куран хатым кылууга да салым кошушат.', 'Труд учителей, успехи учеников и вклад тех, кто нас поддерживает, помогают этому пути развиваться. Ученики участвуют в конкурсах по Корану, а в месяц Рамадан — в хатме Корана на таравих-намазах.', 'Hocaların emeği, öğrencilerin başarıları ve destekçilerin katkısı bu yolun gelişmesine büyük güç veriyor. Öğrenciler Kur’an yarışmalarına katılıyor, Ramazan ayında teravih namazlarında hatim indirilmesine de katkı sağlıyor.'],
  ['Ошондой эле футбол, волейбол, саякаттар, лагерлер жана башка иш-чаралар аркылуу окуучулардын дене тарбиясына жана инсандык өнүгүүсүнө көңүл бурулат.', 'Футбол, волейбол, поездки, лагеря и другие мероприятия помогают физическому и личностному развитию учеников.', 'Futbol, voleybol, geziler, kamplar ve diğer etkinliklerle öğrencilerin beden eğitimine ve kişisel gelişimine de önem veriliyor.'],
  ['Куран Академиясы — бул жөн гана билим берүү жайы эмес. Бул — Куранды сүйгөн, адеп-ахлактуу, билимдүү жана коомго кызмат кылган муунду тарбиялоого багытталган жол.', 'Куран Академия — не просто учебное заведение. Это путь воспитания поколения, которое любит Коран, отличается благонравием и знаниями и служит обществу.', 'Kur’an Akademisi yalnızca bir eğitim kurumu değildir. Kur’an’ı seven, ahlaklı, bilgili ve topluma hizmet eden bir nesil yetiştirme yoludur.'],
  ['2019-жылы башталган бул жол бүгүн да уланууда.', 'Путь, начатый в 2019 году, продолжается и сегодня.', '2019’da başlayan bu yol bugün de devam ediyor.'],
  ['Илим, адеп жана ишеним бир жерде', 'Знания, адаб и вера в одном месте', 'İlim, edep ve iman bir arada'],
  ['Максатыңызга ылайык түзүлгөн окуу багыттары', 'Направления обучения под вашу цель', 'Hedefinize uygun eğitim alanları'],
  ['Билимин аманат катары жеткирген устаздар', 'Учителя, передающие знание как аманат', 'İlmi emanet bilerek aktaran hocalar'],
  ['Академиянын жашоосунан көз ирмемдер', 'Мгновения из жизни академии', 'Akademi hayatından kareler'],
  ['Билим жолун бүгүн баштаңыз.', 'Начните путь знания сегодня.', 'İlim yoluna bugün başlayın.'],
  ['Хафиз', 'Хафизов', 'Hafız'], ['Устаз', 'Учителей', 'Hoca'], ['Программа', 'Программ', 'Program'], ['Берилгендик', 'Преданность делу', 'Adanmışlık'], ['Окуучу', 'Учеников', 'Öğrenci'],
  ['Мекеменин чоң устазы', 'Старший учитель академии', 'Kurumun baş hocası'], ['Мүдүр', 'Директор', 'Müdür'],
  ['Куран', 'Коран', 'Kur’an'], ['Фыкх', 'Фикх', 'Fıkıh'], ['Фикх', 'Фикх', 'Fıkıh'], ['Акыйда', 'Акыда', 'Akaid'], ['Медиа', 'Медиа', 'Medya'], ['КУРАН IT МЕДИА', 'КОРАН IT МЕДИА', 'KUR’AN IT MEDYA'], ['Окуу бөлүм башчысы', 'Заведующий учебной частью', 'Eğitim bölümü başkanı'],
  ['Агай', 'Учитель', 'Hoca'], ['Эмир уулу Элдияр', 'Эмир уулу Элдияр', 'Emir uulu Eldiyar'], ['Искандаров Насрулло каары', 'Искандаров Насрулло кары', 'İskandarov Nasrullo Kari'], ['Таштанбеков Шайлообек каары', 'Таштанбеков Шайлообек кары', 'Taştanbekov Şayloobek Kari'], ['Зияидин уулу Азиретали каары', 'Зияидин уулу Азиретали кары', 'Ziyaidin uulu Aziretali Kari'], ['Саттаров Адильжан каары', 'Саттаров Адильжан кары', 'Sattarov Adiljan Kari'], ['Кубанычбек уулу Алтынбек каары', 'Кубанычбек уулу Алтынбек кары', 'Kubanıçbek uulu Altınbek Kari'], ['Абдулазиз Ибраев каары', 'Абдулазиз Ибраев кары', 'Abdulaziz İbrayev Kari'], ['Самаров Актан каары', 'Самаров Актан кары', 'Samarov Aktan Kari'],
  ['Куран жаттоо', 'Заучивание Корана', 'Hafızlık'], ['Куранды туура окуу, жаттоо жана бекем кайталоо үчүн комплекстүү программа.', 'Комплексная программа: правильное чтение, заучивание и прочное повторение Корана.', 'Kur’an’ı doğru okuma, ezberleme ve sağlam tekrar için kapsamlı program.'],
  ['Ижаза', 'Иджаза', 'İcazet'], ['Санад менен окууну өркүндөтүп, ижаза алууга системалуу даярдык.', 'Совершенствование чтения по санаду и системная подготовка к получению иджазы.', 'Senetli okuyuşu geliştirme ve icazete sistemli hazırlık.'],
  ['Араб тили', 'Арабский язык', 'Arapça'], ['Курандын тилин түшүнүү үчүн грамматика, сөз байлыгы жана сүйлөө көндүмдөрү.', 'Грамматика, словарный запас и разговорные навыки, чтобы понимать язык Корана.', 'Kur’an dilini anlamak için dil bilgisi, kelime dağarcığı ve konuşma becerileri.'],
  ['Англис тили', 'Английский язык', 'İngilizce'], ['Окуу, сүйлөө жана күнүмдүк баарлашуу үчүн практикалык тил программасы.', 'Практическая языковая программа для чтения, речи и повседневного общения.', 'Okuma, konuşma ve günlük iletişim için uygulamalı dil programı.'],
  ['Диний сабактар', 'Религиозные дисциплины', 'Dinî dersler'], ['Фикх, акыйда, хадис, сира жана тафсир боюнча системалуу негизги билим.', 'Системные основы фикха, акыды, хадиса, сиры и тафсира.', 'Fıkıh, akaid, hadis, siyer ve tefsirde sistemli temel bilgi.'],
  ['Жаттоо', 'Заучивание', 'Ezber'], ['Кайталоо', 'Повторение', 'Tekrar'], ['Тажвид', 'Таджвид', 'Tecvid'], ['Санад', 'Санад', 'Senet'], ['Кыраат', 'Кыраат', 'Kıraat'], ['Жеке көзөмөл', 'Личное внимание', 'Birebir takip'], ['Нахв', 'Нахв', 'Nahiv'], ['Сарф', 'Сарф', 'Sarf'], ['Окуу', 'Чтение', 'Okuma'], ['Сүйлөө', 'Разговор', 'Konuşma'], ['Хадис', 'Хадис', 'Hadis'], ['Сира', 'Сира', 'Siyer'], ['Тафсир', 'Тафсир', 'Tefsir'],
  ['Эрте менен туруу', 'Подъём', 'Sabah kalkış'], ['Куран окуу', 'Чтение Корана', 'Kur’an okuma'], ['Багымдат намазы', 'Утренний намаз', 'Sabah namazı'], ['Тазалык', 'Уборка', 'Temizlik'], ['Таңкы тамак', 'Завтрак', 'Kahvaltı'], ['Сабак', 'Уроки', 'Ders'], ['Түшкү уйку', 'Дневной сон', 'Öğle uykusu'], ['Түшкү тамак', 'Обед', 'Öğle yemeği'], ['Бешим намазы', 'Обеденный намаз', 'Öğle namazı'], ['Кошумча сабактар', 'Дополнительные уроки', 'Ek dersler'], ['Аср намазы', 'Намаз аср', 'İkindi namazı'], ['Эс алуу', 'Отдых', 'Dinlenme'], ['Шам намазы', 'Вечерний намаз', 'Akşam namazı'], ['Кечки тамак', 'Ужин', 'Akşam yemeği'], ['Китеп окуу', 'Чтение книг', 'Kitap okuma'], ['Куптан намазы', 'Ночной намаз', 'Yatsı namazı'], ['Уктоо', 'Сон', 'Uyku'],
  ['Бизге жазыңыз', 'Напишите нам', 'Bize yazın'], ['Суроолоруңузга жооп беребиз', 'Ответим на ваши вопросы', 'Sorularınızı yanıtlıyoruz'], ['Кабар жөнөтүү', 'Отправить сообщение', 'Mesaj gönder'], ['Кабарыңыз жөнөтүлдү. Жакында байланышабыз!', 'Сообщение отправлено. Скоро свяжемся с вами!', 'Mesajınız gönderildi. Yakında sizinle iletişime geçeceğiz!'],
  ['Аты-жөнүңүз', 'Ваше имя', 'Adınız soyadınız'], ['Телефон номериңиз', 'Ваш номер телефона', 'Telefon numaranız'], ['Email (милдеттүү эмес)', 'Email (необязательно)', 'E-posta (isteğe bağlı)'], ['Сурооңуз', 'Ваш вопрос', 'Sorunuz'],
];

const keyOf = (text: string) => text.replace(/\s+/g, ' ').replace(/\s+,/g, ',').trim().toLocaleLowerCase('ru');
const moreByKey = new Map(moreContent.map((row) => [keyOf(row[0]), row]));
const arByKey = new Map(arContent.map(([ky, ar]) => [keyOf(ky), ar]));
const dictionary = new Map(content.map(([ky, ru, tr]) => {
  const [, uz, kk, en] = moreByKey.get(keyOf(ky)) ?? [ky, ky, ky, ky];
  return [keyOf(ky), { ky, ru, tr, uz, kk, en, ar: arByKey.get(keyOf(ky)) ?? ky }];
}));

// «КУРАН , ТАЖВИД» -> «Куран, тажвид».
function tidy(text: string) {
  const clean = text.replace(/\s+/g, ' ').replace(/\s+,/g, ',').trim();
  if (!clean || clean !== clean.toLocaleUpperCase('ru')) return clean;
  const lower = clean.toLocaleLowerCase('ru');
  return lower.charAt(0).toLocaleUpperCase('ru') + lower.slice(1);
}

export function translate(text: string, lang: Lang): string {
  const whole = dictionary.get(keyOf(text));
  if (whole) return whole[lang];
  // Перечисления через запятую переводятся по частям, если известны все части.
  const parts = text.split(',').map((part) => dictionary.get(keyOf(part))?.[lang]);
  if (parts.length > 1 && parts.every(Boolean)) return parts.join(lang === 'ar' ? '، ' : ', ');
  return tidy(text);
}

export const LangContext = createContext<{ lang: Lang; setLang: (lang: Lang) => void }>({ lang: 'ky', setLang: () => undefined });
export function useLang() {
  const { lang, setLang } = useContext(LangContext);
  return { lang, setLang, t: getUI(lang), c: (text: string) => translate(text, lang) };
}
