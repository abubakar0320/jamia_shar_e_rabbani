'use client';
/* 2027 slips preview regenerated 1 Jan 2027 (206 ready). */

import React, { useMemo, useState } from 'react';
import {
  Search,
  FileText,
  Clock,
  Download,
  ExternalLink,
  Users,
  GraduationCap,
} from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { wafaqGazette2027 } from '@/data/wafaqGazette2027';
import { wafaqGazette2026 } from '@/data/wafaqGazette2026';
import { wafaqGazette2025 } from '@/data/wafaqGazette2025';
import { wafaqGazette2024 } from '@/data/wafaqGazette2024';
import { jamiaOfficialStamp } from '@/data/jamiaOfficialStamp';

type Candidate = (typeof wafaqGazette2027)[number];

 

/* Slips are stored as absolute URLs on the apex domain while the site is served from www. In an iframe that is cross-origin and blocked by frame-src 'self', so the preview never appeared. Use the same-origin path: only the one selected slip is fetched, lazily. */
const slipPath = (candidate: Candidate) =>
  candidate.slipUrl ? candidate.slipUrl.replace(/^https?:\/\/[^/]+/, '') : null;

const nastaliq = {
  fontFamily: "'Noto Nastaliq Urdu', 'Traditional Arabic', serif",
} as React.CSSProperties;
const inputClass =
  'w-full rounded-xl border-2 border-[#14532d]/30 bg-white px-4 py-3 text-base outline-none focus:border-[#14532d] focus:ring-4 focus:ring-[#14532d]/10 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400';
const labelClass = 'mb-1.5 block text-sm font-bold text-[#14532d]';
const primaryButtonClass =
  'inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#14532d] px-6 py-3 text-base font-bold text-white transition hover:bg-[#0e3b20] disabled:cursor-not-allowed disabled:opacity-40';

