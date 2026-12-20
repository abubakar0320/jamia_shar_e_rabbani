'use client';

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
import { wafaqGazette2027, wafaqClasses2027 } from '@/data/wafaqGazette2027';
import { jamiaOfficialStamp } from '@/data/jamiaOfficialStamp';

type Candidate = (typeof wafaqGazette2027)[number];

const normalizeText = (value: string) =>
  value
    .replace(/[\u064b-\u065f\u0670]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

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
  /* Option 1 (priority): class select, then student name select, then search. */
  const [selectedClass, setSelectedClass] = useState('');
  const [selectedStudent, setSelectedStudent] = useState('');
  /* Option 2 (secondary): search by name when the class is not known. */
  const [nameQuery, setNameQuery] = useState('');
  const [nameSearched, setNameSearched] = useState(false);
  /* The slip PDF is only loaded after a search, for the shown student. */
  const [shown, setShown] = useState<Candidate | null>(null);
  const [previewLoaded, setPreviewLoaded] = useState(false);
  const [previewError, setPreviewError] = useState(false);

  const readyCount = useMemo(
    () => wafaqGazette2027.filter((c) => c.slipUrl).length,
    [],
  );
  const withheldCount = wafaqGazette2027.length - readyCount;

  const classStudents = useMemo(
    () =>
      selectedClass
        ? wafaqGazette2027
            .filter((c) => c.program === selectedClass)
            .sort((a, b) =>
              a.candidateName.localeCompare(b.candidateName, 'ur'),
            )
        : [],
    [selectedClass],
  );
  const classCandidate = useMemo(
    () => classStudents.find((c) => c.rollNumber === selectedStudent) ?? null,
    [classStudents, selectedStudent],
  );

  const nameResults = useMemo(() => {
    const q = normalizeText(nameQuery);
    if (!nameSearched || q.length < 2) return [];
    return wafaqGazette2027.filter(
      (c) =>
        normalizeText(c.candidateName).includes(q) ||
        normalizeText(c.fatherName).includes(q),
    );
  }, [nameQuery, nameSearched]);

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
              جامعہ شیرِ ربانی رضویہ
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
              رول نمبر سلپس — وفاق المدارس رضویہ پاکستان
            </h2>
            <p className="mt-1 text-sm sm:text-base font-semibold uppercase tracking-[0.18em] text-[#8a6d1f]">
              Wafaq-ul-Madaris Annual Examination 2027
            </p>
            <p
              className="mx-auto mt-4 max-w-2xl text-base sm:text-lg leading-[2.1] text-slate-700"
              style={nastaliq}
              dir="rtl"
            >
              پہلے اپنی کلاس منتخب کریں، پھر اس کلاس کی فہرست سے طالب علم کا نام
              چن کر تلاش کریں — سلپ فوراً نظر آئے گی اور ڈاؤن لوڈ بھی ہو سکے گی۔
              اگر کلاس معلوم نہ ہو تو نام سے بھی تلاش کر سکتے ہیں۔
            </p>
            <div
              className="mt-6 flex flex-wrap justify-center gap-2 text-xs sm:text-sm"
              dir="rtl"
              style={nastaliq}
            >
              <span className="rounded-full bg-[#14532d]/10 px-3 py-1 text-[#14532d]">
                کل طلبہ: {wafaqGazette2027.length}
              </span>
              <span className="rounded-full bg-[#14532d]/10 px-3 py-1 text-[#14532d]">
                کلاسز: {wafaqClasses2027.length}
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
        <div className="mt-8 grid gap-5 md:grid-cols-2" dir="rtl">
          <section
            className="rounded-2xl border border-[#c9a227]/50 bg-white p-5 shadow-sm sm:p-6"
            aria-label="کلاس اور نام منتخب کر کے سلپ دیکھیں"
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
              یہ آسان اور تیز طریقہ ہے: کلاس چنیں، پھر اسی کلاس کے بچوں کے ناموں
              میں سے نام چنیں۔
            </p>
            <div className="space-y-4">
              <div>
                <label
                  htmlFor="slip-class"
                  className={labelClass}
                  style={nastaliq}
                >
                  ۱۔ کلاس منتخب کریں
                </label>
                <select
                  id="slip-class"
                  value={selectedClass}
                  onChange={(e) => {
                    setSelectedClass(e.target.value);
                    setSelectedStudent('');
                    setShown(null);
                  }}
                  className={inputClass}
                  style={nastaliq}
                >
                  <option value="">— کلاس چنیں —</option>
                  {wafaqClasses2027.map((program) => (
                    <option key={program} value={program}>
                      {program}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label
                  htmlFor="slip-student"
                  className={labelClass}
                  style={nastaliq}
                >
                  ۲۔ طالب علم کا نام منتخب کریں
                </label>
                <select
                  id="slip-student"
                  value={selectedStudent}
                  onChange={(e) => {
                    setSelectedStudent(e.target.value);
                    setShown(null);
                  }}
                  disabled={!selectedClass}
                  className={inputClass}
                  style={nastaliq}
                >
                  <option value="">
                    {selectedClass
                      ? `— نام چنیں (${classStudents.length} طلبہ) —`
                      : '— پہلے کلاس چنیں —'}
                  </option>
                  {classStudents.map((candidate) => (
                    <option
                      key={candidate.rollNumber}
                      value={candidate.rollNumber}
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
                ۳۔ سلپ تلاش کریں
              </button>
            </div>
          </section>
          <section
            className="rounded-2xl border border-[#c9a227]/50 bg-white p-5 shadow-sm sm:p-6"
            aria-label="نام سے سلپ تلاش کریں"
          >
            <h2
              className="flex items-center gap-2 text-xl font-bold leading-[1.9] text-[#14532d]"
              style={nastaliq}
            >
              <Users className="h-6 w-6 shrink-0" aria-hidden="true" />
              نام سے تلاش کریں
            </h2>
            <p
              className="mb-5 text-sm leading-[2] text-slate-600"
              style={nastaliq}
            >
              اگر کلاس معلوم نہ ہو تو طالب علم یا والد کا نام لکھ کر تلاش کریں،
              پھر نتیجے میں سے نام چنیں۔
            </p>
            <div className="space-y-4">
              <div>
                <label
                  htmlFor="slip-name"
                  className={labelClass}
                  style={nastaliq}
                >
                  طالب علم یا والد کا نام
                </label>
                <input
                  id="slip-name"
                  type="search"
                  value={nameQuery}
                  onChange={(e) => {
                    setNameQuery(e.target.value);
                    setNameSearched(false);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') setNameSearched(true);
                  }}
                  placeholder="مثلاً ابو بکر صدیق"
                  className={inputClass}
                  style={nastaliq}
                  dir="rtl"
                />
              </div>
              <button
                type="button"
                disabled={normalizeText(nameQuery).length < 2}
                onClick={() => setNameSearched(true)}
                className={primaryButtonClass}
                style={nastaliq}
              >
                <Search className="h-5 w-5" aria-hidden="true" />
                نام سے تلاش کریں
              </button>
              <div
                className="flex flex-wrap items-center gap-2 text-sm"
                style={nastaliq}
              >
                <span className="text-slate-500">مثالیں:</span>
                {['ابو بکر صدیق'].map((example) => (
                  <button
                    key={example}
                    type="button"
                    onClick={() => {
                      setNameQuery(example);
                      setNameSearched(true);
                    }}
                    className="rounded-full bg-[#14532d]/10 px-3 py-1 text-[#14532d] hover:bg-[#14532d]/20"
                  >
                    {example}
                  </button>
                ))}
              </div>
              {nameSearched && nameResults.length === 0 && (
                <p
                  className="rounded-xl bg-amber-50 px-4 py-3 text-sm leading-[2] text-amber-800"
                  style={nastaliq}
                >
                  اس نام کا کوئی طالب علم نہیں ملا۔ نام کی املا دیکھ کر دوبارہ
                  کوشش کریں، یا کلاس منتخب کر کے فہرست سے نام چنیں۔
                </p>
              )}
              {nameResults.length > 0 && (
                <div>
                  <p
                    className="mb-2 text-sm font-bold text-[#14532d]"
                    style={nastaliq}
                  >
                    {nameResults.length} نتیجے ملے — اپنی سلپ کے لیے نام چنیں:
                  </p>
                  <ul className="max-h-80 space-y-2 overflow-y-auto pe-1">
                    {nameResults.slice(0, 20).map((candidate) => (
                      <li key={candidate.rollNumber}>
                        <button
                          type="button"
                          onClick={() => showCandidate(candidate)}
                          className="w-full rounded-xl border border-[#14532d]/20 bg-[#fdf8ec] px-4 py-2.5 text-start transition hover:border-[#14532d] hover:bg-[#14532d]/5"
                          style={nastaliq}
                        >
                          <span className="block text-base font-bold leading-[1.9] text-slate-900">
                            {candidate.candidateName}
                          </span>
                          <span className="block text-sm leading-[1.9] text-slate-600">
                            {candidate.fatherName} · {candidate.program} ·{' '}
                            {candidate.slipUrl
                              ? 'سلپ تیار ہے'
                              : 'سلپ روکی گئی ہے'}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                  {nameResults.length > 20 && (
                    <p className="mt-2 text-sm text-slate-500" style={nastaliq}>
                      مزید نتائج کے لیے پورا نام لکھیں۔
                    </p>
                  )}
                </div>
              )}
            </div>
          </section>
        </div>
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
                    key={shown.rollNumber}
                    src={`/slips-2027/preview/${shown.rollNumber}.jpg`}
                    alt={`${shown.candidateName} — رول نمبر سلپ`}
                    loading="lazy"
                    onLoad={() => setPreviewLoaded(true)}
                    onError={() => setPreviewError(true)}
                    className={previewError ? 'hidden' : 'w-full'}
                  />
                </div>
              </div>
            ) : (
              <div className="mt-5 rounded-xl border border-amber-300 bg-amber-50 px-4 py-4 text-amber-900">
                <p
                  className="flex items-center gap-2 font-bold leading-[2]"
                  style={nastaliq}
                >
                  <FileText className="h-5 w-5 shrink-0" aria-hidden="true" />
                  اس طالب علم کی سلپ ابھی روکی گئی ہے۔
                </p>
                <p className="mt-1 text-sm leading-[2]" style={nastaliq}>
                  براہ کرم جامعہ کے دفتر سے رابطہ کریں۔ بقایا جات یا کاغذات مکمل
                  ہونے پر سلپ یہیں جاری کر دی جائے گی۔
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
            دفتر جامعہ شیرِ ربانی، مانانوالہ — کسی مسئلے کی صورت میں دفتر سے
            رابطہ کریں۔
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
