import Link from 'next/link';
import Image from 'next/image';
import { ChevronLeft } from 'lucide-react';

const faculty = [
  {
    id: '14',
    name: 'مولانا الحاج صوبیدار محمد یوسف نقشبندی مجددی صاحب',
    role: 'چانسلر و سرپرستِ اعلیٰ، جامعہ شیرِ ربانی',
    bio: '۳۰ سالہ عسکری نظم و ضبط اور ۲۴ سالہ دینی اخلاص، اور سلسلہ عالیہ نقشبندیہ مجددیہ کے روحانی فیضان کے امین۔ ادارے کے فکری و تعلیمی استحکام کے سرپرستِ اعلیٰ۔',
    image: '/gallery/1.1مولانا الحاج صوبیدار محمد یوسف نقشبندی مجددی صاحب.jpeg',
    link: '/faculty-profile?id=14',
  },
  {
    id: '1',
    name: 'ڈاکٹر پیر ابو احمد فاروق علی ربانی صاحب',
    role: 'وائس چانسلر و ڈینِ فیکلٹی آف اسلامک اسٹڈیز',
    bio: 'علومِ حدیث، تفاسیر اور شریعت میں 25 سال سے زائد تدریسی و تحقیقی خدمات۔ طلبہ کی علمی و روحانی رہنمائی کے سرپرستِ اعلیٰ۔',
    image: '/gallery/2. ڈاکٹر پیر ابو احمد فاروق علی ربانی صاحب (جدید).jpeg',
    link: '/faculty-profile?id=1',
  },
  {
    id: '4',
    name: 'اسلامک اسکالر حافظ القاری محمد احمد ربانی صاحب',
    role: 'کنٹرولر امتحانات و ناظمِ تعلیمات (Director of Education)',
    bio: 'جامعہ شیرِ ربانی کے امتحانی نظم و شفافیت، جملہ تدریسی شعبہ جات کے ناظمِ اعلیٰ اور طلبہ کے تعلیمی معیار کے سربراہ۔',
    image: '/gallery/3. hafiz ahmad ali.jpeg',
    link: '/faculty-profile?id=4',
  },
  {
    id: '3',
    name: 'پروفیسر ابوبکر صدیق ربانی صاحب',
    role: 'رجسٹرار، خزانچی، چیئرپرسن و نگرانِ جملہ شعبہ جات',
    bio: 'جامعہ کے رجسٹرار، خزانچی، چیئرپرسن، تمام شعبہ جات کے نگران، کلاؤڈ سسٹمز کے معمار اور آئی ٹی پروگرام کے نگران۔',
    image: '/gallery/4. abubakar-siddique.jpeg',
    link: '/faculty-profile?id=3',
  },
];

const FACULTY_CARD_THEMES = [
  {
    topBar: 'bg-gradient-to-r from-amber-500 to-orange-500',
    card: 'bg-gradient-to-br from-amber-50/90 via-white to-orange-50/70 border-2 border-amber-200 hover:border-amber-400',
    portraitBg: 'bg-gradient-to-br from-slate-950 via-amber-950 to-orange-950',
    badge: 'bg-gradient-to-r from-amber-500 to-orange-600 text-white border-transparent',
    link: 'text-amber-800 hover:text-orange-900',
  },
  {
    topBar: 'bg-gradient-to-r from-indigo-500 to-blue-500',
    card: 'bg-gradient-to-br from-indigo-50/90 via-white to-blue-50/70 border-2 border-indigo-200 hover:border-indigo-400',
    portraitBg: 'bg-gradient-to-br from-slate-950 via-indigo-950 to-blue-950',
    badge: 'bg-gradient-to-r from-indigo-600 to-blue-600 text-white border-transparent',
    link: 'text-indigo-700 hover:text-indigo-900',
  },
  {
    topBar: 'bg-gradient-to-r from-emerald-500 to-teal-500',
    card: 'bg-gradient-to-br from-emerald-50/90 via-white to-teal-50/70 border-2 border-emerald-200 hover:border-emerald-400',
    portraitBg: 'bg-gradient-to-br from-slate-950 via-emerald-950 to-teal-950',
    badge: 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white border-transparent',
    link: 'text-emerald-700 hover:text-emerald-900',
  },
  {
    topBar: 'bg-gradient-to-r from-rose-500 to-pink-500',
    card: 'bg-gradient-to-br from-rose-50/90 via-white to-pink-50/70 border-2 border-rose-200 hover:border-rose-400',
    portraitBg: 'bg-gradient-to-br from-slate-950 via-rose-950 to-purple-950',
    badge: 'bg-gradient-to-r from-rose-600 to-pink-600 text-white border-transparent',
    link: 'text-rose-700 hover:text-rose-900',
  },
];

