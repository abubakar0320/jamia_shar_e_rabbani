import Link from 'next/link';
import { ArrowLeft, PhoneCall } from 'lucide-react';

export default function CTA() {
  return (
    <section className="py-10 md:py-12 bg-gradient-to-r from-indigo-950 via-teal-900 to-cyan-950 text-white relative overflow-hidden border-t-2 border-amber-400/50" dir="rtl">
      {/* Decorative ambient glow */}
      <div
        className="absolute top-0 right-1/4 w-80 h-80 rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(34,211,238,0.16) 0%, transparent 70%)' }}
      />
      <div
        className="absolute bottom-0 left-1/4 w-80 h-80 rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(251,191,36,0.18) 0%, transparent 70%)' }}
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-6 md:gap-8">
          {/* Text Information */}
          <div className="text-right max-w-2xl">
            <div className="inline-flex items-center gap-2 bg-gradient-to-r from-amber-400 to-orange-400 text-slate-950 text-xs font-black px-3.5 py-1.5 mb-4 rounded-full shadow-md font-urdu">
              <span className="w-2 h-2 rounded-full bg-slate-950 animate-pulse" />
              <span>داخلہ تعلیمی سال 2026-2027 باقاعدہ جاری ہے</span>
            </div>

            <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-white mb-3 leading-[1.9] md:leading-[2.1] font-urdu">
              دینی و عصری علوم کا سفر آج ہی شروع کریں
            </h2>

            <p className="text-cyan-100/95 text-sm md:text-base leading-[2.2] md:leading-[2.3] font-urdu">
              حفظِ قرآن، درسِ نظامی (عالم و فاضل) اور تخصصات میں داخلے کے لیے ابھی درخواست دیں، فیس مناسب اور آسان اقساط میں ہے۔
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap sm:flex-nowrap gap-3.5 w-full lg:w-auto shrink-0 justify-end">
            <Link
              href="/admissions"
              prefetch={false}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-amber-400 via-yellow-400 to-orange-400 hover:from-amber-300 hover:to-orange-300 text-slate-950 font-bold text-sm md:text-base rounded-xl shadow-lg transition-all font-urdu"
            >
              <span>آن لائن داخلہ فارم پر کریں</span>
              <ArrowLeft className="w-4 h-4" />
            </Link>

            <Link
              href="/contact"
              prefetch={false}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-fuchsia-500 to-purple-600 hover:from-fuchsia-400 hover:to-purple-500 text-white border border-fuchsia-300/40 font-bold text-sm md:text-base rounded-xl shadow-lg transition-all font-urdu"
            >
              <PhoneCall className="w-4 h-4" />
              <span>ہم سے رابطہ کریں</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
