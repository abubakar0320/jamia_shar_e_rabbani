'use client';

import React, { useMemo, useState } from 'react';
import { Search, Download, ExternalLink, GraduationCap, FileText } from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { resultCards2026, type ResultCard } from '@/data/resultCards2026';
import { jamiaOfficialStamp } from '@/data/jamiaOfficialStamp';

const nastaliq = { fontFamily: "'Noto Nastaliq Urdu', 'Traditional Arabic', serif" } as React.CSSProperties;
const inputClass = 'w-full rounded-xl border-2 border-[#14532d]/30 bg-white px-4 py-3 text-base outline-none focus:border-[#14532d] focus:ring-4 focus:ring-[#14532d]/10 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400';
const labelClass = 'mb-1.5 block text-sm font-bold text-[#14532d]';
const CLASS_ORDER = ['متوسطہ','عامہ اول','عامہ دوم','خاصہ اول','خاصہ دوم','عالیہ اول','عالیہ دوم','عالمیہ اول','عالمیہ دوم','خصوصی عامہ دوم','خصوصی خاصہ دوم','خصوصی عالمیہ اول','خصوصی عالمیہ دوم','گریجویشن کی بنیاد پر','تخصص فی الحدیث سال اول','تخصص فی الحدیث سال دوم','تخصص فی الفقہ سال اول','تخصص فی الفقہ سال دوم','تخصص فی الاقتصاد الاسلامی (سال اول)','تخصص فی الاقتصاد الاسلامی (سال دوم)'];
const baseClassOf = (program: string) => program.replace(' طالبات','').replace('خصوصی الشہادۃ العالمیۃ سال دوم','خصوصی عالمیہ دوم').replace('خصوصی الشہادۃ العالمیۃ سال اول','خصوصی عالمیہ اول');

