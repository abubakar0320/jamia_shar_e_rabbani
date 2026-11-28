'use client';

import React from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import OptimizedImage from '@/components/OptimizedImage';
import { MalePostureSvg } from '@/components/syed-zady/MalePostureSvg';
import { SYED_ZADY } from '@/data/syedZadyData';
import {
  Sparkles,
  Heart,
  Crown,
  ShieldCheck,
  ChevronLeft,
  MapPin,
  User,
} from 'lucide-react';
import Link from 'next/link';
import { motion } from 'framer-motion';

const THEMES = [
  {
    strip: 'bg-gradient-to-r from-emerald-500 to-teal-500',
    card: 'bg-gradient-to-br from-emerald-50/90 via-white to-teal-50/70 border-2 border-emerald-200 hover:border-emerald-400',
    badge: 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white border border-emerald-700',
    district: 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white',
    title: 'group-hover:text-emerald-800',
    foot: 'text-emerald-800 group-hover:text-amber-700',
  },
  {
    strip: 'bg-gradient-to-r from-amber-500 to-orange-500',
    card: 'bg-gradient-to-br from-amber-50/90 via-white to-orange-50/70 border-2 border-amber-200 hover:border-amber-400',
    badge: 'bg-gradient-to-r from-amber-500 to-orange-500 text-white border border-amber-600',
    district: 'bg-gradient-to-r from-amber-500 to-orange-500 text-white',
    title: 'group-hover:text-amber-800',
    foot: 'text-amber-800 group-hover:text-emerald-700',
  },
  {
    strip: 'bg-gradient-to-r from-indigo-500 to-blue-500',
    card: 'bg-gradient-to-br from-indigo-50/90 via-white to-blue-50/70 border-2 border-indigo-200 hover:border-indigo-400',
    badge: 'bg-gradient-to-r from-indigo-600 to-blue-600 text-white border border-indigo-700',
    district: 'bg-gradient-to-r from-indigo-600 to-blue-600 text-white',
    title: 'group-hover:text-indigo-800',
    foot: 'text-indigo-800 group-hover:text-amber-700',
  },
  {
    strip: 'bg-gradient-to-r from-rose-500 to-pink-500',
    card: 'bg-gradient-to-br from-rose-50/90 via-white to-pink-50/70 border-2 border-rose-200 hover:border-rose-400',
    badge: 'bg-gradient-to-r from-rose-600 to-pink-600 text-white border border-rose-700',
    district: 'bg-gradient-to-r from-rose-600 to-pink-600 text-white',
    title: 'group-hover:text-rose-800',
    foot: 'text-rose-800 group-hover:text-amber-700',
  },
  {
    strip: 'bg-gradient-to-r from-teal-500 to-cyan-500',
    card: 'bg-gradient-to-br from-teal-50/90 via-white to-cyan-50/70 border-2 border-teal-200 hover:border-teal-400',
    badge: 'bg-gradient-to-r from-teal-600 to-cyan-600 text-white border border-teal-700',
    district: 'bg-gradient-to-r from-teal-600 to-cyan-600 text-white',
    title: 'group-hover:text-teal-800',
    foot: 'text-teal-800 group-hover:text-amber-700',
  },
  {
    strip: 'bg-gradient-to-r from-purple-500 to-fuchsia-500',
    card: 'bg-gradient-to-br from-purple-50/90 via-white to-fuchsia-50/70 border-2 border-purple-200 hover:border-purple-400',
    badge: 'bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white border border-purple-700',
    district: 'bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white',
    title: 'group-hover:text-purple-800',
    foot: 'text-purple-800 group-hover:text-amber-700',
  },
  {
    strip: 'bg-gradient-to-r from-sky-500 to-blue-500',
    card: 'bg-gradient-to-br from-sky-50/90 via-white to-blue-50/70 border-2 border-sky-200 hover:border-sky-400',
    badge: 'bg-gradient-to-r from-sky-600 to-blue-600 text-white border border-sky-700',
    district: 'bg-gradient-to-r from-sky-600 to-blue-600 text-white',
    title: 'group-hover:text-sky-800',
    foot: 'text-sky-800 group-hover:text-amber-700',
  },
  {
    strip: 'bg-gradient-to-r from-green-500 to-lime-500',
    card: 'bg-gradient-to-br from-green-50/90 via-white to-lime-50/70 border-2 border-green-200 hover:border-green-400',
    badge: 'bg-gradient-to-r from-green-600 to-lime-600 text-white border border-green-700',
    district: 'bg-gradient-to-r from-green-600 to-lime-600 text-white',
    title: 'group-hover:text-green-800',
    foot: 'text-green-800 group-hover:text-amber-700',
  },
];