export default function FacultySpotlight() {
  return (
    <section className="py-16 md:py-20 bg-gradient-to-br from-purple-100/80 via-fuchsia-50/60 to-indigo-100/75 border-b border-purple-200" dir="rtl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-12 md:mb-16">
          <span className="text-xs md:text-sm font-bold tracking-wide inline-block mb-3 px-4 py-1.5 rounded-full text-white bg-gradient-to-r from-purple-600 to-fuchsia-600 shadow-sm font-urdu">
            معزز اساتذہ و شیوخ
          </span>
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-black text-slate-900 mb-4 leading-[1.9] md:leading-[2.1] font-urdu">
            جامعہ کے ممتاز و جید اساتذہ کرام
          </h2>
          <p className="text-slate-700 text-sm md:text-base leading-[2.2] md:leading-[2.3] font-urdu">
            علم، تقوٰی اور اخلاص سے مزین وہ جلیل القدر اساتذہ جو نئی نسل کو علمِ دین اور سنتِ نبوی سے منور کر رہے ہیں
          </p>
        </div>

        {/* Faculty Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {faculty.map((member, idx) => {
            const theme = FACULTY_CARD_THEMES[idx % FACULTY_CARD_THEMES.length];
            return (
              <div
                key={member.id}
                className={`flex flex-col shadow-md hover:shadow-xl rounded-2xl overflow-hidden transition-shadow duration-300 group ${theme.card}`}
              >
                <div className={`h-1.5 w-full ${theme.topBar}`} />
                <div className={`w-full aspect-[4/5] overflow-hidden relative shrink-0 flex items-center justify-center ${theme.portraitBg}`}>
                  <Image
                    src={member.image}
                    fill
                    loading="lazy"
                    quality={65}
                    className="object-contain p-2 z-10 drop-shadow-md group-hover:scale-102 transition-transform duration-500"
                    alt={member.name}
                    sizes="(max-width: 640px) 92vw, (max-width: 1024px) 46vw, 290px"
                  />
                </div>

                <div className="p-6 md:p-7 flex flex-col justify-between flex-1 text-right">
                  <div>
                    <span className={`text-xs font-bold px-3 py-1.5 rounded-lg border inline-block mb-3 shadow-xs font-urdu ${theme.badge}`}>
                      {member.role}
                    </span>
                    <h3 className="text-xl font-black text-slate-900 mb-2 leading-[2.2] font-urdu">
                      {member.name}
                    </h3>
                    <p className="text-slate-700 text-xs sm:text-sm leading-[2.2] mb-6 font-urdu">
                      &ldquo;{member.bio}&rdquo;
                    </p>
                  </div>

                  <div className="pt-4 border-t border-slate-200/70 flex items-center justify-between">
                    <Link
                      href={member.link}
                      prefetch={false}
                      className={`inline-flex items-center text-xs md:text-sm font-bold transition-colors font-urdu gap-1 group/btn ${theme.link}`}
                    >
                      <span>تفصیلی پروفائل دیکھیں</span>
                      <ChevronLeft className="w-4 h-4 group-hover/btn:-translate-x-1 transition-transform" />
                    </Link>
                    <Link
                      href="/faculty"
                      prefetch={false}
                      className="text-xs text-slate-600 hover:text-purple-700 font-semibold transition-colors font-urdu"
                    >
                      ڈائریکٹری
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Directory CTA */}
        <div className="text-center mt-12">
          <Link
            href="/faculty"
            prefetch={false}
            className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl bg-gradient-to-r from-purple-600 via-indigo-600 to-teal-600 hover:from-purple-700 hover:to-teal-700 text-white font-bold text-sm shadow-lg transition-all font-urdu"
          >
            <span>تمام اساتذہ و انتظامیہ کی مکمل ڈائریکٹری دیکھیں</span>
            <ChevronLeft size={16} />
          </Link>
        </div>
      </div>
    </section>
  );
}