export default function ResultCardsPage() {
  const [selectedClass, setSelectedClass] = useState('');
  const [selectedGender, setSelectedGender] = useState('');
  const [selectedStudent, setSelectedStudent] = useState('');
  const [shown, setShown] = useState<ResultCard | null>(null);
  const baseClasses = useMemo(() => [...new Set(resultCards2026.map((c) => baseClassOf(c.program)))].sort((a,b) => { const ia=CLASS_ORDER.indexOf(a), ib=CLASS_ORDER.indexOf(b); return (ia===-1?999:ia)-(ib===-1?999:ib); }), []);
  const gendersInClass = useMemo(() => [...new Set(resultCards2026.filter((c) => baseClassOf(c.program)===selectedClass).map((c) => c.gender))].sort((a,b) => a==='طلبہ'?-1:b==='طلبہ'?1:0), [selectedClass]);
  const classStudents = useMemo(() => selectedClass && selectedGender ? resultCards2026.filter((c) => baseClassOf(c.program)===selectedClass && c.gender===selectedGender).sort((a,b) => a.candidateName.localeCompare(b.candidateName,'ur')) : [], [selectedClass, selectedGender]);
  const classCandidate = classStudents.find((c) => `${c.rollNumber}|${c.candidateName}`===selectedStudent) ?? null;
  const showCandidate = (c: ResultCard) => { setShown(c); window.setTimeout(() => document.getElementById('result-card')?.scrollIntoView({behavior:'smooth',block:'start'}), 60); };

  return (
    <div className="min-h-screen bg-[#f7efdb] text-slate-900 flex flex-col">
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Noto+Nastaliq+Urdu:wght@400;600;700&display=swap');`}</style>
      <Header />
      <main className="flex-1 w-full max-w-6xl mx-auto px-3 sm:px-6 pt-24 sm:pt-28 pb-16">
        <div className="relative bg-[#fdf8ec] border-2 border-[#c9a227] rounded-sm shadow-[0_20px_60px_rgba(20,83,45,0.18)] px-4 py-10 sm:px-10 sm:py-12">
          <div className="pointer-events-none absolute inset-2 border border-[#c9a227]/60 rounded-sm" />
          <div className="pointer-events-none absolute inset-3.5 border border-[#14532d]/20 rounded-sm" />
          <div className="relative text-center px-2">
            <p className="text-[#14532d] text-sm sm:text-base font-bold tracking-wide" style={nastaliq} dir="rtl">بسم اللہ الرحمن الرحیم</p>
            <h1 className="mt-3 text-3xl sm:text-5xl font-bold text-[#14532d] leading-[1.9]" style={nastaliq} dir="rtl">جامعہ شیرربانی</h1>
            <p className="text-lg sm:text-2xl font-bold text-[#14532d] leading-[1.9]" style={nastaliq} dir="rtl">مانانوالہ، ضلع شیخوپورہ</p>
            <h2 className="mt-2 text-2xl sm:text-4xl font-bold text-[#14532d] leading-[1.9]" style={nastaliq} dir="rtl">رزلٹ کارڈز 2026 — وفاق المدارس الاسلامیہ الرضویہ</h2>
            <p className="mt-1 text-sm sm:text-base font-semibold uppercase tracking-[0.18em] text-[#8a6d1f]">Result Cards 2026</p>
            <p className="mx-auto mt-4 max-w-2xl text-base sm:text-lg leading-[2.1] text-slate-700" style={nastaliq} dir="rtl">اپنی کلاس منتخب کریں، پھر طلبہ یا طالبات منتخب کریں، اس کے بعد نام چنیں — رزلٹ کارڈ فوراً نظر آئے گا اور ڈاؤن لوڈ بھی ہو سکے گا۔</p>
            <div className="mt-6 flex flex-wrap justify-center gap-2 text-xs sm:text-sm" dir="rtl" style={nastaliq}>
              <span className="rounded-full bg-[#14532d]/10 px-3 py-1 text-[#14532d]">کل طلبہ: 366</span>
              <span className="rounded-full bg-[#14532d]/10 px-3 py-1 text-[#14532d]">کلاسز: {baseClasses.length}</span>
              <span className="rounded-full bg-emerald-100 px-3 py-1 text-emerald-800">رزلٹ کارڈز تیار: 261</span>
              <span className="rounded-full bg-amber-100 px-3 py-1 text-amber-800">روکے گئے / نہیں ملے: 105</span>
            </div>
          </div>
        </div>
        <div className="mx-auto mt-8 grid max-w-2xl gap-5" dir="rtl">
          <div className="rounded-2xl border border-amber-300 bg-amber-50 p-5 text-amber-900 shadow-sm" style={nastaliq}>
            <p className="mb-1 font-bold leading-[2.1]">اہم اطلاع: 105 طلبہ و طالبات کے رزلٹ کارڈز ابھی جاری نہیں ہوئے۔</p>
            <p className="text-lg font-bold leading-[2]">ان کے نتیجے پر اعتراضات ہیں یا نتیجہ وفاق المدارس الاسلامیہ الرضویہ کی ویب سائٹ پر نہیں ملا۔ اعتراض ختم ہوتے ہی رزلٹ کارڈ یہیں شامل کر دیا جائے گا، ان شاء اللہ۔ کسی بھی مسئلے کی صورت میں ڈاکٹر فاروق علی ربانی سے واٹس ایپ پر رابطہ کریں: <a href="https://wa.me/923144081516" target="_blank" rel="noreferrer" dir="ltr" className="inline-block rounded-lg bg-[#14532d] px-3 py-1 font-extrabold text-white">03144081516</a></p>
          </div>
          <section className="rounded-2xl border border-[#c9a227]/50 bg-white p-5 shadow-sm sm:p-6" aria-label="کلاس، طلبہ یا طالبات اور نام منتخب کر کے رزلٹ کارڈ دیکھیں">
            <h2 className="flex items-center gap-2 text-xl font-bold leading-[1.9] text-[#14532d]" style={nastaliq}><GraduationCap className="h-6 w-6 shrink-0" aria-hidden="true" />کلاس منتخب کر کے رزلٹ کارڈ دیکھیں</h2>
            <p className="mb-5 text-sm leading-[2] text-slate-600" style={nastaliq}>پہلے کلاس چنیں، پھر طلبہ یا طالبات منتخب کریں، اس کے بعد نام چنیں — رزلٹ کارڈ فوراً نظر آئے گا۔</p>
            <div className="space-y-4">
              <div>
                <label htmlFor="rc-class" className={labelClass} style={nastaliq}>۱۔ کلاس منتخب کریں</label>
                <select id="rc-class" value={selectedClass} onChange={(e) => { setSelectedClass(e.target.value); setSelectedGender(''); setSelectedStudent(''); setShown(null); }} className={inputClass} style={nastaliq}>
                  <option value="">— کلاس چنیں —</option>
                  {baseClasses.map((program) => <option key={program} value={program}>{program}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="rc-gender" className={labelClass} style={nastaliq}>۲۔ طلبہ یا طالبات منتخب کریں</label>
                <select id="rc-gender" className={inputClass} style={nastaliq} value={selectedGender} disabled={!selectedClass} onChange={(e) => { setSelectedGender(e.target.value); setSelectedStudent(''); setShown(null); }}>
                  <option value="">{selectedClass ? '— طلبہ / طالبات چنیں —' : '— پہلے کلاس چنیں —'}</option>
                  {gendersInClass.map((g) => <option key={g} value={g}>{g}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="rc-student" className={labelClass} style={nastaliq}>۳۔ نام منتخب کریں</label>
                <select id="rc-student" value={selectedStudent} onChange={(e) => { setSelectedStudent(e.target.value); setShown(null); }} disabled={!selectedGender} className={inputClass} style={nastaliq}>
                  <option value="">{selectedGender ? '— نام چنیں —' : selectedClass ? '— پہلے طلبہ / طالبات چنیں —' : '— پہلے کلاس چنیں —'}</option>
                  {classStudents.map((candidate) => <option key={`${candidate.rollNumber}-${candidate.candidateName}`} value={`${candidate.rollNumber}|${candidate.candidateName}`}>{candidate.candidateName} — {candidate.fatherName}</option>)}
                </select>
              </div>
              <button type="button" disabled={!classCandidate} onClick={() => classCandidate && showCandidate(classCandidate)} className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#14532d] px-6 py-3 text-base font-bold text-white transition hover:bg-[#0e3b20] disabled:cursor-not-allowed disabled:opacity-40" style={nastaliq}>
                <Search className="h-5 w-5" aria-hidden="true" />۴۔ رزلٹ کارڈ دکھائیں
              </button>
            </div>
          </section>
        </div>
        {shown && (
          <section id="result-card" className="mt-8 scroll-mt-28 rounded-2xl border border-[#c9a227]/50 bg-white p-5 shadow-sm sm:p-6" dir="rtl" aria-live="polite">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-2xl font-bold leading-[1.9] text-[#14532d]" style={nastaliq}>{shown.candidateName}</h2>
                <p className="text-sm leading-[2] text-slate-600" style={nastaliq}>{shown.fatherName} · {shown.program} · {shown.gender}</p>
              </div>
              <span className="rounded-full bg-emerald-100 px-3 py-1 text-sm font-bold text-emerald-800" style={nastaliq}>رزلٹ کارڈ تیار ہے</span>
            </div>
            <dl className="mt-4 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4" style={nastaliq}>
              <div className="rounded-xl bg-[#fdf8ec] px-3 py-2"><dt className="text-slate-500">رول نمبر</dt><dd className="font-bold" dir="ltr">{shown.rollNumber}</dd></div>
              <div className="rounded-xl bg-[#fdf8ec] px-3 py-2"><dt className="text-slate-500">کلاس</dt><dd className="font-bold">{shown.program}</dd></div>
              <div className="rounded-xl bg-[#fdf8ec] px-3 py-2"><dt className="text-slate-500">سال</dt><dd className="font-bold">2026</dd></div>
              <div className="rounded-xl bg-[#fdf8ec] px-3 py-2"><dt className="text-slate-500">الحاق نمبر</dt><dd className="font-bold">01224</dd></div>
            </dl>
            <div className="mt-5 flex flex-wrap gap-3">
              <a href={shown.cardUrl} download className="inline-flex items-center gap-2 rounded-xl bg-[#14532d] px-5 py-2.5 font-bold text-white hover:bg-[#0e3b20]" style={nastaliq}><Download className="h-5 w-5" aria-hidden="true" />رزلٹ کارڈ ڈاؤن لوڈ کریں</a>
              <a href={shown.cardUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-xl border-2 border-[#14532d] px-5 py-2.5 font-bold text-[#14532d] hover:bg-[#14532d]/5" style={nastaliq}><ExternalLink className="h-5 w-5" aria-hidden="true" />نئی ونڈو میں کھولیں</a>
            </div>
            <div className="mt-5 overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img key={shown.rollNumber} src={`/result-cards-2026/preview/${shown.rollNumber}.webp`} alt={`${shown.candidateName} — رزلٹ کارڈ 2026`} loading="lazy" className="w-full" />
            </div>
          </section>
        )}
        <div className="mt-8 rounded-2xl border border-[#c9a227]/50 bg-white p-5 text-sm leading-[2.1] text-slate-600 shadow-sm" dir="rtl" style={nastaliq}>
          <p className="flex items-center gap-2"><FileText className="h-5 w-5 shrink-0" aria-hidden="true" />رزلٹ کارڈ صرف منتخب طالب علم کا ہی لوڈ ہوتا ہے، اس لیے موبائل پر بھی جلد کھلتا ہے۔ پرنٹ کے لیے رزلٹ کارڈ ڈاؤن لوڈ کر کے پرنٹ کریں۔</p>
          <p className="mt-2 flex items-center gap-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={jamiaOfficialStamp} alt="جامعہ کی مہر" className="h-10 w-10 rounded-full object-contain" loading="lazy" />
            دفتر جامعہ شیرربانی، مانانوالہ — کسی مسئلے کی صورت میں دفتر سے رابطہ کریں۔
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
