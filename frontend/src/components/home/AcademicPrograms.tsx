import { ChevronLeft } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';

interface ProgramItem {
  id: string;
  title: string;
  category: string;
  desc: string;
  image: string;
  link: string;
}

const academicPrograms: ProgramItem[] = [
  {
    id: 'hifz',
    title: 'شعبہ تحفیظ القرآن الکریم',
    category: 'حفظ و قرات',
    desc: 'تجوید و حسنِ قراءت کے بنیادی و اعلیٰ قواعد کے ساتھ قرآن مجید کا مکمل حفظ اور روزانہ کی بنیاد پر باقاعدہ دور۔',
    image: '/images/optimized/hifaz-card.webp',
    link: '/courses',
  },
  {
    id: 'dars-e-nizami',
    title: 'درسِ نظامی (عالم و فاضل کورس)',
    category: 'شریعہ و علومِ اسلامیہ',
    desc: 'قرآن، حدیث، فقہ، اصولِ فقہ، منطق اور عربی ادب کا باقاعدہ جامع نصاب، وفاق المدارس الاسلامیہ الرضویہ سے تصدیق شدہ۔',
    image: '/images/optimized/hadith.webp',
    link: '/courses',
  },
  {
    id: 'tajweed',
    title: 'تجوید و قرات سبعہ و عشرہ',
    category: 'تجوید و لہجہ',
    desc: 'مستند قراء کرام کے زیرِ نگرانی مخارج و صفات کی درستی، ترتیل و حدر اور قرات کی عملی مشق۔',
    image: '/images/optimized/tajweed-card.webp',
    link: '/courses',
  },
  {
    id: 'arabic',
    title: 'عربی زبان و ادب کورس',
    category: 'زبان دانی',
    desc: 'جدید و کلاسیکی عربی بول چال، نحو و صرف اور فصیح عربی تحریر و تقریر پر خصوصی عملی توجہ۔',
    image: '/arabic-language.jpg',
    link: '/courses',
  },
  {
    id: 'takhasusat',
    title: 'تخصص فی الفقہ والافتاء',
    category: 'اعلیٰ تخصص',
    desc: 'فقہِ اسلامی، معاشی و جدید فقہی مسائل پر فتوٰی نویسی اور اصولِ افتاء کی گہری تحقیقی و عملی تربیت۔',
    image: '/takhasus.jpeg',
    link: '/program?id=5',
  },
  {
    id: 'khasusi-dars-e-nizami',
    title: 'خصوصی درسِ نظامی برائے کالج طلبہ',
    category: 'عصری و دینی امتزاج',
    desc: 'اسکول، کالج اور یونیورسٹی کے طلبہ و ملازمین کے لیے اوقاتِ کار کے مطابق لچکدار اور منظم دینی تعلیم۔',
    image: '/images/optimized/hadith.webp',
    link: '/courses',
  },
  {
    id: 'almiya-khasoosi',
    title: 'عالمیہ خصوصی برائے بی اے پاس (مساوی ایم اے)',
    category: 'فاسٹ ٹریک ۲ سالہ ڈگری',
    desc: 'بی اے / گریجویشن پاس طلبہ و طالبات کے لیے صرف ۲ سال میں مکمل عالمیہ کورس، مساوی ایم اے عربی و اسلامیات (HEC منظور شدہ)۔',
    image: '/images/optimized/hadith.webp',
    link: '/program?id=7',
  },
];

