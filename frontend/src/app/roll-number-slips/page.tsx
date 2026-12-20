'use client';

import React, { useMemo, useState } from 'react';
import { Search, FileText, Clock, Download, Users, GraduationCap } from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { wafaqGazette2027, wafaqClasses2027 } from '@/data/wafaqGazette2027';
import { jamiaOfficialStamp } from '@/data/jamiaOfficialStamp';

type SearchMode = 'name' | 'roll';

const normalizeRoll = (value: string) => value.replace(/[^0-9]/g, '');
const normalizeText = (value: string) =>
  value.replace(/[ً-ٰٟ]/g, '').replace(/\s+/g, ' ').trim();

const nastaliq = { fontFamily: "'Noto Nastaliq Urdu', 'Traditional Arabic', serif" } as React.CSSProperties;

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
    <div className="min-h-screen bg-[#f7efdb] text-slate-900 flex flex-col">
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Noto+Nastaliq+Urdu:wght@400;600;700&display=swap');`}</style>
      <Header />

      <main className="flex-1 w-full max-w-4xl mx-auto px-3 sm:px-6 pt-24 sm:pt-28 pb-16">
        {/* Certificate frame */}
        <div className="relative bg-[#fdf8ec] border-2 border-[#c9a227] rounded-sm shadow-[0_20px_60px_rgba(120,90,20,0.25)] px-4 py-8 sm:px-10 sm:py-12">
          <div className="pointer-events-none absolute inset-2 border border-[#c9a227]/60 rounded-sm" />
          <div className="pointer-events-none absolute inset-3.5 border border-[#14532d]/20 rounded-sm" />

          <div className="relative text-center px-2">
            <p className="text-[#14532d] text-sm sm:text-base font-bold tracking-wide" style={nastaliq} dir="rtl">
              بسم اللہ الرحمن الرحیم
            </p>
            <div className="mx-auto mt-3 mb-5 flex items-center justify-center gap-3" aria-hidden="true">
              <span className="h-px w-16 sm:w-24 bg-gradient-to-l from-[#c9a227] to-transparent" />
              <span className="text-[#c9a227] text-lg leading-none">✦</span>
              <span className="h-px w-16 sm:w-24 bg-gradient-to-r from-[#c9a227] to-transparent" />
            </div>

            <h1
              className="text-[#14532d] text-4xl sm:text-6xl font-bold leading-[1.9] sm:leading-[1.9]"
              style={nastaliq}
              dir="rtl"
            >
              جامعہ شیرِ ربانی
            </h1>
            <p className="mt-1 text-[#8a6d1f] text-base sm:text-xl font-bold" style={nastaliq} dir="rtl">
              مانانوالہ، ضلع شیخوپورہ
            </p>
            <p className="mt-4 text-slate-700 text-base sm:text-lg font-semibold" style={nastaliq} dir="rtl">
              وفاق المدارس الاسلامیہ الرضویہ، سالانہ امتحان 2027
            </p>
            <p className="mt-1 text-slate-500 text-xs sm:text-sm font-bold tracking-wide">
              Wafaq ul Madaris Al Islamiya Al Rizviya
            </p>

            <h2
              className="mt-5 inline-block border-y-2 border-[#c9a227] px-6 sm:px-10 py-2 text-[#14532d] text-3xl sm:text-4xl font-bold leading-[1.9]"
              style={nastaliq}
              dir="rtl"
            >
              رول نمبر سلپس
            </h2>

            <p className="mt-6 mx-auto max-w-xl text-slate-700 text-base sm:text-lg leading-[2.2]" style={nastaliq} dir="rtl">
              جامعہ شیرِ ربانی کے طلبہ و طالبات اپنا نام یا رول نمبر لکھ کر اپنی رول نمبر سلپ ڈاؤن لوڈ کریں۔ عالیہ، عامہ اور
              عالمیہ اول و دوم کی سلپس جاری ہو گئی ہیں۔ طالبات کی تمام 80 سلپس بھی جاری ہیں۔ طلبہ کی باقی کلاسوں کی سلپس ابھی وفاق پورٹل پر روکی ہوئی ہیں،
              جاری ہوتے ہی یہیں شامل کر دی جائیں گی، ان شاء اللہ۔
            </p>

            <div className="mt-6 flex flex-wrap justify-center gap-2.5 text-sm font-bold">
              <span className="inline-flex items-center gap-2 bg-white/70 border border-[#c9a227]/70 text-[#14532d] rounded-full px-4 py-2">
                <Users className="w-4 h-4 text-[#b8912a]" /> {wafaqGazette2027.length} طلبہ و طالبات
              </span>
              <span className="inline-flex items-center gap-2 bg-white/70 border border-[#c9a227]/70 text-[#14532d] rounded-full px-4 py-2">
                <GraduationCap className="w-4 h-4 text-[#b8912a]" /> {wafaqClasses2027.length} کلاسیں
              </span>
              <span className="inline-flex items-center gap-2 bg-[#14532d] text-amber-100 rounded-full px-4 py-2">
                <Download className="w-4 h-4" /> 148 سلپس ڈاؤن لوڈ کے لیے تیار
              </span>
            </div>
          </div>

          {/* Search */}
          <div className="relative mt-10 mx-auto max-w-xl">
            <div className="grid grid-cols-2 gap-2 p-1.5 bg-white/80 border border-[#c9a227]/70 rounded-full" dir="rtl">
              <button
                type="button"
                onClick={() => { setMode('name'); setQuery(''); setSearched(false); }}
                className={`rounded-full px-3 py-2.5 text-base sm:text-lg font-bold transition leading-[1.9] ${
                  mode === 'name' ? 'bg-[#14532d] text-white shadow' : 'text-[#14532d] hover:bg-[#f3e9cf]'
                }`}
                style={nastaliq}
              >
                نام سے تلاش کریں
              </button>
              <button
                type="button"
                onClick={() => { setMode('roll'); setQuery(''); setSearched(false); }}
                className={`rounded-full px-3 py-2.5 text-base sm:text-lg font-bold transition leading-[1.9] ${
                  mode === 'roll' ? 'bg-[#14532d] text-white shadow' : 'text-[#14532d] hover:bg-[#f3e9cf]'
                }`}
                style={nastaliq}
              >
                رول نمبر سے تلاش کریں
              </button>
            </div>

            <div
              className="mt-5 rounded-xl border-2 border-[#c9a227] bg-[#fdf6e0] px-4 py-3 text-center shadow-sm"
              dir="rtl"
            >
              <p className="text-[#14532d] text-base sm:text-lg font-bold leading-[2.1]" style={nastaliq}>
                نام سے تلاش کرنے کے لیے نام اردو میں لکھیں، مثلاً ابو بکر صدیق
              </p>
              <p className="text-slate-700 text-base sm:text-lg font-semibold leading-[2.1]" style={nastaliq}>
                رول نمبر سے تلاش کرنے کے لیے رول نمبر لکھیں، مثلاً 1-8010237
              </p>
            </div>

            <form onSubmit={(e) => { e.preventDefault(); setSearched(true); }} className="mt-5 space-y-4">
              <div className="relative">
                <Search className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#b8912a]" />
                <input
                  value={query}
                  onChange={(e) => { setQuery(e.target.value); setSearched(true); }}
                  dir={mode === 'name' ? 'rtl' : 'ltr'}
                  inputMode={mode === 'roll' ? 'numeric' : 'text'}
                  placeholder={mode === 'name' ? 'نام اردو میں لکھیں، مثلاً ابو بکر صدیق' : 'Enter roll number, e.g. 1-8010237'}
                  className="w-full rounded-xl border-2 border-[#c9a227] bg-white px-12 py-4 text-lg font-bold text-slate-900 placeholder:text-slate-400 shadow-inner focus:outline-none focus:border-[#14532d]"
                  style={mode === 'name' ? nastaliq : undefined}
                />
              </div>

              <div dir="rtl">
                <label className="block text-base font-bold text-[#14532d] mb-2 leading-[2]" style={nastaliq}>
                  کلاس منتخب کریں (اختیاری)
                </label>
                <select
                  value={selectedClass}
                  onChange={(e) => setSelectedClass(e.target.value)}
                  className="w-full rounded-xl border-2 border-[#c9a227]/80 bg-white px-4 py-3.5 text-base font-bold text-slate-900 focus:outline-none focus:border-[#14532d]"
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
                className="w-full rounded-xl bg-[#14532d] hover:bg-[#166534] text-white text-xl font-bold py-3.5 shadow-lg transition leading-[1.9]"
                style={nastaliq}
              >
                تلاش کریں
              </button>
            </form>
          </div>

          {/* Results as official slip documents */}
          {showResults && (
            <div className="relative mt-12 mx-auto max-w-2xl">
              <p className="text-center font-bold text-[#14532d] text-xl mb-6 leading-[2]" style={nastaliq} dir="rtl">
                {results.length > 0 ? `${results.length} ریکارڈ ملے` : 'کوئی ریکارڈ نہیں ملا، نام یا رول نمبر دوبارہ چیک کریں'}
              </p>

              <div className="space-y-6">
                {results.map((candidate) => (
                  <article
                    key={candidate.rollNumber}
                    className="relative bg-white border-2 border-[#c9a227] rounded-sm shadow-[0_12px_35px_rgba(120,90,20,0.18)] px-5 py-6 sm:px-8 overflow-hidden"
                  >
                    <div className="pointer-events-none absolute inset-1.5 border border-[#c9a227]/50 rounded-sm" />
                    <div className="relative">
                      <p className="text-center text-[#14532d] text-xl sm:text-2xl font-bold leading-[2]" style={nastaliq} dir="rtl">
                        جامعہ شیرِ ربانی، مانانوالہ
                      </p>
                      <p className="text-center text-[#8a6d1f] text-sm sm:text-base font-bold leading-[2]" style={nastaliq} dir="rtl">
                        وفاق المدارس الاسلامیہ الرضویہ، سالانہ امتحان 2027
                      </p>
                      <div className="mx-auto my-4 flex items-center justify-center gap-3" aria-hidden="true">
                        <span className="h-px w-20 bg-gradient-to-l from-[#c9a227] to-transparent" />
                        <span className="text-[#c9a227] leading-none">✦</span>
                        <span className="h-px w-20 bg-gradient-to-r from-[#c9a227] to-transparent" />
                      </div>

                      {candidate.slipUrl && (<div className="mb-6 overflow-hidden rounded-xl border-2 border-[#c9a227]/60 bg-white"><iframe src={candidate.slipUrl + '#toolbar=0&navpanes=0'} title={'رول نمبر سلپ ' + candidate.rollNumber} className="h-[60vh] min-h-[360px] w-full sm:h-[75vh]" loading="lazy" /><p className="px-3 py-2 text-center text-sm text-slate-600" dir="rtl">اگر سلپ اوپر نظر نہ آئے تو نیچے ڈاؤن لوڈ بٹن استعمال کریں۔</p></div>)}<div className="flex flex-wrap items-start justify-between gap-4">
                        <div dir="rtl" className="text-right">
                          <h3 className="text-2xl sm:text-3xl font-bold text-slate-900 leading-[2]" style={nastaliq}>
                            {candidate.candidateName}
                          </h3>
                          <p className="text-slate-600 font-bold leading-[2]" style={nastaliq}>
                            والد: {candidate.fatherName}
                          </p>
                          <p className="text-[#14532d] font-bold text-lg leading-[2]" style={nastaliq}>
                            {candidate.program}
                          </p>
                        </div>
                        <div className="text-left">
                          <p className="text-xs font-black uppercase tracking-wide text-slate-400">Roll Number</p>
                          <p className="text-2xl font-black text-[#14532d]" dir="ltr">{candidate.rollNumber}</p>
                          <p className="text-sm font-bold text-slate-500 mt-1 leading-[2]" style={nastaliq} dir="rtl">
                            سیشن: {candidate.academicSession}
                          </p>
                          <p className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-500">
                            <FileText className="w-4 h-4 text-[#b8912a]" /> الحاق نمبر: {candidate.affiliationNumber}
                          </p>
                        </div>
                      </div>

                      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                        {candidate.slipUrl ? (
                          <a
                            href={candidate.slipUrl}
                            download
                            className="inline-flex items-center gap-2 rounded-full bg-[#14532d] text-white font-bold px-6 py-2.5 shadow hover:bg-[#166534] transition leading-[2]"
                            style={nastaliq}
                          >
                            <Download className="w-4 h-4" /> رول نمبر سلپ ڈاؤن لوڈ کریں
                          </a>
                        ) : (
                          <span
                            className="inline-flex items-center gap-2 rounded-full bg-amber-50 border border-[#c9a227] text-[#8a6d1f] font-bold px-5 py-2 leading-[2]"
                            style={nastaliq}
                          >
                            <Clock className="w-4 h-4" />
                            اس کلاس کی سلپ ابھی وفاق پورٹل پر روکی ہوئی ہے
                          </span>
                        )}

                        {/* Official Jamia stamp */}
                        <div className="shrink-0 rotate-[-6deg]" aria-hidden="true">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={jamiaOfficialStamp}
                            alt=""
                            className="h-24 w-24 sm:h-28 sm:w-28 rounded-full object-cover mix-blend-multiply opacity-90"
                          />
                        </div>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