export default function SyedZadyPage() {
  return (
    <div
      className="min-h-screen flex flex-col bg-gradient-to-b from-emerald-50 via-amber-50/40 to-teal-50/50 font-urdu selection:bg-amber-100 selection:text-amber-950"
      dir="rtl"
    >
      <Header />

      <main className="flex-1 pb-16 sm:pb-24">
        {/* HERO SECTION */}
        <section className="bg-gradient-to-br from-emerald-950 via-teal-900 to-slate-950 border-b-4 border-amber-400 text-white pt-10 sm:pt-16 pb-16 sm:pb-24 relative overflow-hidden text-right">
          <div className="absolute inset-0 opacity-15 pointer-events-none">
            <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-emerald-500/20 blur-3xl" />
            <div className="absolute -bottom-24 -left-24 w-96 h-96 rounded-full bg-amber-500/20 blur-3xl" />
          </div>

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            {/* Breadcrumb */}
            <div className="flex items-center gap-2 text-xs sm:text-sm text-emerald-200 mb-5">
              <Link href="/" prefetch={false} className="hover:text-amber-300 transition-colors">
                ہوم
              </Link>
              <ChevronLeft size={14} />
              <span className="text-amber-400 font-bold">سید زادے و مشائخِ عظام</span>
            </div>

            {/* Top Badge */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-500/15 border border-amber-400/30 text-amber-300 text-xs sm:text-sm font-bold mb-4 shadow-sm backdrop-blur-xs">
              <Crown size={15} className="text-amber-400 shrink-0" />
              <span>سلالۂ ساداتِ کرام • آلِ رسول ﷺ • مشائخِ عظام</span>
            </div>

            {/* Heading */}
            <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black text-white leading-[1.6] mb-4">
              جامعہ شیرِ ربانی کے معزز <span className="text-amber-400">سید زادے</span> و مشائخِ عظام
            </h1>

            {/* Quranic Ayah */}
            <div className="max-w-4xl bg-amber-400/10 border border-amber-300/40 rounded-2xl p-4 sm:p-5 mb-6 backdrop-blur-xs">
              <p className="text-amber-200 text-base sm:text-lg font-bold leading-[2] mb-1">
                قُلْ لَّا أَسْأَلُكُمْ عَلَيْهِ أَجْرًا إِلَّا الْمَوَدَّةَ فِي الْقُرْبَىٰ
                <span className="text-xs text-amber-300/80 mr-2">(سورۃ الشوریٰ: ۲۳)</span>
              </p>
              <p className="text-emerald-100 text-xs sm:text-sm leading-[2.1]">
                فرما دیجئے: میں تم سے اس (تبلیغِ رسالت) پر کوئی اجرت نہیں مانگتا سوائے قرابت داروں (اہلِ بیت) کی محبت کے۔
              </p>
            </div>

            <p className="text-emerald-50 text-sm sm:text-base leading-[2.2] max-w-3xl">
              حضور سرورِ کونین ﷺ کی آلِ پاک، ساداتِ عظام اور مشائخِ کرام کے قدموں کی برکت سے جامعہ شیرِ ربانی مانانوالہ سرفراز ہے۔ مکمل تعارف اور اسناد دیکھنے کے لیے کسی بھی کارڈ پر کلک کریں۔
            </p>

            {/* Quick Stats Badges */}
            <div className="flex flex-wrap items-center gap-3 pt-6 border-t border-white/10 mt-6">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/10 text-xs sm:text-sm text-slate-200 border border-white/15">
                <Sparkles size={14} className="text-amber-400" />
                <span>۱۶ معزز ساداتِ کرام کا تعارف</span>
              </div>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/10 text-xs sm:text-sm text-slate-200 border border-white/15">
                <ShieldCheck size={14} className="text-emerald-400" />
                <span>مستند نسبتیں و سلاسلِ طریقت</span>
              </div>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/10 text-xs sm:text-sm text-slate-200 border border-white/15">
                <Heart size={14} className="text-rose-400" />
                <span>محبت و تکریمِ آلِ رسول ﷺ</span>
              </div>
            </div>
          </div>
        </section>

        {/* COMPACT 4-COLUMN GALLERY (1-2 MOBILE, 4 DESKTOP) */}
        <section className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 -mt-8 sm:-mt-12 relative z-20">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {SYED_ZADY.map((syed, index) => {
              const theme = THEMES[index % THEMES.length];
              return (
                <motion.article
                  key={syed.id}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: (index % 4) * 0.04, duration: 0.3 }}
                  className={`relative shadow-md hover:shadow-xl rounded-2xl overflow-hidden transition-all duration-300 group flex flex-col ${theme.card}`}
                >
                  <div className={`h-1.5 w-full ${theme.strip}`} />
                  <Link
                    href={`/syed-zady/${syed.id}`}
                    prefetch={false}
                    className="flex flex-col flex-1 h-full"
                  >
                    {/* 4:5 Portrait Frame matching real photos & posture SVG */}
                    <div className="relative w-full aspect-[4/5] bg-slate-950 overflow-hidden shrink-0">
                      {syed.image ? (
                        <>
                          <OptimizedImage
                            src={syed.image}
                            alt=""
                            fill
                            className="object-cover blur-xl opacity-35 scale-110 pointer-events-none"
                            aria-hidden
                          />
                          <OptimizedImage
                            src={syed.image}
                            alt={syed.name}
                            fill
                            preload={index === 1}
                            loading={index < 4 ? 'eager' : 'lazy'}
                            fetchPriority={index === 1 ? 'high' : 'auto'}
                            sizes="(max-width: 640px) 92vw, (max-width: 1024px) 46vw, 290px"
                            className="object-contain p-1.5 z-10 drop-shadow-md group-hover:scale-103 transition-transform duration-300"
                          />
                        </>
                      ) : (
                        <MalePostureSvg idSuffix={syed.id} label={syed.name} />
                      )}

                      {/* Floating Badge Pill */}
                      <div className="absolute top-2.5 right-2.5 left-2.5 flex items-center justify-between gap-1.5 z-20 pointer-events-none">
                        <span className={`text-[10px] sm:text-[11px] font-bold px-2.5 py-0.5 rounded-lg shadow-md leading-normal ${theme.badge}`}>
                          {syed.badge}
                        </span>
                      </div>
                    </div>

                    {/* Compact Info Body */}
                    <div className="p-4 flex flex-col justify-between flex-1 text-right">
                      <div>
                        <h2 className={`text-sm sm:text-base font-black text-slate-900 leading-[1.7] transition-colors line-clamp-2 mb-0.5 ${theme.title}`}>
                          {syed.name}
                        </h2>

                        <p
                          className="text-[11px] font-sans font-semibold text-slate-600 mb-2.5 text-right truncate"
                          dir="ltr"
                        >
                          {syed.nameEnglish}
                        </p>

                        {/* 2-line Father & District summary */}
                        <div className="space-y-1 text-[11px] sm:text-xs text-slate-700">
                          <div className="flex items-start gap-1.5">
                            <User size={13} className="text-amber-700 mt-0.5 shrink-0" />
                            <span className="truncate">
                              <span className="font-bold text-slate-900">والد: </span>
                              {syed.fatherName}
                            </span>
                          </div>
                          <div className="flex items-start gap-1.5">
                            <MapPin size={13} className="text-emerald-700 mt-0.5 shrink-0" />
                            <span className="truncate">{syed.district}</span>
                          </div>
                        </div>
                      </div>

                      {/* Footer Action Strip */}
                      <div className={`pt-2.5 mt-3 border-t border-slate-200/70 flex items-center justify-between text-xs font-bold transition-colors ${theme.foot}`}>
                        <span>تفصیلات دیکھیں</span>
                        <ChevronLeft size={15} className="group-hover:-translate-x-1 transition-transform" />
                      </div>
                    </div>
                  </Link>
                </motion.article>
              );
            })}
          </div>
        </section>

        {/* BOTTOM CALL TO ACTION */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12 sm:mt-16 text-right">
          <div className="bg-gradient-to-r from-amber-50 via-emerald-50 to-amber-50 border-2 border-amber-300/80 rounded-3xl p-6 sm:p-10 shadow-md">
            <div className="flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="space-y-2 max-w-2xl">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-100 text-amber-900 text-xs font-bold border border-amber-300">
                  <Crown size={14} />
                  <span>تکریم و محبتِ آلِ رسول ﷺ</span>
                </div>
                <h3 className="text-lg sm:text-2xl font-black text-slate-900 leading-[1.7]">
                  ساداتِ کرام کی دعائیں جامعہ شیرِ ربانی کا عظیم سرمایہ ہیں
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-[2.1]">
                  جامعہ شیرِ ربانی مانانوالہ ساداتِ عظام، مشائخِ طریقت اور علمائے حق کے زیرِ سایہ نسلِ نو کی علمی و روحانی تربیت میں ہمہ وقت مصروفِ عمل ہے۔
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <Link
                  href="/gallery"
                  prefetch={false}
                  className="px-5 py-3 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs sm:text-sm shadow-md transition-colors"
                >
                  تصویری گیلری دیکھیں
                </Link>
                <Link
                  href="/contact"
                  prefetch={false}
                  className="px-5 py-3 rounded-xl bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 font-bold text-xs sm:text-sm shadow-xs transition-colors"
                >
                  جامعہ سے رابطہ کریں
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