export default function RollNumberSlipsPage() {
  /* Class, gender and name (priority): class select, then student name select, then search. */
  const [selectedYear, setSelectedYear] = useState<'2027' | '2026' | '2025' | '2024'>('2027');
  const candidates = selectedYear === '2026' ? wafaqGazette2026 : selectedYear === '2025' ? wafaqGazette2025 : selectedYear === '2024' ? wafaqGazette2024 : wafaqGazette2027;
  const [selectedClass, setSelectedClass] = useState('');
  const [selectedStudent, setSelectedStudent] = useState(''); const [selectedGender, setSelectedGender] = useState('');
  /* Option 2 (secondary): search by name when the class is not known. */
   
   
  /* The slip PDF is only loaded after a search, for the shown student. */
  const [shown, setShown] = useState<Candidate | null>(null);
  const [previewLoaded, setPreviewLoaded] = useState(false);
  const [previewError, setPreviewError] = useState(false);

  const readyCount = useMemo(
    () => candidates.filter((c) => c.slipUrl).length,
    [candidates],
  );
  const withheldCount = candidates.length - readyCount;

  const baseClassOf = (program: string) => program.replace(' طالبات', '').replace('خصوصی الشہادۃ العالمیۃ سال دوم', 'خصوصی عالمیہ دوم').replace('خصوصی الشہادۃ العالمیۃ سال اول', 'خصوصی عالمیہ اول'); const CLASS_ORDER = ['متوسطہ','عامہ اول','عامہ دوم','خاصہ اول','خاصہ دوم','عالیہ اول','عالیہ دوم','عالمیہ اول','عالمیہ دوم','خصوصی عامہ دوم','خصوصی خاصہ دوم','خصوصی عالمیہ اول','خصوصی عالمیہ دوم','الشھادۃ العالمیۃ (قدیم فضلاء)','تخصص فی الحدیث سال اول','تخصص فی الحدیث سال دوم','تخصص فی الفقہ سال اول','تخصص فی الفقہ سال دوم','تخصص فی الاقتصاد الاسلامی (سال اول)','تخصص فی الاقتصاد الاسلامی (سال دوم)','گریجویشن کی بنیاد پر']; const baseClasses = useMemo(() => [...new Set(candidates.map((c) => baseClassOf(c.program)))].sort((a, b) => { const ia = CLASS_ORDER.indexOf(a); const ib = CLASS_ORDER.indexOf(b); return (ia === -1 ? 999 : ia) - (ib === -1 ? 999 : ib); }), [candidates]); const gendersInClass = useMemo(() => [...new Set(candidates.filter((c) => baseClassOf(c.program) === selectedClass).map((c) => c.gender))].sort((a, b) => (a === 'طلبہ' ? -1 : b === 'طلبہ' ? 1 : 0)), [candidates, selectedClass]); const classStudents = useMemo(() => selectedClass && selectedGender ? candidates.filter((c) => baseClassOf(c.program) === selectedClass && c.gender === selectedGender).sort((a, b) => a.candidateName.localeCompare(b.candidateName, 'ur')) : [], [candidates, selectedClass, selectedGender]);
  const classCandidate = useMemo(
    () => classStudents.find((c) => `${c.rollNumber}|${c.candidateName}` === selectedStudent) ?? null,
    [classStudents, selectedStudent],
  );

   

  const showCandidate = (candidate: Candidate) => {
    setShown(candidate);
    setPreviewLoaded(false);
    setPreviewError(false);
    window.setTimeout(() => setPreviewLoaded(true), 10000);
    window.setTimeout(() => {
      document
        .getElementById('slip-result')
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };
  const shownSlipPath = shown ? slipPath(shown) : null;

  return (
    <div className="min-h-screen bg-[#f7efdb] text-slate-900 flex flex-col">
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Noto+Nastaliq+Urdu:wght@400;600;700&display=swap');`}</style>
      <Header />
      <main className="flex-1 w-full max-w-6xl mx-auto px-3 sm:px-6 pt-24 sm:pt-28 pb-16">
        <div className="relative bg-[#fdf8ec] border-2 border-[#c9a227] rounded-sm shadow-[0_20px_60px_rgba(20,83,45,0.18)] px-4 py-10 sm:px-10 sm:py-12">
          <div className="pointer-events-none absolute inset-2 border border-[#c9a227]/60 rounded-sm" />
          <div className="pointer-events-none absolute inset-3.5 border border-[#14532d]/20 rounded-sm" />
          <div className="relative text-center px-2">
            <p
              className="text-[#14532d] text-sm sm:text-base font-bold tracking-wide"
              style={nastaliq}
              dir="rtl"
            >
              بسم اللہ الرحمن الرحیم
            </p>
            <div
              className="mx-auto mt-3 mb-5 flex items-center justify-center gap-3"
              aria-hidden="true"
            >
              <span className="h-px w-16 sm:w-24 bg-gradient-to-l from-[#c9a227] to-transparent" />
              <span className="text-[#c9a227] text-lg leading-none">✦</span>
              <span className="h-px w-16 sm:w-24 bg-gradient-to-r from-[#c9a227] to-transparent" />
            </div>
            <h1
              className="text-3xl sm:text-5xl font-bold text-[#14532d] leading-[1.9]"
              style={nastaliq}
              dir="rtl"
            >
              جامعہ شیرربانی
            </h1>
            <p
              className="text-lg sm:text-2xl font-bold text-[#14532d] leading-[1.9]"
              style={nastaliq}
              dir="rtl"
            >
              مانانوالہ، ضلع شیخوپورہ
            </p>
            <h2
              className="mt-2 text-2xl sm:text-4xl font-bold text-[#14532d] leading-[1.9]"
              style={nastaliq}
              dir="rtl"
            >
              رول نمبر سلپس — وفاق المدارس الاسلامیہ الرضویہ
            </h2>
            <p
              className="mt-3 text-2xl sm:text-4xl font-extrabold text-[#14532d] leading-[1.9]"
              style={nastaliq}
              dir="rtl"
            >
              جامعہ کے کل 1020 طلبہ و طالبات
            </p>
            <p className="mt-1 text-sm sm:text-base font-semibold uppercase tracking-[0.18em] text-[#8a6d1f]">
              Wafaq-ul-Madaris Annual Examination {selectedYear}
            </p>
            <p
              className="mx-auto mt-4 max-w-2xl text-base sm:text-lg leading-[2.1] text-slate-700"
              style={nastaliq}
              dir="rtl"
            >
              پہلے سال منتخب کریں، پھر اپنی کلاس منتخب کریں، پھر طلبہ یا طالبات منتخب کریں، اس کے بعد نام چنیں — سلپ فوراً نظر آئے گی اور ڈاؤن لوڈ بھی ہو سکے گی۔
               
            </p>
            <div
              className="mt-6 flex flex-wrap justify-center gap-2 text-xs sm:text-sm"
              dir="rtl"
              style={nastaliq}
            >
              <span className="rounded-full bg-[#14532d]/10 px-3 py-1 text-[#14532d]">
                کل طلبہ: {candidates.length}
              </span>
              <span className="rounded-full bg-[#14532d]/10 px-3 py-1 text-[#14532d]">
                کلاسز: {baseClasses.length}
              </span>
              <span className="rounded-full bg-emerald-100 px-3 py-1 text-emerald-800">
                سلپس تیار: {readyCount}
              </span>
              <span className="rounded-full bg-amber-100 px-3 py-1 text-amber-800">
                روکی گئی: {withheldCount}
              </span>
            </div>
          </div>
        </div>
        <div className="mx-auto mt-8 grid max-w-2xl gap-5" dir="rtl"><div className="rounded-2xl border border-amber-300 bg-amber-50 p-5 text-amber-900 shadow-sm" style={nastaliq}><p className="mb-1 font-bold leading-[2.1]">اہم اطلاع: {withheldCount} طلبہ و طالبات کی رول نمبر سلپس {(selectedYear === '2027' || selectedYear === '2024') ? 'روکی ہوئی ہیں' : 'ابھی جاری نہیں ہوئیں'}۔</p><p className="text-lg font-bold leading-[2]">{(selectedYear === '2027' || selectedYear === '2024') ? selectedYear === '2027' ? 'ان طلبہ کی تصویر وفاق المدارس الاسلامیہ الرضویہ کے ریکارڈ میں موجود نہیں ہے، تصویر کا اندراج مکمل ہوتے ہی سلپ جاری کر دی جائے گی۔ جن کی سلپ روکی ہوئی ہے وہ اپنی تصویر ڈاکٹر فاروق علی ربانی کو واٹس ایپ پر شیئر کر دیں: ' : 'ان طلبہ و طالبات کی تصویر وفاق المدارس الاسلامیہ الرضویہ کے ریکارڈ میں موجود نہیں ہے، تصویر کا اندراج مکمل ہوتے ہی سلپ جاری کر دی جائے گی۔ جن کی سلپ روکی ہوئی ہے وہ اپنی تصویر ڈاکٹر فاروق علی ربانی کو واٹس ایپ پر شیئر کر دیں: ' : 'ان طلبہ و طالبات کی سلپ وفاق المدارس الاسلامیہ الرضویہ کے پورٹل سے ابھی جاری نہیں ہوئی، پورٹل پر سلپ بناتے وقت خرابی آ رہی ہے۔ جیسے ہی پورٹل سے سلپ جاری ہوگی، یہیں شامل کر دی جائے گی، ان شاء اللہ۔ کسی بھی مسئلے کی صورت میں ڈاکٹر فاروق علی ربانی سے واٹس ایپ پر رابطہ کریں: '}<a href="https://wa.me/923144081516" target="_blank" rel="noreferrer" dir="ltr" className="inline-block rounded-lg bg-[#14532d] px-3 py-1 font-extrabold text-white">03144081516</a></p></div></div>
          <section
            className="rounded-2xl border border-[#c9a227]/50 bg-white p-5 shadow-sm sm:p-6"
            aria-label="کلاس، طلبہ یا طالبات اور نام منتخب کر کے سلپ دیکھیں"
          >
            <h2
              className="flex items-center gap-2 text-xl font-bold leading-[1.9] text-[#14532d]"
              style={nastaliq}
            >
              <GraduationCap className="h-6 w-6 shrink-0" aria-hidden="true" />
              کلاس منتخب کر کے سلپ دیکھیں
            </h2>
            <p
              className="mb-5 text-sm leading-[2] text-slate-600"
              style={nastaliq}
            >
              پہلے سال چنیں، پھر کلاس چنیں، پھر طلبہ یا طالبات منتخب کریں، اس کے بعد نام چنیں — سلپ فوراً نظر آئے گی۔
            </p>
            <div className="space-y-4">
              <div>
                <label htmlFor="slip-year" className={labelClass} style={nastaliq}>۱۔ سال منتخب کریں</label>
                <select id="slip-year" value={selectedYear} onChange={(e) => { setSelectedYear(e.target.value as '2027' | '2026' | '2025' | '2024'); setSelectedClass(''); setSelectedGender(''); setSelectedStudent(''); setShown(null); }} className={inputClass} style={nastaliq}>
                  <option value="2027">2027</option>
                  <option value="2026">2026</option>
                  <option value="2025">2025</option>
                  <option value="2024">2024</option>
                </select>
              </div>
              <div>
                <label
                  htmlFor="slip-class"
                  className={labelClass}
                  style={nastaliq}
                >
                  ۲۔ کلاس منتخب کریں
                </label>
                <select
                  id="slip-class"
                  value={selectedClass}
                  onChange={(e) => {
                    setSelectedClass(e.target.value); setSelectedGender('');
                    setSelectedStudent('');
                    setShown(null);
                  }}
                  className={inputClass}
                  style={nastaliq}
                >
                  <option value="">— کلاس چنیں —</option>
                  {baseClasses.map((program) => (
                    <option key={program} value={program}>
                      {program}
                    </option>
                  ))}
                </select>
              </div>
              <div><label htmlFor="slip-gender" className={labelClass} style={nastaliq}>۳۔ طلبہ یا طالبات منتخب کریں</label><select id="slip-gender" className={inputClass} style={nastaliq} value={selectedGender} disabled={!selectedClass} onChange={(e) => { setSelectedGender(e.target.value); setSelectedStudent(''); setShown(null); }}><option value="">{selectedClass ? '— طلبہ / طالبات چنیں —' : '— پہلے کلاس چنیں —'}</option>{gendersInClass.map((g) => (<option key={g} value={g}>{g}</option>))}</select></div><div><label htmlFor="slip-student" className={labelClass} style={nastaliq}>۴۔ نام منتخب کریں</label>
                <select
                  id="slip-student"
                  value={selectedStudent}
                  onChange={(e) => {
                    setSelectedStudent(e.target.value);
                    setShown(null);
                  }}
                  disabled={!selectedGender}
                  className={inputClass}
                  style={nastaliq}
                >
                  <option value="">
                    {selectedGender ? '— نام چنیں —' : selectedClass ? '— پہلے طلبہ / طالبات چنیں —' : '— پہلے کلاس چنیں —'}
                  </option>
                  {classStudents.map((candidate) => (
                    <option
                      key={`${selectedYear}-${candidate.rollNumber}-${candidate.candidateName}`}
                      value={`${candidate.rollNumber}|${candidate.candidateName}`}
                    >
                      {candidate.candidateName} — {candidate.fatherName}
                      {candidate.slipUrl ? '' : ' (سلپ روکی گئی)'}
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="button"
                disabled={!classCandidate}
                onClick={() => classCandidate && showCandidate(classCandidate)}
                className={primaryButtonClass}
                style={nastaliq}
              >
                <Search className="h-5 w-5" aria-hidden="true" />
                ۵۔ سلپ دکھائیں
              </button>
            </div>
          </section>
           
        {shown && (
          <section
            id="slip-result"
            className="mt-8 scroll-mt-28 rounded-2xl border border-[#c9a227]/50 bg-white p-5 shadow-sm sm:p-6"
            dir="rtl"
            aria-live="polite"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2
                  className="text-2xl font-bold leading-[1.9] text-[#14532d]"
                  style={nastaliq}
                >
                  {shown.candidateName}
                </h2>
                <p
                  className="text-sm leading-[2] text-slate-600"
                  style={nastaliq}
                >
                  {shown.fatherName} · {shown.program} · {shown.gender}
                </p>
              </div>
              <span
                className={`rounded-full px-3 py-1 text-sm font-bold ${shownSlipPath ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}
                style={nastaliq}
              >
                {shownSlipPath ? 'سلپ تیار ہے' : 'سلپ روکی گئی ہے'}
              </span>
            </div>
            <dl
              className="mt-4 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4"
              style={nastaliq}
            >
              <div className="rounded-xl bg-[#fdf8ec] px-3 py-2">
                <dt className="text-slate-500">رول نمبر</dt>
                <dd className="font-bold" dir="ltr">
                  {shown.rollNumber}
                </dd>
              </div>
              <div className="rounded-xl bg-[#fdf8ec] px-3 py-2">
                <dt className="text-slate-500">کلاس</dt>
                <dd className="font-bold">{shown.program}</dd>
              </div>
              <div className="rounded-xl bg-[#fdf8ec] px-3 py-2">
                <dt className="text-slate-500">تعلیمی سال</dt>
                <dd className="font-bold">{shown.academicSession}</dd>
              </div>
              <div className="rounded-xl bg-[#fdf8ec] px-3 py-2">
                <dt className="text-slate-500">الحاق نمبر</dt>
                <dd className="font-bold">{shown.affiliationNumber}</dd>
              </div>
            </dl>
            {shownSlipPath ? (
              <div>
                <div className="mt-5 flex flex-wrap gap-3">
                  <a
                    href={shownSlipPath}
                    download
                    className="inline-flex items-center gap-2 rounded-xl bg-[#14532d] px-5 py-2.5 font-bold text-white hover:bg-[#0e3b20]"
                    style={nastaliq}
                  >
                    <Download className="h-5 w-5" aria-hidden="true" />
                    سلپ ڈاؤن لوڈ کریں
                  </a>
                  <a
                    href={shownSlipPath}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border-2 border-[#14532d] px-5 py-2.5 font-bold text-[#14532d] hover:bg-[#14532d]/5"
                    style={nastaliq}
                  >
                    <ExternalLink className="h-5 w-5" aria-hidden="true" />
                    نئی ونڈو میں کھولیں
                  </a>
                </div>
                <div className="relative mt-5 overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
                  {!previewLoaded && (
                    <div className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 bg-slate-50 text-slate-500">
                      <Clock
                        className="h-6 w-6 animate-pulse"
                        aria-hidden="true"
                      />
                      <p className="text-sm" style={nastaliq}>
                        سلپ لوڈ ہو رہی ہے…
                      </p>
                    </div>
                  )}
                  {/* eslint-disable-next-line @next/next/no-img-element */}{' '}
                  <img
                    key={`${selectedYear}-${shown.rollNumber}`}
                    src={shownSlipPath.replace(/\/([^/]+)\.pdf$/, '/preview/$1.jpg')}
                    alt={`${shown.candidateName} — رول نمبر سلپ`}
                    loading="lazy"
                    onLoad={() => setPreviewLoaded(true)}
                    onError={() => setPreviewError(true)}
                    className={previewError ? 'hidden' : 'w-full'}
                  />
                </div>
              </div>
            ) : (
              <div className="mt-5 rounded-xl border border-amber-300 bg-amber-50 px-4 py-4 text-amber-900"><p className="mt-1 text-lg" style={nastaliq}>آپ کا رول نمبر: <span dir="ltr" className="inline-block rounded-lg bg-white px-3 py-1 text-2xl font-extrabold tracking-wide text-[#14532d]">{shown.rollNumber}</span></p><p className="mt-2 font-bold leading-[2.1]" style={nastaliq}>اپنی تصویر ڈاکٹر فاروق علی ربانی کو واٹس ایپ پر شیئر کر دیں: <a href="https://wa.me/923144081516" target="_blank" rel="noreferrer" dir="ltr" className="inline-block rounded-lg bg-[#14532d] px-3 py-1 font-extrabold text-white">03144081516</a> کسی بھی مسئلے کی صورت میں اسی نمبر پر رابطہ کریں۔</p><p className="mt-2 font-bold" style={nastaliq}>سلپ ابھی روکی ہوئی ہے۔</p>
                <p
                  className="flex items-center gap-2 font-bold leading-[2]"
                  style={nastaliq}
                >
                  <FileText className="h-5 w-5 shrink-0" aria-hidden="true" />
                  {(selectedYear === '2027' || selectedYear === '2024') ? 'اس طالب علم کی سلپ ابھی روکی گئی ہے۔' : 'اس طالب علم کی سلپ وفاق المدارس الاسلامیہ الرضویہ کے پورٹل سے ابھی جاری نہیں ہوئی۔'}
                </p>
                <p className="mt-1 text-sm leading-[2]" style={nastaliq}>
                  {(selectedYear === '2027' || selectedYear === '2024') ? 'براہ کرم جامعہ کے دفتر سے رابطہ کریں۔ تصویر کا اندراج مکمل ہونے پر سلپ یہیں جاری کر دی جائے گی۔' : 'پورٹل پر سلپ بناتے وقت خرابی آ رہی ہے۔ جیسے ہی سلپ جاری ہوگی، یہیں شامل کر دی جائے گی، ان شاء اللہ۔'}
                </p>
              </div>
            )}
          </section>
        )}
        <div
          className="mt-8 rounded-2xl border border-[#c9a227]/50 bg-white p-5 text-sm leading-[2.1] text-slate-600 shadow-sm"
          dir="rtl"
          style={nastaliq}
        >
          <p>
            سلپ صرف منتخب طالب علم کی ہی لوڈ ہوتی ہے، اس لیے موبائل پر بھی جلد
            کھلتی ہے۔ پرنٹ کے لیے سلپ ڈاؤن لوڈ کر کے پرنٹ کریں اور امتحان کے دن
            اصل سلپ ساتھ لائیں۔
          </p>
          <p className="mt-2 flex items-center gap-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={jamiaOfficialStamp}
              alt="جامعہ کی مہر"
              className="h-10 w-10 rounded-full object-contain"
              loading="lazy"
            />
            دفتر جامعہ شیرربانی، مانانوالہ — کسی مسئلے کی صورت میں دفتر سے
            رابطہ کریں۔
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
