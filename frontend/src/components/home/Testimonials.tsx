import { Star, Quote } from 'lucide-react';

export default function Testimonials() {
  return (
    <section className="py-14 bg-gradient-to-br from-rose-100/85 via-pink-50/70 to-fuchsia-100/75 border-b border-rose-200" dir="rtl">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="sr-only">طلبہ و فارغ التحصیل علماء کے تاثرات</h2>
        <div className="bg-gradient-to-br from-rose-50/95 via-white to-purple-50/85 rounded-2xl border-2 border-rose-300 shadow-xl p-6 sm:p-10 text-center relative overflow-hidden">
          <div className="absolute top-0 inset-x-0 h-2 bg-gradient-to-r from-rose-500 via-fuchsia-500 to-purple-600" />
          {/* Top Badge */}
          <div className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-gradient-to-r from-rose-600 to-fuchsia-600 text-white text-xs font-bold mb-5 shadow-sm font-urdu">
            <Quote size={13} className="text-amber-300" />
            <span>طلبہ و فارغ التحصیل علماء کے تاثرات</span>
          </div>

          {/* 5-Star Rating */}
          <div className="flex justify-center gap-1 text-amber-400 mb-5">
            {[1, 2, 3, 4, 5].map((i) => (
              <Star key={i} size={18} fill="currentColor" />
            ))}
          </div>

          {/* Urdu Testimonial Quote in Noori Nastaleeq */}
          <p className="text-lg sm:text-xl md:text-2xl font-bold text-slate-900 leading-[2.4] mb-8 font-urdu max-w-3xl mx-auto">
            &rdquo;جامعہ شیرِ ربانی میں دینی علوم کے ساتھ ساتھ اخلاقی و باطنی تربیت کا جو پاکیزہ ماحول ملا، اس نے میری فکری و علمی زندگی سنوار دی۔ یہاں کے متبحر اساتذہ کرام کا خلوص، رہنمائی اور علمی شفقت بے مثال ہے۔&ldquo;
          </p>

          {/* Student Info */}
          <div className="flex flex-col items-center justify-center pt-5 border-t border-rose-200/70">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-rose-600 to-purple-600 text-white flex items-center justify-center text-base font-bold shadow-md mb-2 font-urdu">
              ع
            </div>
            <h3 className="text-base font-bold text-slate-900 font-urdu leading-normal mb-1">
              حافظ محمد عبد اللہ
            </h3>
            <p className="text-rose-700 text-xs font-bold font-urdu mt-0.5">
              فارغ التحصیل درسِ نظامی (عالم کورس)
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
