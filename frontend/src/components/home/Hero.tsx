import { BookOpen, Award, GraduationCap, MapPin, CheckCircle2 } from 'lucide-react';
import HeroCarousel from './HeroCarousel';

export default function Hero() {
  const trustChecklist = (
    <div className="pt-4 border-t border-[#edebe9] flex flex-wrap gap-2.5 sm:gap-4 text-xs sm:text-sm font-medium text-[#323130]">
      <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 shadow-2xs">
        <MapPin className="w-4 h-4 text-emerald-700 shrink-0" />
        <span className="font-urdu font-semibold text-emerald-950">مانانوالہ، ضلع شیخوپورہ، پنجاب</span>
      </div>
      <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-50 border border-indigo-200 shadow-2xs">
        <CheckCircle2 className="w-4 h-4 text-indigo-700 shrink-0" />
        <span className="font-urdu text-indigo-950">وفاق المدارس الاسلامیہ الرضویہ سے باقاعدہ الحاق</span>
      </div>
      <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-50 border border-amber-200 shadow-2xs">
        <CheckCircle2 className="w-4 h-4 text-amber-700 shrink-0" />
        <span className="font-urdu text-amber-950">مناسب فیس، آسان اقساط</span>
      </div>
    </div>
  );

  return (
    <section
      className="relative w-full bg-[#faf9f8] text-[#242424] border-b border-sky-200 overflow-hidden"
      style={{
        backgroundImage: 'radial-gradient(#d2d0ce 1px, transparent 1px)',
        backgroundSize: '32px 32px',
      }}
    >
      {/* Elegant Jamia Signature Accent Top Bar */}
      <div className="absolute top-0 inset-x-0 h-[3px] bg-gradient-to-r from-emerald-500 via-sky-500 to-amber-500 z-20" />

      {/* Subtle Microsoft Fluent Ambient Glows (radial gradient instead of expensive blur-3xl filter) */}
      <div
        className="absolute -top-32 right-1/4 w-96 h-96 rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(0,120,212,0.06) 0%, transparent 70%)' }}
      />
      <div
        className="absolute -bottom-32 left-1/4 w-96 h-96 rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(16,124,65,0.06) 0%, transparent 70%)' }}
      />

      {/* Interactive Main Carousel Grid */}
      <HeroCarousel trustChecklist={trustChecklist} />

      {/* Institutional Highlights Grid (Server-rendered static band) */}
      <div className="relative z-10 bg-gradient-to-r from-sky-100 via-cyan-100/80 to-indigo-100 border-t-2 border-sky-200 py-6">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-6">
            <div className="flex items-center gap-3.5 p-3.5 rounded-xl bg-gradient-to-br from-blue-100/90 via-white to-sky-50 border border-blue-300 shadow-xs hover:shadow-md transition-all group">
              <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-md flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform">
                <BookOpen className="w-5 h-5" />
              </div>
              <div className="leading-tight">
                <div className="text-xs sm:text-sm font-bold text-slate-900 font-urdu">درسِ نظامی و حفظ</div>
                <div className="text-[11px] text-blue-800 font-semibold mt-0.5 font-urdu">جامع اسلامی نصاب</div>
              </div>
            </div>

            <div className="flex items-center gap-3.5 p-3.5 rounded-xl bg-gradient-to-br from-emerald-100/90 via-white to-teal-50 border border-emerald-300 shadow-xs hover:shadow-md transition-all group">
              <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-md flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform">
                <Award className="w-5 h-5" />
              </div>
              <div className="leading-tight">
                <div className="text-xs sm:text-sm font-bold text-slate-900 font-urdu">وفاق المدارس الاسلامیہ الرضویہ</div>
                <div className="text-[11px] text-emerald-800 font-semibold mt-0.5 font-urdu">الحاق شدہ تعلیمی بورڈ</div>
              </div>
            </div>

            <div className="flex items-center gap-3.5 p-3.5 rounded-xl bg-gradient-to-br from-amber-100/90 via-white to-orange-50 border border-amber-300 shadow-xs hover:shadow-md transition-all group">
              <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 text-white shadow-md flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform">
                <GraduationCap className="w-5 h-5" />
              </div>
              <div className="leading-tight">
                <div className="text-xs sm:text-sm font-bold text-slate-900 font-urdu">رہائش و طعام کی سہولت</div>
                <div className="text-[11px] text-amber-800 font-semibold mt-0.5 font-urdu">بہترین ہاسٹل سہولیات</div>
              </div>
            </div>

            <div className="flex items-center gap-3.5 p-3.5 rounded-xl bg-gradient-to-br from-violet-100/90 via-white to-fuchsia-50 border border-violet-300 shadow-xs hover:shadow-md transition-all group">
              <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 text-white shadow-md flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform">
                <MapPin className="w-5 h-5" />
              </div>
              <div className="leading-tight">
                <div className="text-xs sm:text-sm font-bold text-slate-900 font-urdu">جامعہ شیرِ ربانی، مانانوالہ، ضلع شیخوپورہ</div>
                <div className="text-[11px] text-violet-800 font-semibold mt-0.5 font-urdu">پنجاب، پاکستان (نزد ریلوے اسٹیشن)</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
