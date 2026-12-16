import { Users, Landmark, Award, ShieldCheck, CheckCircle2 } from 'lucide-react';
import Image from 'next/image';
import React from 'react';

interface FeatureItem {
  title: string;
  desc: string;
  icon: React.ReactNode;
}

const features: FeatureItem[] = [
  {
    title: 'مستند و جید اساتذہ کرام',
    desc: 'اپنے اپنے فن کے ماہر، متبحر اور باعمل اساتذہ طلبہ کی علمی، فکری اور روحانی آبیاری کے لیے ہمہ وقت کوشاں ہیں۔',
    icon: <Users className="text-white" size={22} />,
  },
  {
    title: 'پرسکون اسلامی و تعلیمی ماحول',
    desc: 'دینی روایات کا امین، اخلاقی تربیت سے آراستہ اور طلبہ کے لیے انتہائی پرامن اور محفوظ ماحول۔',
    icon: <Landmark className="text-white" size={22} />,
  },
  {
    title: 'وفاق المدارس الاسلامیہ الرضویہ سے باقاعدہ الحاق',
    desc: 'وفاق المدارس الاسلامیہ الرضویہ پاکستان سے الحاق شدہ اور ہائر ایجوکیشن کمیشن (HEC) سے باقاعدہ معتبر اسناد۔',
    icon: <Award className="text-white" size={22} />,
  },
  {
    title: 'رہائش و طعام کی سہولت',
    desc: 'طلبہ کے لیے بہترین ہاسٹل، صحت بخش تین وقت کا کھانا اور بنیادی ضروریات کی فراہمی، فیس آسان اقساط میں۔',
    icon: <ShieldCheck className="text-white" size={22} />,
  },
];

const FEATURE_CARD_THEMES = [
  {
    card: 'bg-gradient-to-br from-emerald-50/95 via-white to-teal-50/80 border-2 border-emerald-200',
    iconBox: 'bg-gradient-to-br from-emerald-600 to-teal-600 shadow-md',
  },
  {
    card: 'bg-gradient-to-br from-indigo-50/95 via-white to-blue-50/80 border-2 border-indigo-200',
    iconBox: 'bg-gradient-to-br from-indigo-600 to-blue-600 shadow-md',
  },
  {
    card: 'bg-gradient-to-br from-purple-50/95 via-white to-fuchsia-50/80 border-2 border-purple-200',
    iconBox: 'bg-gradient-to-br from-purple-600 to-fuchsia-600 shadow-md',
  },
  {
    card: 'bg-gradient-to-br from-rose-50/95 via-white to-pink-50/80 border-2 border-rose-200',
    iconBox: 'bg-gradient-to-br from-rose-600 to-pink-600 shadow-md',
  },
];

export default function WhyChooseUs() {
  return (
    <section className="py-16 md:py-24 bg-gradient-to-br from-amber-100/85 via-orange-50 to-rose-100/65 border-y border-amber-200" dir="rtl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Left/Image Side */}
          <div className="lg:col-span-5 relative w-full aspect-[4/3] rounded-2xl overflow-hidden bg-slate-200 shadow-xl border-2 border-amber-300">
            <Image
              src="/images/WhatsApp 1.jpeg"
              alt="جامعہ شیرِ ربانی کیمپس و تدریس"
              fill
              loading="lazy"
              quality={65}
              className="object-cover"
              sizes="(max-width: 1024px) 92vw, 40vw"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-transparent" />
            <div className="absolute bottom-4 right-4 left-4 text-right">
              <span className="text-xs font-bold text-amber-300 font-urdu block mb-1">
                مرکزی تعلیمی کیمپس
              </span>
              <p className="text-sm font-bold text-white font-urdu leading-tight">
                جامعہ شیرِ ربانی مانانوالہ، شیخوپورہ
              </p>
            </div>
          </div>

          {/* Right/Content Side */}
          <div className="lg:col-span-7 text-right">
            <span className="text-white text-xs md:text-sm font-bold tracking-wide inline-block mb-3 px-4 py-1.5 rounded-full bg-gradient-to-r from-amber-500 to-orange-600 shadow-sm font-urdu">
              جامعہ کی امتیازی خصوصیات
            </span>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-slate-900 mb-4 leading-[1.9] md:leading-[2.1] font-urdu">
              جامعہ شیرِ ربانی کا انتخاب کیوں کریں؟
            </h2>
            <p className="text-slate-700 text-sm md:text-base leading-[2.2] md:leading-[2.3] mb-8 font-urdu max-w-2xl">
              جامعہ شیرِ ربانی نصف صدی سے دینی اور روحانی علوم کی ترویج، قرآن فہمی اور کردار سازی کا معتبر و بااعتماد ادارہ ہے۔
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 md:gap-6 mb-8">
              {features.map((feature, i) => {
                const theme = FEATURE_CARD_THEMES[i % FEATURE_CARD_THEMES.length];
                return (
                  <div key={i} className={`flex items-start gap-4 p-4 sm:p-5 rounded-2xl shadow-sm ${theme.card}`}>
                    <div className={`w-10 h-10 flex items-center justify-center rounded-xl shrink-0 mt-0.5 ${theme.iconBox}`}>
                      {feature.icon}
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-slate-900 mb-2 leading-[2.1] font-urdu">
                        {feature.title}
                      </h3>
                      <p className="text-slate-700 text-xs md:text-sm leading-[2.2] font-urdu">
                        {feature.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex flex-wrap gap-6 pt-5 border-t border-amber-200/80">
              <div className="flex items-center gap-2 text-xs md:text-sm text-slate-900 font-semibold font-urdu">
                <CheckCircle2 className="text-emerald-600 shrink-0" size={18} />
                <span>وفاق المدارس الاسلامیہ الرضویہ پاکستان سے باقاعدہ الحاق شدہ</span>
              </div>
              <div className="flex items-center gap-2 text-xs md:text-sm text-slate-900 font-semibold font-urdu">
                <CheckCircle2 className="text-indigo-600 shrink-0" size={18} />
                <span>درسِ نظامی اور حفظِ قرآن کے شاندار سالانہ امتحانی نتائج</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
