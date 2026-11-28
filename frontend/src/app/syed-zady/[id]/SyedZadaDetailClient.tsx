'use client';

import React, { useState } from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import OptimizedImage from '@/components/OptimizedImage';
import { MalePostureSvg } from '@/components/syed-zady/MalePostureSvg';
import type { SyedZada } from '@/data/syedZadyData';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Crown,
  GraduationCap,
  MapPin,
  Maximize2,
  Phone,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';

interface SyedZadaDetailClientProps {
  syed: SyedZada;
  prevSyed: { id: string; name: string } | null;
  nextSyed: { id: string; name: string } | null;
}

export default function SyedZadaDetailClient({
  syed,
  prevSyed,
  nextSyed,
}: SyedZadaDetailClientProps) {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const imgSrc = syed.image;

  return (
    <div
      className="min-h-screen flex flex-col bg-gradient-to-b from-emerald-50 via-amber-50/40 to-indigo-50/50 font-urdu selection:bg-amber-100 selection:text-amber-950"
      dir="rtl"
    >
      <Header />

      <main className="flex-1 pb-16 sm:pb-24">
        {/* TOP DARK HEADER / BREADCRUMB */}
        <section className="bg-gradient-to-br from-emerald-950 via-teal-900 to-indigo-950 border-b-4 border-amber-400 text-white pt-8 sm:pt-12 pb-16 sm:pb-20 text-right relative overflow-hidden">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
              <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-emerald-300/80">
                <Link href="/" prefetch={false} className="hover:text-amber-300 transition-colors">
                  ہوم
                </Link>
                <ChevronLeft size={14} />
                <Link
                  href="/syed-zady"
                  prefetch={false}
                  className="hover:text-amber-300 transition-colors"
                >
                  سید زادے
                </Link>
                <ChevronLeft size={14} />
                <span className="text-amber-400 font-bold truncate max-w-[240px] sm:max-w-md">
                  {syed.name}
                </span>
              </div>

              <Link
                href="/syed-zady"
                prefetch={false}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold border border-white/15 transition-colors"
              >
                <ArrowRight size={14} />
                <span>واپس تمام سید زادے</span>
              </Link>
            </div>

            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-400/30 text-amber-300 text-xs font-bold mb-3">
              <Crown size={14} className="text-amber-400 shrink-0" />
              <span>{syed.badge}</span>
            </div>

            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-white leading-[1.7] mb-1">
              {syed.name}
            </h1>
            <p className="text-xs sm:text-sm font-sans font-semibold text-emerald-200/80 text-right" dir="ltr">
              {syed.nameEnglish}
            </p>
          </div>
        </section>

        {/* FULL PROFILE CARD */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 -mt-10 sm:-mt-12 relative z-20">
          <motion.article
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="bg-white rounded-3xl border-2 border-amber-200/80 shadow-xl overflow-hidden"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-0">
              {/* PORTRAIT COLUMN (BALANCED 4:5 FRAME) */}
              <div className="lg:col-span-5 bg-gradient-to-b from-slate-950 via-slate-900 to-emerald-950 p-5 sm:p-7 flex flex-col items-center justify-center relative">
                <div
                  onClick={imgSrc ? () => setSelectedImage(imgSrc) : undefined}
                  className={`w-full max-w-[380px] aspect-[4/5] mx-auto relative rounded-2xl overflow-hidden border-2 border-amber-400/35 bg-slate-950 shadow-2xl flex items-center justify-center group ${
                    imgSrc ? 'cursor-pointer hover:border-amber-400' : ''
                  }`}
                >
                  {imgSrc ? (
                    <>
                      <OptimizedImage
                        src={imgSrc}
                        alt=""
                        fill
                        className="object-cover blur-xl opacity-35 scale-110 pointer-events-none"
                        aria-hidden
                      />
                      <OptimizedImage
                        src={imgSrc}
                        alt={syed.name}
                        fill
                        preload
                        loading="eager"
                        fetchPriority="high"
                        sizes="(max-width: 1024px) 90vw, 380px"
                        className="object-contain p-2 z-10 drop-shadow-2xl group-hover:scale-[1.02] transition-transform duration-300"
                      />
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedImage(imgSrc);
                        }}
                        className="absolute top-3 left-3 z-20 inline-flex items-center gap-1.5 text-[11px] font-bold text-white bg-black/55 hover:bg-black/75 border border-white/25 px-2.5 py-1 rounded-lg backdrop-blur-xs transition-colors cursor-pointer"
                        title="بڑی تصویر دیکھیں"
                      >
                        <Maximize2 size={13} />
                        <span>مکمل تصویر</span>
                      </button>
                    </>
                  ) : (
                    <MalePostureSvg idSuffix={`${syed.id}-detail`} label={syed.name} />
                  )}
                </div>

                {imgSrc && (
                  <p className="text-xs text-amber-200/85 mt-3 text-center">
                    تصویر پر کلک کر کے اصل سائز میں ملاحظہ فرمائیں
                  </p>
                )}
              </div>

              {/* DETAILS COLUMN */}
              <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between text-right bg-white">
                <div>
                  {/* Nisbat & Lineage */}
                  <div className="flex flex-wrap items-center gap-2 mb-4">
                    <span className={`text-xs font-bold px-3 py-1 rounded-full border ${syed.badgeColor}`}>
                      {syed.nisbat}
                    </span>
                    <span className="text-xs font-semibold px-3 py-1 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                      {syed.lineage}
                    </span>
                  </div>

                  {/* Father Name & District Cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5 text-xs sm:text-sm">
                    <div className="bg-amber-50/60 border border-amber-200/80 rounded-2xl p-3.5 flex items-start gap-2.5">
                      <User size={16} className="text-amber-700 mt-1 shrink-0" />
                      <div>
                        <span className="font-bold text-slate-900 block mb-0.5">والدِ گرامی</span>
                        <span className="text-slate-800 block font-semibold">{syed.fatherName}</span>
                        <span className="font-sans text-[11px] text-slate-500 block mt-0.5" dir="ltr">
                          {syed.fatherNameEnglish}
                        </span>
                      </div>
                    </div>

                    <div className="bg-emerald-50/60 border border-emerald-200/80 rounded-2xl p-3.5 flex items-start gap-2.5">
                      <MapPin size={16} className="text-emerald-700 mt-1 shrink-0" />
                      <div>
                        <span className="font-bold text-slate-900 block mb-0.5">ضلع / علاقہ</span>
                        <span className="text-slate-800 block font-semibold">{syed.district}</span>
                        <span className="font-sans text-[11px] text-slate-500 block mt-0.5" dir="ltr">
                          {syed.districtEnglish}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Title / Role */}
                  <p className="text-sm sm:text-base font-bold text-amber-800 leading-[1.8] mb-4">
                    {syed.title}
                  </p>

                  {/* Full Bio */}
                  <div className="bg-amber-50/50 border-r-4 border-amber-500 rounded-xl p-4 sm:p-5 mb-5 text-slate-700 text-xs sm:text-sm leading-[2.3]">
                    {syed.bio}
                  </div>

                  {/* Highlights */}
                  <div className="mb-5">
                    <h2 className="text-xs sm:text-sm font-bold text-slate-900 mb-2.5 flex items-center gap-1.5">
                      <Sparkles size={14} className="text-amber-600" />
                      <span>خصوصیات و نسبتِ مبارکہ:</span>
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {syed.highlights.map((item, idx) => (
                        <div
                          key={idx}
                          className="flex items-start gap-2 bg-slate-50 border border-slate-200/80 rounded-xl p-2.5 text-xs text-slate-800 leading-[1.9]"
                        >
                          <CheckCircle2 size={14} className="text-emerald-600 mt-1 shrink-0" />
                          <span>{item}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Education & Specialization */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs border-t border-slate-200 pt-4">
                    <div className="bg-amber-50/40 p-3.5 rounded-xl border border-amber-200/70">
                      <span className="font-bold text-slate-900 flex items-center gap-1.5 mb-1">
                        <GraduationCap size={14} className="text-amber-700 shrink-0" />
                        <span>تعلیمی و روحانی اسناد:</span>
                      </span>
                      <span className="text-slate-600 leading-[1.9] block">{syed.education}</span>
                    </div>
                    <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200/80">
                      <span className="font-bold text-slate-900 flex items-center gap-1.5 mb-1">
                        <BookOpen size={14} className="text-emerald-700 shrink-0" />
                        <span>تخصص و خدمات:</span>
                      </span>
                      <span className="text-slate-600 leading-[1.9] block">{syed.specialization}</span>
                    </div>
                  </div>
                </div>

                {/* Action Bar */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-6 border-t border-slate-200 mt-6">
                  <div className="flex flex-wrap items-center gap-2">
                    {syed.facultyId ? (
                      <Link
                        href={`/faculty-profile?id=${syed.facultyId}`}
                        prefetch={false}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-700 to-teal-800 text-white font-bold text-xs sm:text-sm shadow-md hover:from-emerald-800 hover:to-teal-900 transition-all"
                      >
                        <span>مکمل فیکلٹی پروفائل دیکھیں</span>
                        <ChevronLeft size={16} />
                      </Link>
                    ) : (
                      <Link
                        href="/faculty"
                        prefetch={false}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-700 to-teal-800 text-white font-bold text-xs sm:text-sm shadow-md hover:from-emerald-800 hover:to-teal-900 transition-all"
                      >
                        <span>جامعہ کی فیکلٹی دیکھیں</span>
                        <ChevronLeft size={16} />
                      </Link>
                    )}

                    {imgSrc && (
                      <button
                        type="button"
                        onClick={() => setSelectedImage(imgSrc)}
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 font-bold text-xs transition-colors cursor-pointer"
                      >
                        <Maximize2 size={14} />
                        <span>بڑی تصویر</span>
                      </button>
                    )}
                  </div>

                  <Link
                    href={`tel:${syed.contact || '03144081516'}`}
                    className="inline-flex items-center gap-2 text-xs text-slate-600 hover:text-emerald-700 transition-colors"
                  >
                    <Phone size={14} className="text-emerald-700" />
                    <span className="font-mono text-slate-800 font-bold" dir="ltr">
                      {syed.contact || '03144081516'}
                    </span>
                  </Link>
                </div>
              </div>
            </div>
          </motion.article>

          {/* PREVIOUS / NEXT NAVIGATION */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-8">
            {prevSyed ? (
              <Link
                href={`/syed-zady/${prevSyed.id}`}
                prefetch={false}
                className="flex items-center justify-between gap-3 p-4 rounded-2xl bg-white border border-slate-200 hover:border-amber-400 shadow-sm hover:shadow-md transition-all group text-right"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="p-2 rounded-xl bg-amber-50 text-amber-800 group-hover:bg-amber-100 transition-colors shrink-0">
                    <ChevronRight size={18} />
                  </span>
                  <div className="min-w-0">
                    <span className="text-[11px] text-slate-500 block">پچھلے سید زادے</span>
                    <span className="text-xs sm:text-sm font-black text-slate-900 group-hover:text-amber-800 truncate block">
                      {prevSyed.name}
                    </span>
                  </div>
                </div>
              </Link>
            ) : (
              <div />
            )}

            {nextSyed && (
              <Link
                href={`/syed-zady/${nextSyed.id}`}
                prefetch={false}
                className="flex items-center justify-end gap-3 p-4 rounded-2xl bg-white border border-slate-200 hover:border-amber-400 shadow-sm hover:shadow-md transition-all group text-left"
              >
                <div className="min-w-0 text-right">
                  <span className="text-[11px] text-slate-500 block">اگلے سید زادے</span>
                  <span className="text-xs sm:text-sm font-black text-slate-900 group-hover:text-amber-800 truncate block">
                    {nextSyed.name}
                  </span>
                </div>
                <span className="p-2 rounded-xl bg-amber-50 text-amber-800 group-hover:bg-amber-100 transition-colors shrink-0">
                  <ChevronLeft size={18} />
                </span>
              </Link>
            )}
          </div>
        </section>
      </main>

      {/* FULL-SCREEN IMAGE LIGHTBOX */}
      <AnimatePresence>
        {selectedImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex flex-col items-center justify-center p-3 sm:p-6"
            onClick={() => setSelectedImage(null)}
          >
            <div
              className="w-full max-w-4xl flex items-center justify-between text-white mb-3 px-2 z-10"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="text-right">
                <h4 className="text-sm sm:text-base font-bold text-amber-300 font-urdu">{syed.name}</h4>
                <p className="text-xs text-slate-300 font-urdu">{syed.title}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedImage(null)}
                className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
                title="بند کریں (Close)"
              >
                <X size={22} />
              </button>
            </div>

            <div
              className="relative max-w-4xl max-h-[85vh] w-full flex items-center justify-center p-2 rounded-2xl bg-slate-950/60 border border-white/10 overflow-hidden shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <OptimizedImage
                src={selectedImage}
                alt={syed.name}
                width={1200}
                height={1500}
                className="max-h-[80vh] w-auto max-w-full object-contain rounded-xl shadow-2xl"
              />
            </div>

            <p className="text-xs text-slate-400 mt-2 font-urdu">
              بند کرنے کے لیے تصویر کے باہر کہیں بھی کلک کریں
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      <Footer />
    </div>
  );
}
