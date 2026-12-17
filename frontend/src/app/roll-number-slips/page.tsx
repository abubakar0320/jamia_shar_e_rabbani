'use client';

import React, { useMemo, useState } from 'react';
import { Search, FileText, Clock, Download, Users, GraduationCap } from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { wafaqGazette2027, wafaqClasses2027 } from '@/data/wafaqGazette2027';

type SearchMode = 'name' | 'roll';

const normalizeRoll = (value: string) => value.replace(/[^0-9]/g, '');
const normalizeText = (value: string) =>
  value.replace(/[ً-ٰٟ]/g, '').replace(/\s+/g, ' ').trim();

export default function RollNumberSlipsPage() {
  const [mode, setMode] = useState<SearchMode>('name');
  const [query, setQuery] = useState('');
  const [selectedClass, setSelectedClass] = useState('all');
  const [searched, setSearched] = useState(false);

  const results = useMemo(() => {
    const q = query.trim();
    return wafaqGazette2027.filter((candidate) => {
      if (selectedClass !== 'all' && candidate.program !== selectedClass) return false;
      if (!q) return selectedClass !== 'all';
      if (mode === 'roll') {
        return normalizeRoll(candidate.rollNumber).includes(normalizeRoll(q));
      }
      return (
        normalizeText(candidate.candidateName).includes(normalizeText(q)) ||
        normalizeText(candidate.fatherName).includes(normalizeText(q))
      );
    });
  }, [mode, query, selectedClass]);

  const showResults = searched || selectedClass !== 'all';

  return (
    <div className="min-h-screen bg-white font-sans text-slate-900 flex flex-col">
      <Header />

      <section className="relative pt-24 pb-20 bg-gradient-to-br from-emerald-950 via-teal-900 to-indigo-950 text-white border-b-4 border-amber-400">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <div className="max-w-3xl mx-auto">
            <div className="inline-block bg-amber-500/20 border border-amber-400/40 text-amber-300 text-xs font-bold px-4 py-1.5 mb-6 uppercase tracking-wide rounded-full">
              جامعہ شیرِ ربانی، مانانوالہ • وفاق المدارس سالانہ امتحان 2027
            </div>
            <p className="text-2xl md:text-3xl font-black text-amber-300 mb-3 leading-tight" dir="rtl">
              جامعہ شیرِ ربانی، مانانوالہ
            </p>
            <h1 className="text-4xl md:text-5xl font-black text-white mb-6 leading-tight">
              رول نمبر <span className="text-amber-300">سلپس</span>
            </h1>
            <p className="text-lg text-teal-100/90 max-w-2xl mx-auto mb-4" dir="rtl">
              جامعہ شیرِ ربانی کے طلبہ اپنا نام یا رول نمبر لکھ کر اپنا ریکارڈ تلاش کریں۔ رول نمبر سلپس ابھی جاری نہیں ہوئیں،
              چند دنوں میں یہیں سے ڈاؤن لوڈ ہو سکیں گی، ان شاء اللہ۔
            </p>
            <p className="text-sm text-teal-100/70 max-w-2xl mx-auto">
              Jamia Sher-e-Rabbani students: search your record by name or roll number. Roll number slips are coming soon
              and will be downloadable from this page.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3 text-sm font-bold">
              <span className="inline-flex items-center gap-2 bg-white/10 border border-white/20 rounded-full px-4 py-2">
                <Users className="w-4 h-4 text-amber-300" /> {wafaqGazette2027.length} طلبہ
              </span>
              <span className="inline-flex items-center gap-2 bg-white/10 border border-white/20 rounded-full px-4 py-2">
                <GraduationCap className="w-4 h-4 text-amber-300" /> {wafaqClasses2027.length} کلاسیں
              </span>
              <span className="inline-flex items-center gap-2 bg-amber-500/20 border border-amber-400/40 text-amber-200 rounded-full px-4 py-2">
                <Clock className="w-4 h-4" /> سلپ: Coming Soon
              </span>
            </div>
          </div>
        </div>
      </section>

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full py-16">
        <div className="max-w-2xl mx-auto bg-gradient-to-br from-emerald-50 to-teal-50 border border-emerald-100 rounded-3xl shadow-xl p-6 sm:p-8">
          <h2 className="text-center text-xl sm:text-2xl font-black text-emerald-900 mb-5 leading-tight" dir="rtl">
            جامعہ شیرِ ربانی <span className="text-amber-600">رول نمبر سلپ</span> تلاش کریں
          </h2>
          <div className="grid grid-cols-2 gap-3 mb-6" dir="rtl">
            <button
              type="button"
              onClick={() => { setMode('name'); setQuery(''); setSearched(false); }}
              className={`rounded-2xl px-4 py-3 font-black text-base transition ${
                mode === 'name'
                  ? 'bg-emerald-800 text-white shadow-lg'
                  : 'bg-white text-emerald-900 border border-emerald-200 hover:bg-emerald-100'
              }`}
            >
              نام سے تلاش کریں
            </button>
            <button
              type="button"
              onClick={() => { setMode('roll'); setQuery(''); setSearched(false); }}
              className={`rounded-2xl px-4 py-3 font-black text-base transition ${
                mode === 'roll'
                  ? 'bg-emerald-800 text-white shadow-lg'
                  : 'bg-white text-emerald-900 border border-emerald-200 hover:bg-emerald-100'
              }`}
            >
              رول نمبر سے تلاش کریں
            </button>
          </div>

          <form
            onSubmit={(e) => { e.preventDefault(); setSearched(true); }}
            className="space-y-4"
          >
            <div className="relative">
              <Search className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-emerald-700" />
              <input
                value={query}
                onChange={(e) => { setQuery(e.target.value); setSearched(true); }}
                dir={mode === 'name' ? 'rtl' : 'ltr'}
                inputMode={mode === 'roll' ? 'numeric' : 'text'}
                placeholder={
                  mode === 'name'
                    ? 'طالب علم کا نام لکھیں، مثلاً محمد عثمان'
                    : 'Enter roll number, e.g. 1-8010237'
                }
                className="w-full rounded-2xl border-2 border-emerald-200 bg-white px-12 py-4 text-lg font-bold text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-emerald-600"
              />
            </div>

            <div dir="rtl">
              <label className="block text-sm font-black text-emerald-900 mb-2">
                کلاس منتخب کریں (اختیاری)
              </label>
              <select
                value={selectedClass}
                onChange={(e) => setSelectedClass(e.target.value)}
                className="w-full rounded-2xl border-2 border-emerald-200 bg-white px-4 py-3.5 text-base font-bold text-slate-900 focus:outline-none focus:border-emerald-600"
              >
                <option value="all">تمام کلاسیں</option>
                {wafaqClasses2027.map((cls) => (
                  <option key={cls} value={cls}>
                    {cls} ({wafaqGazette2027.filter((c) => c.program === cls).length})
                  </option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              className="w-full rounded-2xl bg-gradient-to-r from-emerald-800 to-teal-700 text-white font-black text-lg py-4 shadow-lg hover:from-emerald-700 hover:to-teal-600 transition"
            >
              تلاش کریں
            </button>
          </form>
        </div>

        {showResults && (
          <div className="max-w-4xl mx-auto mt-12">
            <p className="text-center font-black text-emerald-900 text-lg mb-6" dir="rtl">
              {results.length > 0
                ? `${results.length} ریکارڈ ملے`
                : 'کوئی ریکارڈ نہیں ملا، نام یا رول نمبر دوبارہ چیک کریں'}
            </p>

            <div className="space-y-4">
              {results.map((candidate) => (
                <article
                  key={candidate.rollNumber}
                  className="bg-white border border-emerald-100 rounded-3xl shadow-md hover:shadow-xl transition p-6"
                >
                  <p className="text-center text-sm font-black text-emerald-800 bg-emerald-50 border border-emerald-100 rounded-full px-4 py-1.5 mb-5" dir="rtl">
                    جامعہ شیرِ ربانی، مانانوالہ • وفاق المدارس سالانہ امتحان 2027
                  </p>
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div dir="rtl" className="text-right">
                      <h2 className="text-2xl font-black text-slate-900">{candidate.candidateName}</h2>
                      <p className="text-slate-600 font-bold mt-1">والد: {candidate.fatherName}</p>
                      <p className="text-emerald-800 font-black mt-1">{candidate.program}</p>
                    </div>
                    <div className="text-left">
                      <p className="text-xs font-black uppercase tracking-wide text-slate-400">Roll Number</p>
                      <p className="text-xl font-black text-indigo-900" dir="ltr">{candidate.rollNumber}</p>
                      <p className="text-sm font-bold text-slate-500 mt-1" dir="rtl">
                        سیشن: {candidate.academicSession}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center gap-3">
                    {candidate.slipUrl ? (
                      <a
                        href={candidate.slipUrl}
                        download
                        className="inline-flex items-center gap-2 rounded-full bg-emerald-800 text-white font-black px-5 py-2.5 shadow hover:bg-emerald-700 transition"
                      >
                        <Download className="w-4 h-4" /> رول نمبر سلپ ڈاؤن لوڈ کریں
                      </a>
                    ) : (
                      <span className="inline-flex items-center gap-2 rounded-full bg-amber-100 border border-amber-300 text-amber-900 font-black px-5 py-2.5">
                        <Clock className="w-4 h-4" />
                        رول نمبر سلپ چند دنوں میں آ رہی ہے، Coming Soon
                      </span>
                    )}
                    <span className="inline-flex items-center gap-2 text-sm font-bold text-slate-500">
                      <FileText className="w-4 h-4" /> الحاق نمبر: {candidate.affiliationNumber}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