const PROGRAM_THEMES = [
  {
    topBar: 'bg-gradient-to-r from-emerald-500 to-teal-500',
    card: 'bg-gradient-to-br from-emerald-50/90 via-white to-teal-50/70 border-2 border-emerald-200 hover:border-emerald-400',
    badge: 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white',
    titleHover: 'group-hover:text-emerald-700',
    link: 'text-emerald-700 hover:text-emerald-900',
    tag: 'bg-emerald-100 text-emerald-900 border-emerald-200',
  },
  {
    topBar: 'bg-gradient-to-r from-indigo-500 to-blue-500',
    card: 'bg-gradient-to-br from-indigo-50/90 via-white to-blue-50/70 border-2 border-indigo-200 hover:border-indigo-400',
    badge: 'bg-gradient-to-r from-indigo-600 to-blue-600 text-white',
    titleHover: 'group-hover:text-indigo-700',
    link: 'text-indigo-700 hover:text-indigo-900',
    tag: 'bg-indigo-100 text-indigo-900 border-indigo-200',
  },
  {
    topBar: 'bg-gradient-to-r from-rose-500 to-pink-500',
    card: 'bg-gradient-to-br from-rose-50/90 via-white to-pink-50/70 border-2 border-rose-200 hover:border-rose-400',
    badge: 'bg-gradient-to-r from-rose-600 to-pink-600 text-white',
    titleHover: 'group-hover:text-rose-700',
    link: 'text-rose-700 hover:text-rose-900',
    tag: 'bg-rose-100 text-rose-900 border-rose-200',
  },
  {
    topBar: 'bg-gradient-to-r from-amber-500 to-orange-500',
    card: 'bg-gradient-to-br from-amber-50/90 via-white to-orange-50/70 border-2 border-amber-200 hover:border-amber-400',
    badge: 'bg-gradient-to-r from-amber-500 to-orange-600 text-white',
    titleHover: 'group-hover:text-amber-800',
    link: 'text-amber-800 hover:text-orange-900',
    tag: 'bg-amber-100 text-amber-900 border-amber-200',
  },
  {
    topBar: 'bg-gradient-to-r from-purple-500 to-fuchsia-500',
    card: 'bg-gradient-to-br from-purple-50/90 via-white to-fuchsia-50/70 border-2 border-purple-200 hover:border-purple-400',
    badge: 'bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white',
    titleHover: 'group-hover:text-purple-700',
    link: 'text-purple-700 hover:text-purple-900',
    tag: 'bg-purple-100 text-purple-900 border-purple-200',
  },
  {
    topBar: 'bg-gradient-to-r from-teal-500 to-cyan-500',
    card: 'bg-gradient-to-br from-teal-50/90 via-white to-cyan-50/70 border-2 border-teal-200 hover:border-teal-400',
    badge: 'bg-gradient-to-r from-teal-600 to-cyan-600 text-white',
    titleHover: 'group-hover:text-teal-700',
    link: 'text-teal-700 hover:text-teal-900',
    tag: 'bg-teal-100 text-teal-900 border-teal-200',
  },
  {
    topBar: 'bg-gradient-to-r from-sky-500 to-blue-600',
    card: 'bg-gradient-to-br from-sky-50/90 via-white to-blue-50/70 border-2 border-sky-200 hover:border-sky-400',
    badge: 'bg-gradient-to-r from-sky-600 to-blue-600 text-white',
    titleHover: 'group-hover:text-sky-700',
    link: 'text-sky-700 hover:text-sky-900',
    tag: 'bg-sky-100 text-sky-900 border-sky-200',
  },
];

export default function AcademicPrograms() {
  return (
    <section className="py-16 md:py-20 bg-gradient-to-br from-indigo-100/80 via-blue-50 to-sky-100/75 border-b border-indigo-200" dir="rtl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-12 md:mb-16">
          <span className="text-xs md:text-sm font-bold tracking-wide inline-block mb-3 px-4 py-1.5 rounded-full text-white bg-gradient-to-r from-indigo-600 to-blue-600 shadow-sm font-urdu">
            جامعہ کے باقاعدہ تعلیمی شعبہ جات
          </span>
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-black text-slate-900 mb-4 leading-[1.9] md:leading-[2.1] font-urdu">
            نمایاں تعلیمی و تدریسی شعبہ جات
          </h2>
          <p className="text-slate-700 text-sm md:text-base leading-[2.2] md:leading-[2.3] font-urdu">
            وفاق المدارس الاسلامیہ الرضویہ پاکستان کے تصدیق شدہ نصاب کے مطابق دینی و روحانی علوم کی اعلیٰ تعلیم
          </p>
        </div>

        {/* Programs Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
          {academicPrograms.map((program, idx) => {
            const theme = PROGRAM_THEMES[idx % PROGRAM_THEMES.length];
            return (
              <div
                key={program.id}
                className={`relative flex flex-col text-slate-900 shadow-md hover:shadow-xl hover:-translate-y-1 rounded-2xl overflow-hidden transition-[transform,box-shadow] group ${theme.card}`}
              >
                <div className={`h-1.5 w-full ${theme.topBar}`} />
                <div className="aspect-[16/10] overflow-hidden relative bg-slate-100">
                  <Image
                    src={program.image}
                    alt={program.title}
                    fill
                    loading="lazy"
                    quality={65}
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                    sizes="(max-width: 640px) 92vw, (max-width: 1024px) 46vw, 390px"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  <span className={`absolute top-3 right-3 text-xs px-3 py-1 rounded-full font-bold shadow-md font-urdu ${theme.badge}`}>
                    {program.category}
                  </span>
                </div>

                <div className="p-6 md:p-7 flex flex-col flex-1 text-right">
                  <h3 className={`text-lg md:text-xl font-bold text-slate-900 mb-3 leading-[2.2] font-urdu transition-colors ${theme.titleHover}`}>
                    {program.title}
                  </h3>
                  <p className="text-slate-700 text-sm leading-[2.3] mb-6 font-urdu flex-1">
                    {program.desc}
                  </p>
                  <div className="mt-auto pt-3 border-t border-slate-200/70 flex items-center justify-between">
                    <Link
                      href={program.link}
                      prefetch={false}
                      className={`inline-flex items-center text-xs md:text-sm font-bold group/link font-urdu gap-1 ${theme.link}`}
                    >
                      <span>تفصیلات و داخلہ معلومات</span>
                      <ChevronLeft className="w-4 h-4 group-hover/link:-translate-x-1 transition-transform" />
                    </Link>
                    <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border font-urdu ${theme.tag}`}>مفت تعلیم</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
