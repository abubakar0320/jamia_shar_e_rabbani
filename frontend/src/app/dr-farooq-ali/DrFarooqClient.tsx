'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  ArrowUp,
  Award,
  BookOpen,
  BookOpenCheck,
  Briefcase,
  Building2,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Copy,
  Crown,
  Download,
  ExternalLink,
  FileText,
  Globe,
  GraduationCap,
  History,
  Mail,
  MapPin,
  Maximize2,
  MessageCircle,
  Minimize2,
  Phone,
  Quote,
  ScrollText,
  ShieldCheck,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import OptimizedImage from '@/components/OptimizedImage';
import {
  DR_FAROOQ_ARTICLES,
  DR_FAROOQ_EDUCATION,
  DR_FAROOQ_JOURNEY,
  DR_FAROOQ_LEADERSHIP,
  DR_FAROOQ_PROFILE,
  DR_FAROOQ_STATS,
  type DrFarooqEducationItem,
  type DrFarooqPublishedArticle,
} from '@/data/drFarooqAliData';

type EducationFilter =
  | 'تمام'
  | DrFarooqEducationItem['category'];

type JournalFilter = 'All' | 'CJSSR' | 'JIBAS';

const EDUCATION_CATEGORIES: EducationFilter[] = [
  'تمام',
  'یونیورسٹی ڈگری',
  'دینی اسناد و درسِ نظامی',
  'ٹیچر ایجوکیشن',
  'بنیادی و فنی تعلیم',
];

const HERO_STAT_THEMES = [
  'bg-amber-400/15 border-amber-300/40 text-amber-300',
  'bg-cyan-400/15 border-cyan-300/40 text-cyan-300',
  'bg-emerald-400/15 border-emerald-300/40 text-emerald-300',
  'bg-fuchsia-400/15 border-fuchsia-300/40 text-fuchsia-200',
];

const EDU_CARD_THEMES = [
  {
    topBar: 'bg-gradient-to-r from-purple-600 to-fuchsia-600',
    card: 'bg-gradient-to-br from-purple-50/90 via-white to-fuchsia-50/70 border-2 border-purple-200 hover:border-purple-400',
    badge: 'bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white',
    inst: 'text-purple-900',
    highlight: 'text-purple-800 bg-purple-100/80 border-purple-200',
  },
  {
    topBar: 'bg-gradient-to-r from-indigo-600 to-blue-600',
    card: 'bg-gradient-to-br from-indigo-50/90 via-white to-blue-50/70 border-2 border-indigo-200 hover:border-indigo-400',
    badge: 'bg-gradient-to-r from-indigo-600 to-blue-600 text-white',
    inst: 'text-indigo-900',
    highlight: 'text-indigo-800 bg-indigo-100/80 border-indigo-200',
  },
  {
    topBar: 'bg-gradient-to-r from-emerald-600 to-teal-600',
    card: 'bg-gradient-to-br from-emerald-50/90 via-white to-teal-50/70 border-2 border-emerald-200 hover:border-emerald-400',
    badge: 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white',
    inst: 'text-emerald-900',
    highlight: 'text-emerald-800 bg-emerald-100/80 border-emerald-200',
  },
  {
    topBar: 'bg-gradient-to-r from-amber-500 to-orange-600',
    card: 'bg-gradient-to-br from-amber-50/90 via-white to-orange-50/70 border-2 border-amber-200 hover:border-amber-400',
    badge: 'bg-gradient-to-r from-amber-500 to-orange-600 text-white',
    inst: 'text-amber-900',
    highlight: 'text-amber-900 bg-amber-100/80 border-amber-200',
  },
  {
    topBar: 'bg-gradient-to-r from-sky-600 to-cyan-600',
    card: 'bg-gradient-to-br from-sky-50/90 via-white to-cyan-50/70 border-2 border-sky-200 hover:border-sky-400',
    badge: 'bg-gradient-to-r from-sky-600 to-cyan-600 text-white',
    inst: 'text-sky-900',
    highlight: 'text-sky-800 bg-sky-100/80 border-sky-200',
  },
  {
    topBar: 'bg-gradient-to-r from-rose-600 to-pink-600',
    card: 'bg-gradient-to-br from-rose-50/90 via-white to-pink-50/70 border-2 border-rose-200 hover:border-rose-400',
    badge: 'bg-gradient-to-r from-rose-600 to-pink-600 text-white',
    inst: 'text-rose-900',
    highlight: 'text-rose-800 bg-rose-100/80 border-rose-200',
  },
];

const ARTICLE_THEMES = [
  {
    topBar: 'bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500',
    activeTab:
      'bg-gradient-to-br from-emerald-600 via-teal-600 to-cyan-700 text-white border-emerald-300 shadow-lg ring-2 ring-emerald-400/50',
    inactiveTab:
      'bg-gradient-to-br from-emerald-50/90 via-white to-teal-50/70 text-slate-800 border-emerald-200 hover:border-emerald-400 hover:shadow-md',
    card: 'bg-gradient-to-br from-emerald-50/90 via-white to-teal-50/70 border-2 border-emerald-200 hover:border-emerald-400',
    badge: 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white',
    pill: 'bg-emerald-100/90 text-emerald-900 border-emerald-200',
    accentText: 'text-emerald-800',
    button:
      'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white',
  },
  {
    topBar: 'bg-gradient-to-r from-indigo-500 via-blue-500 to-violet-500',
    activeTab:
      'bg-gradient-to-br from-indigo-600 via-blue-600 to-violet-700 text-white border-indigo-300 shadow-lg ring-2 ring-indigo-400/50',
    inactiveTab:
      'bg-gradient-to-br from-indigo-50/90 via-white to-blue-50/70 text-slate-800 border-indigo-200 hover:border-indigo-400 hover:shadow-md',
    card: 'bg-gradient-to-br from-indigo-50/90 via-white to-blue-50/70 border-2 border-indigo-200 hover:border-indigo-400',
    badge: 'bg-gradient-to-r from-indigo-600 to-blue-600 text-white',
    pill: 'bg-indigo-100/90 text-indigo-900 border-indigo-200',
    accentText: 'text-indigo-800',
    button:
      'bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 text-white',
  },
  {
    topBar: 'bg-gradient-to-r from-amber-500 via-orange-500 to-yellow-500',
    activeTab:
      'bg-gradient-to-br from-amber-500 via-orange-600 to-rose-600 text-white border-amber-300 shadow-lg ring-2 ring-amber-400/50',
    inactiveTab:
      'bg-gradient-to-br from-amber-50/90 via-white to-orange-50/70 text-slate-800 border-amber-200 hover:border-amber-400 hover:shadow-md',
    card: 'bg-gradient-to-br from-amber-50/90 via-white to-orange-50/70 border-2 border-amber-200 hover:border-amber-400',
    badge: 'bg-gradient-to-r from-amber-500 to-orange-600 text-white',
    pill: 'bg-amber-100/90 text-amber-950 border-amber-200',
    accentText: 'text-amber-900',
    button:
      'bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-white',
  },
  {
    topBar: 'bg-gradient-to-r from-rose-500 via-fuchsia-500 to-purple-500',
    activeTab:
      'bg-gradient-to-br from-rose-600 via-fuchsia-600 to-purple-700 text-white border-rose-300 shadow-lg ring-2 ring-rose-400/50',
    inactiveTab:
      'bg-gradient-to-br from-rose-50/90 via-white to-fuchsia-50/70 text-slate-800 border-rose-200 hover:border-rose-400 hover:shadow-md',
    card: 'bg-gradient-to-br from-rose-50/90 via-white to-fuchsia-50/70 border-2 border-rose-200 hover:border-rose-400',
    badge: 'bg-gradient-to-r from-rose-600 to-fuchsia-600 text-white',
    pill: 'bg-rose-100/90 text-rose-900 border-rose-200',
    accentText: 'text-rose-800',
    button:
      'bg-gradient-to-r from-rose-600 to-fuchsia-600 hover:from-rose-500 hover:to-fuchsia-500 text-white',
  },
];

function getArticleIndexBySlug(slug: string | null): number {
  if (!slug) return 0;
  const idx = DR_FAROOQ_ARTICLES.findIndex((item) => item.slug === slug);
  return idx >= 0 ? idx : 0;
}

export default function DrFarooqClient() {
  const searchParams = useSearchParams();
  const urlSlug = searchParams.get('article');

  const [lastUrlSlug, setLastUrlSlug] = useState<string | null>(urlSlug);
  const [activeIndex, setActiveIndex] = useState<number>(() =>
    getArticleIndexBySlug(urlSlug)
  );
  const [loadedPdfPath, setLoadedPdfPath] = useState<string | null>(null);
  const [showDetails, setShowDetails] = useState<boolean>(false);
  const [expandedHeight, setExpandedHeight] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [eduFilter, setEduFilter] = useState<EducationFilter>('تمام');
  const [journalFilter, setJournalFilter] = useState<JournalFilter>('All');

  const readerRef = useRef<HTMLElement | null>(null);

  if (urlSlug !== lastUrlSlug) {
    setLastUrlSlug(urlSlug);
    if (urlSlug) {
      setActiveIndex(getArticleIndexBySlug(urlSlug));
    }
  }

  const activeArticle: DrFarooqPublishedArticle =
    DR_FAROOQ_ARTICLES[activeIndex] ?? DR_FAROOQ_ARTICLES[0];
  const activeTheme = ARTICLE_THEMES[activeIndex % ARTICLE_THEMES.length];
  const isPdfLoading = loadedPdfPath !== activeArticle.pdfPath;

  const filteredEducation = useMemo(() => {
    if (eduFilter === 'تمام') return DR_FAROOQ_EDUCATION;
    return DR_FAROOQ_EDUCATION.filter((item) => item.category === eduFilter);
  }, [eduFilter]);

  const filteredArticles = useMemo(() => {
    if (journalFilter === 'All') return DR_FAROOQ_ARTICLES;
    return DR_FAROOQ_ARTICLES.filter(
      (article) => article.journalShort === journalFilter
    );
  }, [journalFilter]);

  useEffect(() => {
    if (!isFullscreen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsFullscreen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isFullscreen]);

  const selectArticle = (index: number, scrollToReader = false) => {
    const safeIdx =
      ((index % DR_FAROOQ_ARTICLES.length) + DR_FAROOQ_ARTICLES.length) %
      DR_FAROOQ_ARTICLES.length;
    setActiveIndex(safeIdx);
    const nextSlug = DR_FAROOQ_ARTICLES[safeIdx].slug;

    if (typeof window !== 'undefined') {
      const nextUrl = `/dr-farooq-ali?article=${encodeURIComponent(nextSlug)}#articles-reader`;
      window.history.replaceState(null, '', nextUrl);
    }

    if (scrollToReader && readerRef.current) {
      readerRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleCopyCitation = async (article: DrFarooqPublishedArticle) => {
    try {
      await navigator.clipboard.writeText(article.citationApa);
      setCopiedId(article.id);
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === article.id ? null : prev));
      }, 2400);
    } catch {
      setCopiedId(null);
    }
  };

  const pdfViewerSrc = `${activeArticle.pdfPath}#toolbar=1&navpanes=0&view=FitH`;

  return (
    <div
      className="flex flex-col min-h-screen bg-gradient-to-b from-emerald-50/70 via-white to-indigo-50/50 font-urdu text-slate-900 selection:bg-emerald-100 selection:text-emerald-950"
      dir="rtl"
    >
      <Header />

      <main className="flex-1">
        {/* 1. ROYAL VICE CHANCELLOR HERO SECTION */}
        <section className="relative overflow-hidden bg-gradient-to-br from-emerald-950 via-teal-900 to-indigo-950 text-white py-8 sm:py-14 lg:py-16 border-b-4 border-amber-400">
          <div
            className="absolute inset-0 pointer-events-none opacity-60"
            style={{
              backgroundImage:
                'radial-gradient(circle at 20% 20%, rgba(251, 191, 36, 0.24), transparent 44%), radial-gradient(circle at 82% 72%, rgba(34, 211, 238, 0.22), transparent 46%), radial-gradient(circle at 52% 45%, rgba(16, 185, 129, 0.18), transparent 50%)',
            }}
          />

          <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 relative z-10">
            {/* Breadcrumb + ORCID */}
            <div className="flex flex-wrap items-center justify-between gap-2 mb-5 text-xs">
              <div className="flex items-center gap-1.5 text-teal-200">
                <Link href="/" className="hover:text-amber-300 transition-colors">
                  ہوم
                </Link>
                <ChevronLeft className="w-3.5 h-3.5" />
                <Link
                  href="/faculty"
                  className="hover:text-amber-300 transition-colors"
                >
                  قیادت و اساتذہ کرام
                </Link>
                <ChevronLeft className="w-3.5 h-3.5" />
                <span className="text-amber-300 font-bold">
                  ڈاکٹر فاروق علی (وائس چانسلر)
                </span>
              </div>

              <a
                href={DR_FAROOQ_PROFILE.orcidUrl}
                target="_blank"
                rel="noopener noreferrer"
                dir="ltr"
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 hover:bg-white/20 border border-emerald-300/40 text-[11px] sm:text-xs font-sans font-semibold text-emerald-200 transition-colors"
              >
                <Globe className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                <span>ORCID: {DR_FAROOQ_PROFILE.orcidId}</span>
                <ExternalLink className="w-3 h-3 shrink-0" />
              </a>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-center">
              {/* Right Column (Portrait in RTL — sits gracefully on the side) */}
              <div className="lg:col-span-4 order-1 lg:order-2">
                <div className="max-w-[280px] sm:max-w-[330px] lg:max-w-full mx-auto bg-gradient-to-br from-amber-400/35 via-teal-400/20 to-indigo-500/30 border-2 border-amber-300/50 rounded-3xl p-3 sm:p-4 backdrop-blur-md shadow-2xl">
                  <div className="relative w-full aspect-[4/5] rounded-2xl overflow-hidden bg-slate-950 border border-white/40 shadow-inner flex items-center justify-center">
                    <OptimizedImage
                      src={DR_FAROOQ_PROFILE.vcPortrait}
                      alt=""
                      fill
                      className="object-cover blur-xl opacity-35 scale-110 pointer-events-none"
                      aria-hidden
                    />
                    <OptimizedImage
                      src={DR_FAROOQ_PROFILE.vcPortrait}
                      alt={DR_FAROOQ_PROFILE.urduName}
                      fill
                      priority
                      section="faculty"
                      sizes="(max-width: 1024px) 80vw, 380px"
                      className="object-contain p-1.5 z-10"
                    />
                    <div className="absolute bottom-2.5 right-2.5 left-2.5 z-20 bg-gradient-to-r from-slate-950/92 via-emerald-950/92 to-indigo-950/92 backdrop-blur-md text-white rounded-xl p-2.5 sm:p-3 border border-amber-300/45 text-right">
                      <span className="text-[10px] sm:text-xs font-bold text-amber-300 block">
                        موجودہ سپریم علمی عہدہ
                      </span>
                      <span className="text-xs sm:text-sm font-black text-white block leading-snug mt-0.5">
                        وائس چانسلر و پرنسپل • جامعہ شیرِ ربانی
                      </span>
                      <span className="text-[10px] sm:text-[11px] text-cyan-200 inline-flex items-center gap-1 mt-1">
                        <MapPin className="w-3 h-3 shrink-0 text-amber-300" />
                        مانانوالہ، ضلع شیخوپورہ و لاہور
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Left Column (Identity, Titles, Summary, CTAs, Stats) */}
              <div className="lg:col-span-8 order-2 lg:order-1 space-y-4 sm:space-y-5 text-right">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-gradient-to-r from-amber-400 to-orange-400 text-slate-950 text-xs sm:text-sm font-black shadow-md">
                    <Crown className="w-4 h-4 shrink-0" />
                    <span>وائس چانسلر، پرنسپل و ڈینِ فیکلٹی — جامعہ شیرِ ربانی</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 border border-cyan-300/40 text-cyan-100 text-xs font-bold">
                    <GraduationCap className="w-3.5 h-3.5 text-amber-300" />
                    <span>اسسٹنٹ پروفیسر NCBA&amp;E لاہور</span>
                  </span>
                </div>

                <div>
                  <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black text-white leading-[1.65] sm:leading-[1.7]">
                    {DR_FAROOQ_PROFILE.urduName}
                  </h1>
                  <p
                    dir="ltr"
                    className="text-xs sm:text-base font-sans font-bold text-amber-300 mt-1 text-right"
                  >
                    {DR_FAROOQ_PROFILE.englishName}
                  </p>
                </div>

                <p className="text-xs sm:text-sm md:text-base font-bold text-cyan-100 leading-[2.1]">
                  {DR_FAROOQ_PROFILE.subtitleUrdu}
                </p>

                <p className="text-xs sm:text-sm md:text-base text-slate-200 leading-[2.2] max-w-3xl">
                  {DR_FAROOQ_PROFILE.bioSummaryUrdu}
                </p>

                {/* Primary Jump & Action Buttons */}
                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  <a
                    href="#articles-reader"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 via-yellow-400 to-orange-400 hover:from-amber-300 hover:to-orange-300 text-slate-950 font-black text-xs sm:text-sm shadow-lg transition-all"
                  >
                    <BookOpenCheck className="w-4 h-4 shrink-0" />
                    <span>تحقیقی مقالات و PDF ریڈر کھولیں (۴ مقالات)</span>
                  </a>

                  <a
                    href="#education-institutions"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white border border-white/30 font-bold text-xs sm:text-sm transition-all"
                  >
                    <GraduationCap className="w-4 h-4 text-amber-300 shrink-0" />
                    <span>مکمل تعلیمی ادارے و اسناد (۱۱)</span>
                  </a>

                  <a
                    href="#journey-to-vc"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500/25 hover:bg-emerald-500/35 text-emerald-100 border border-emerald-300/40 font-bold text-xs sm:text-sm transition-all"
                  >
                    <History className="w-4 h-4 text-emerald-300 shrink-0" />
                    <span>وائس چانسلر تک کا سفر</span>
                  </a>
                </div>

                {/* Direct Contact Badges */}
                <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
                  <a
                    href={DR_FAROOQ_PROFILE.phoneHref}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-300/35 text-emerald-100 font-semibold transition-colors"
                  >
                    <Phone className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                    <span dir="ltr" className="font-sans">
                      {DR_FAROOQ_PROFILE.phoneDisplay}
                    </span>
                  </a>
                  <a
                    href={DR_FAROOQ_PROFILE.whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-teal-500/20 hover:bg-teal-500/30 border border-teal-300/35 text-teal-100 font-semibold transition-colors"
                  >
                    <MessageCircle className="w-3.5 h-3.5 text-teal-300 shrink-0" />
                    <span>واٹس ایپ رابطہ</span>
                  </a>
                  <a
                    href={`mailto:${DR_FAROOQ_PROFILE.email}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-500/20 hover:bg-indigo-500/30 border border-indigo-300/35 text-indigo-100 font-semibold transition-colors"
                  >
                    <Mail className="w-3.5 h-3.5 text-indigo-300 shrink-0" />
                    <span dir="ltr" className="font-sans">
                      {DR_FAROOQ_PROFILE.email}
                    </span>
                  </a>
                </div>

                {/* 4 Jewel Highlight Tiles */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3 pt-4 border-t border-white/15">
                  {DR_FAROOQ_STATS.map((stat, idx) => (
                    <div
                      key={stat.label}
                      className={`rounded-xl border px-3 py-2.5 backdrop-blur-xs shadow-sm ${
                        HERO_STAT_THEMES[idx % HERO_STAT_THEMES.length]
                      }`}
                    >
                      <span className="block font-sans text-base sm:text-xl font-black">
                        {stat.value}
                      </span>
                      <span className="block text-[10px] sm:text-xs text-white/95 mt-0.5 leading-relaxed">
                        {stat.label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* STICKY QUICK IN-PAGE SECTION NAV */}
        <nav
          aria-label="صفحہ کے حصے"
          className="bg-white/95 backdrop-blur-md border-b border-slate-200 sticky top-0 z-30 shadow-xs"
        >
          <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-2.5 flex items-center gap-2 overflow-x-auto scrollbar-none">
            {[
              { href: '#articles-reader', label: '۴ تحقیقی مقالات و PDF ریڈر', badge: 'آن لائن پڑھیں', accent: 'bg-gradient-to-r from-amber-500 to-orange-500 text-white' },
              { href: '#journey-to-vc', label: 'طلبِ علم سے وائس چانسلر تک کا سفر', badge: '۵ مراحل', accent: 'bg-emerald-50 text-emerald-900 border border-emerald-200 hover:bg-emerald-100' },
              { href: '#education-institutions', label: 'کہاں کہاں سے تعلیم حاصل کی؟', badge: '۱۱ اسناد', accent: 'bg-indigo-50 text-indigo-900 border border-indigo-200 hover:bg-indigo-100' },
              { href: '#vc-leadership', label: 'عہدۂ وائس چانسلر و تدریسی خدمات', badge: '۴ مناصب', accent: 'bg-purple-50 text-purple-900 border border-purple-200 hover:bg-purple-100' },
            ].map((item) => (
              <a
                key={item.href}
                href={item.href}
                className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 transition-all ${item.accent}`}
              >
                <span>{item.label}</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-black/10 font-sans font-bold">
                  {item.badge}
                </span>
              </a>
            ))}
          </div>
        </nav>

        {/* 2. CHRONOLOGICAL JOURNEY: FROM STUDENT TO VICE CHANCELLOR */}
        <section
          id="journey-to-vc"
          className="py-12 sm:py-16 bg-gradient-to-br from-emerald-50/80 via-white to-teal-50/70 border-b border-emerald-200 scroll-mt-20"
        >
          <div className="max-w-6xl mx-auto px-3 sm:px-6 lg:px-8">
            <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-12">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold px-4 py-1.5 rounded-full bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-sm mb-3">
                <History className="w-4 h-4" />
                <span>علمی، تدریسی اور قیادتی ارتقاء (۱۹۹۹ء تا حال)</span>
              </span>
              <h2 className="text-2xl sm:text-4xl font-black text-slate-900 leading-[1.75]">
                حصولِ علم سے جامعہ شیرِ ربانی کے وائس چانسلر تک کا بابرکت سفر
              </h2>
              <p className="text-xs sm:text-base text-slate-600 mt-2 leading-[2.1]">
                دینی مدارس میں حفظِ قرآن اور درسِ نظامی سے لے کر یونیورسٹی کی اعلیٰ ترین پی ایچ ڈی ڈگری، ۱۷ سالہ تدریس اور جامعہ شیرِ ربانی کی سپریم وائس چانسلر شپ سنبھالنے تک کی مکمل داستان۔
              </p>
            </div>

            <div className="relative border-r-2 border-emerald-300 pr-5 sm:pr-8 space-y-6 sm:space-y-8">
              {DR_FAROOQ_JOURNEY.map((stage, idx) => {
                const isFinalVc = idx === DR_FAROOQ_JOURNEY.length - 1;
                return (
                  <div key={stage.step} className="relative">
                    {/* Timeline Node */}
                    <div
                      className={`absolute -right-[31px] sm:-right-[45px] top-4 w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center font-black text-xs sm:text-sm shadow-md border-2 ${
                        isFinalVc
                          ? 'bg-gradient-to-br from-amber-400 to-orange-500 text-slate-950 border-amber-200'
                          : 'bg-gradient-to-br from-emerald-600 to-teal-600 text-white border-white'
                      }`}
                    >
                      {stage.step}
                    </div>

                    <div
                      className={`rounded-2xl sm:rounded-3xl p-4 sm:p-7 shadow-md transition-all ${
                        isFinalVc
                          ? 'bg-gradient-to-br from-emerald-950 via-teal-950 to-indigo-950 text-white border-2 border-amber-400/70 shadow-xl'
                          : 'bg-white border-2 border-emerald-200/80 hover:border-emerald-400 text-slate-900'
                      }`}
                    >
                      <div className="flex flex-wrap items-center gap-2 mb-2.5">
                        <span
                          className={`px-3 py-0.5 rounded-full text-xs font-black ${
                            isFinalVc
                              ? 'bg-amber-400 text-slate-950'
                              : 'bg-emerald-800 text-white'
                          }`}
                        >
                          {stage.period}
                        </span>
                        <span
                          className={`px-3 py-0.5 rounded-full text-xs font-bold border ${
                            isFinalVc
                              ? 'bg-white/10 text-amber-200 border-amber-300/40'
                              : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          }`}
                        >
                          {stage.badge}
                        </span>
                      </div>

                      <h3
                        className={`text-lg sm:text-2xl font-black leading-[1.7] mb-2 ${
                          isFinalVc ? 'text-white' : 'text-slate-950'
                        }`}
                      >
                        {stage.title}
                      </h3>

                      <p
                        className={`text-xs sm:text-base leading-[2.2] mb-4 ${
                          isFinalVc ? 'text-emerald-100/95' : 'text-slate-700'
                        }`}
                      >
                        {stage.summary}
                      </p>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        {stage.highlights.map((hl) => (
                          <div
                            key={hl}
                            className={`flex items-start gap-2 rounded-xl px-3 py-2 text-xs sm:text-sm font-semibold border ${
                              isFinalVc
                                ? 'bg-white/10 border-amber-300/30 text-amber-100'
                                : 'bg-emerald-50/70 border-emerald-200/70 text-slate-800'
                            }`}
                          >
                            <CheckCircle2
                              className={`w-4 h-4 mt-1 shrink-0 ${
                                isFinalVc ? 'text-amber-300' : 'text-emerald-600'
                              }`}
                            />
                            <span className="leading-[1.9]">{hl}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 3. COMPLETE EDUCATIONAL INSTITUTIONS & QUALIFICATIONS ("کاہاں کہاں سے تعلیم حاصل کی") */}
        <section
          id="education-institutions"
          className="py-12 sm:py-16 bg-gradient-to-br from-amber-50/85 via-orange-50/40 to-rose-50/60 border-b border-amber-200 scroll-mt-20"
        >
          <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-7 sm:mb-9">
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold px-3.5 py-1 rounded-full bg-gradient-to-r from-amber-600 to-orange-600 text-white shadow-sm mb-2.5">
                  <GraduationCap className="w-4 h-4" />
                  <span>مصدقہ تعلیمی ریکارڈ اور جامعات و مدارس</span>
                </span>
                <h2 className="text-2xl sm:text-4xl font-black text-slate-900 leading-[1.7]">
                  ڈاکٹر فاروق علی نے کہاں کہاں سے تعلیم حاصل کی؟
                </h2>
                <p className="text-xs sm:text-base text-slate-700 mt-1 leading-[2.1]">
                  ملک کی ممتاز یونیورسٹیوں، تعلیمی بورڈز اور معروف دینی جامعات سے حاصل کردہ تمام ۱۱ مصدقہ ڈگریاں، اسناد اور کورسز کی مکمل تفصیل۔
                </p>
              </div>

              {/* Filter Tabs */}
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                {EDUCATION_CATEGORIES.map((category) => {
                  const count =
                    category === 'تمام'
                      ? DR_FAROOQ_EDUCATION.length
                      : DR_FAROOQ_EDUCATION.filter(
                          (item) => item.category === category
                        ).length;
                  const active = eduFilter === category;
                  return (
                    <button
                      key={category}
                      type="button"
                      onClick={() => setEduFilter(category)}
                      className={`px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                        active
                          ? 'bg-gradient-to-r from-amber-600 to-orange-600 text-white shadow-md'
                          : 'bg-white border-2 border-amber-200 text-amber-950 hover:border-amber-400 hover:bg-amber-50'
                      }`}
                    >
                      {category} ({count})
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Ph.D. Dissertation Spotlight */}
            <div className="mb-8 rounded-2xl sm:rounded-3xl bg-gradient-to-br from-purple-950 via-fuchsia-950 to-rose-950 text-white p-5 sm:p-8 border-2 border-amber-400/55 shadow-xl">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="space-y-2 max-w-4xl">
                  <span className="inline-flex items-center gap-1.5 text-xs font-black px-3.5 py-1 rounded-full bg-amber-400 text-slate-950">
                    <ScrollText className="w-3.5 h-3.5" />
                    <span>پی ایچ ڈی ڈاکٹریٹ کا تحقیقی مقالہ (GCUF)</span>
                  </span>
                  <h3 className="text-xl sm:text-3xl font-black text-white leading-[1.75]">
                    &ldquo;مستدرک حاکم کی روایاتِ سیرت (تحقیقی مطالعہ)&rdquo;
                  </h3>
                  <p className="text-xs sm:text-sm text-amber-200 font-bold">
                    گورنمنٹ کالج یونیورسٹی فیصل آباد (GCUF) • سیشن ۲۰۱۴–۲۰۱۷ء (نتیجہ: ۱۰ نومبر ۲۰۲۰ء) • CGPA 3.28 / 4.00
                  </p>
                  <p className="text-xs sm:text-sm text-purple-100/95 leading-[2.15]">
                    امام ابو عبد اللہ الحاکم النیشاپوری کی معروف کتاب &ldquo;المستدرک علی الصحیحین&rdquo; میں موجود سیرتِ طیبہ ﷺ کی روایات کا اسناد، متن، تخریج اور محدثین کی تنقید (بالخصوص امام ذہبی کی تلخیص) کی روشنی میں جامع تحقیقی و تنقیدی مطالعہ۔
                  </p>
                </div>
                <div className="rounded-2xl bg-white/10 border border-amber-300/40 p-4 text-center shrink-0 min-w-[200px]">
                  <span className="text-xs font-bold text-amber-300 block">
                    اعلیٰ ترین علمی سند
                  </span>
                  <span className="font-sans text-2xl font-black text-white block mt-1">
                    Ph.D. Islamic Studies
                  </span>
                  <span className="text-xs text-pink-200 block mt-1">
                    HEC تسلیم شدہ ڈاکٹریٹ
                  </span>
                </div>
              </div>
            </div>

            {/* Education Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
              {filteredEducation.map((edu, idx) => {
                const theme = EDU_CARD_THEMES[idx % EDU_CARD_THEMES.length];
                return (
                  <article
                    key={edu.id}
                    className={`relative overflow-hidden rounded-2xl sm:rounded-3xl p-4 sm:p-6 pt-5 sm:pt-7 shadow-sm hover:shadow-xl transition-all flex flex-col justify-between ${theme.card}`}
                  >
                    <div
                      className={`absolute top-0 inset-x-0 h-2 ${theme.topBar}`}
                    />
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-1.5 mb-2.5">
                        <span
                          className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full shadow-2xs ${theme.badge}`}
                        >
                          {edu.category}
                        </span>
                        <span className="text-[11px] font-bold text-slate-600">
                          {edu.periodUrdu}
                        </span>
                      </div>

                      <h3 className="text-base sm:text-lg font-black text-slate-950 leading-[1.75]">
                        {edu.degreeUrdu}
                      </h3>
                      <p
                        dir="ltr"
                        className="text-[11px] font-sans font-semibold text-slate-500 text-right mt-0.5 mb-2.5"
                      >
                        {edu.degreeEnglish}
                      </p>

                      {/* Institution Box */}
                      <div className="rounded-xl bg-white/90 border border-slate-200/80 p-3 mb-3 space-y-1">
                        <div className="flex items-start gap-1.5">
                          <Building2 className="w-4 h-4 text-emerald-700 mt-1 shrink-0" />
                          <div>
                            <p
                              className={`text-xs sm:text-sm font-black leading-[1.85] ${theme.inst}`}
                            >
                              {edu.institutionUrdu}
                            </p>
                            <p className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                              <MapPin className="w-3 h-3 shrink-0" />
                              <span>{edu.locationUrdu}</span>
                            </p>
                          </div>
                        </div>
                      </div>

                      {edu.thesisUrdu && (
                        <div className="rounded-xl bg-amber-50 border border-amber-200 px-3 py-2 mb-3 text-xs">
                          <span className="font-black text-amber-900 block">
                            تحقیقی مقالہ:
                          </span>
                          <span className="text-slate-800 font-semibold leading-[1.9]">
                            {edu.thesisUrdu}
                          </span>
                        </div>
                      )}

                      {edu.detailsUrdu && edu.detailsUrdu.length > 0 && (
                        <ul className="space-y-1 mb-3 text-xs text-slate-700">
                          {edu.detailsUrdu.map((pt) => (
                            <li key={pt} className="flex items-start gap-1.5">
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 mt-1 shrink-0" />
                              <span className="leading-[1.9]">{pt}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>

                    <div className="pt-3 border-t border-slate-200/80 space-y-1.5">
                      <p className="text-xs font-black text-slate-900">
                        نتیجہ / اسکور: {edu.scoreUrdu}
                      </p>
                      <p
                        className={`text-[11px] font-bold px-2.5 py-1.5 rounded-lg border leading-[1.8] ${theme.highlight}`}
                      >
                        {edu.highlightUrdu}
                      </p>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* 4. VICE CHANCELLOR MANDATE & ACADEMIC APPOINTMENTS */}
        <section
          id="vc-leadership"
          className="py-12 sm:py-16 bg-gradient-to-br from-indigo-50/85 via-white to-sky-50/75 border-b border-indigo-200 scroll-mt-20"
        >
          <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
            <div className="text-center max-w-3xl mx-auto mb-8 sm:mb-10">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold px-3.5 py-1 rounded-full bg-gradient-to-r from-indigo-600 to-blue-600 text-white shadow-sm mb-2.5">
                <Briefcase className="w-4 h-4" />
                <span>تدریسی و انتظامی مناصب اور وائس چانسلر کی ذمہ داریاں</span>
              </span>
              <h2 className="text-2xl sm:text-4xl font-black text-slate-900 leading-[1.75]">
                جامعہ شیرِ ربانی میں وائس چانسلر کا منصب اور علمی خدمات
              </h2>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-6">
              {DR_FAROOQ_LEADERSHIP.map((role) => (
                <article
                  key={role.id}
                  className={`relative overflow-hidden rounded-2xl sm:rounded-3xl p-5 sm:p-7 shadow-lg transition-all flex flex-col justify-between ${
                    role.isPrimaryVc
                      ? 'lg:col-span-2 bg-gradient-to-br from-emerald-950 via-teal-900 to-indigo-950 text-white border-2 border-amber-400/65 shadow-2xl'
                      : 'bg-white border-2 border-indigo-200 hover:border-indigo-400 text-slate-900'
                  }`}
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                      <span
                        className={`inline-flex items-center gap-1.5 text-xs font-black px-3 py-1 rounded-full ${
                          role.isPrimaryVc
                            ? 'bg-gradient-to-r from-amber-400 to-orange-400 text-slate-950'
                            : role.status === 'موجودہ منصب'
                              ? 'bg-gradient-to-r from-indigo-600 to-blue-600 text-white'
                              : 'bg-slate-800 text-white'
                        }`}
                      >
                        {role.isPrimaryVc ? (
                          <Crown className="w-3.5 h-3.5" />
                        ) : (
                          <ShieldCheck className="w-3.5 h-3.5" />
                        )}
                        <span>{role.status}</span>
                      </span>
                      <span
                        className={`text-xs font-bold px-3 py-1 rounded-full border ${
                          role.isPrimaryVc
                            ? 'bg-white/10 text-amber-200 border-amber-300/40'
                            : 'bg-indigo-50 text-indigo-900 border-indigo-200'
                        }`}
                      >
                        {role.periodUrdu}
                      </span>
                    </div>

                    <h3
                      className={`text-lg sm:text-2xl font-black leading-[1.7] mb-1 ${
                        role.isPrimaryVc ? 'text-white' : 'text-slate-950'
                      }`}
                    >
                      {role.roleUrdu}
                    </h3>
                    <p
                      className={`text-sm sm:text-base font-bold mb-1 ${
                        role.isPrimaryVc ? 'text-amber-300' : 'text-indigo-800'
                      }`}
                    >
                      {role.institutionUrdu}
                    </p>
                    <p
                      className={`text-xs mb-3 flex items-center gap-1 ${
                        role.isPrimaryVc ? 'text-cyan-200' : 'text-slate-500'
                      }`}
                    >
                      <MapPin className="w-3.5 h-3.5 shrink-0" />
                      <span>{role.locationUrdu}</span>
                    </p>

                    <p
                      className={`text-xs sm:text-base leading-[2.2] mb-4 ${
                        role.isPrimaryVc ? 'text-emerald-100/95' : 'text-slate-700'
                      }`}
                    >
                      {role.summaryUrdu}
                    </p>

                    <div
                      className={`grid grid-cols-1 ${
                        role.isPrimaryVc ? 'md:grid-cols-3' : ''
                      } gap-2.5`}
                    >
                      {role.pointsUrdu.map((pt) => (
                        <div
                          key={pt}
                          className={`flex items-start gap-2 rounded-xl p-3 text-xs sm:text-sm font-semibold border ${
                            role.isPrimaryVc
                              ? 'bg-white/10 border-white/20 text-white'
                              : 'bg-indigo-50/60 border-indigo-100 text-slate-800'
                          }`}
                        >
                          <CheckCircle2
                            className={`w-4 h-4 mt-1 shrink-0 ${
                              role.isPrimaryVc ? 'text-amber-300' : 'text-indigo-600'
                            }`}
                          />
                          <span className="leading-[1.95]">{pt}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 5. PUBLISHED RESEARCH ARTICLES & LIVE INLINE PDF READER (SAME AS DR. FAROOQ PORTFOLIO) */}
        <section
          id="articles-reader"
          ref={readerRef}
          className="py-12 sm:py-16 bg-gradient-to-b from-teal-50/80 via-white to-emerald-50/70 border-b border-teal-200 scroll-mt-20"
        >
          <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
            {/* Section Heading */}
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6 sm:mb-8">
              <div className="max-w-3xl">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold px-4 py-1.5 rounded-full bg-gradient-to-r from-emerald-700 via-teal-700 to-indigo-700 text-white shadow-sm mb-2.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                  <span>شائع شدہ تحقیقی مقالات • براہِ راست آن لائن PDF ریڈر</span>
                </span>
                <h2 className="text-2xl sm:text-4xl font-black text-slate-950 leading-[1.7]">
                  ڈاکٹر فاروق علی کے شائع شدہ تحقیقی مقالات (مکمل PDF پڑھیں)
                </h2>
                <p className="text-xs sm:text-base text-slate-700 mt-1 leading-[2.1]">
                  کسی بھی تحقیقی مقالے پر کلک کریں اور مکمل اصل جرنل PDF بغیر ڈاؤن لوڈ کیے براہِ راست یہیں صفحہ پر پڑھیں — شائع شدہ{' '}
                  <strong className="text-emerald-800">CJSSR (۲۰۲۵ء)</strong> اور{' '}
                  <strong className="text-amber-800">
                    HEC Y-Category JIBAS (۲۰۲۲ء)
                  </strong>
                  ۔
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs font-bold shrink-0">
                <span className="px-3 py-1.5 rounded-xl bg-emerald-100 text-emerald-950 border border-emerald-300">
                  ۲ مقالات • CJSSR 2025
                </span>
                <span className="px-3 py-1.5 rounded-xl bg-amber-100 text-amber-950 border border-amber-300">
                  ۲ مقالات • JIBAS (HEC Y)
                </span>
                <span className="px-3 py-1.5 rounded-xl bg-indigo-100 text-indigo-950 border border-indigo-300">
                  ۸۴ کل صفحات
                </span>
              </div>
            </div>

            {/* 4-Article Quick Switcher Bar */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3 mb-5">
              {DR_FAROOQ_ARTICLES.map((article, idx) => {
                const theme = ARTICLE_THEMES[idx % ARTICLE_THEMES.length];
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={article.id}
                    type="button"
                    onClick={() => selectArticle(idx)}
                    className={`text-right rounded-2xl border-2 p-3 sm:p-4 transition-all cursor-pointer flex flex-col justify-between min-w-0 ${
                      isActive ? theme.activeTab : theme.inactiveTab
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-1.5 mb-2">
                        <span
                          dir="ltr"
                          className={`inline-flex items-center gap-1 font-sans text-[10px] sm:text-[11px] font-bold px-2 py-0.5 rounded-full ${
                            isActive
                              ? 'bg-white/20 text-white'
                              : 'bg-slate-900/10 text-slate-700'
                          }`}
                        >
                          <span>#{idx + 1}</span>
                          <span>•</span>
                          <span>
                            {article.journalShort} {article.year}
                          </span>
                        </span>
                        {isActive && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-300 text-slate-950 shrink-0">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-700 animate-pulse" />
                            اوپن
                          </span>
                        )}
                      </div>

                      <p
                        className={`text-xs sm:text-sm font-black leading-[1.85] line-clamp-2 ${
                          isActive ? 'text-white' : 'text-slate-900'
                        }`}
                      >
                        {article.shortLabelUrdu}
                      </p>
                      <p
                        dir="ltr"
                        className={`text-[10px] sm:text-[11px] font-sans font-semibold mt-1 truncate text-right ${
                          isActive ? 'text-white/85' : 'text-slate-500'
                        }`}
                      >
                        {article.shortLabelEn}
                      </p>
                    </div>

                    <div
                      className={`flex items-center justify-between gap-1 mt-2.5 pt-2 border-t text-[10px] sm:text-[11px] font-bold ${
                        isActive
                          ? 'border-white/20 text-amber-200'
                          : 'border-slate-200 text-slate-500'
                      }`}
                    >
                      <span>{article.publishedDateUrdu}</span>
                      <span>{article.pageCount} صفحات</span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* LIVE INLINE PDF READER CONSOLE */}
            <div className="rounded-2xl sm:rounded-3xl bg-white border-2 border-teal-300 shadow-2xl overflow-hidden">
              <div className={`h-2 w-full ${activeTheme.topBar}`} />

              {/* Active Paper Header + Controls Bar */}
              <div className="bg-gradient-to-r from-slate-50 via-white to-teal-50/50 border-b border-slate-200 p-4 sm:p-6 space-y-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 text-[11px] sm:text-xs font-bold px-3 py-1 rounded-full shadow-2xs ${activeTheme.badge}`}
                    >
                      <BookOpenCheck className="w-3.5 h-3.5 shrink-0" />
                      <span>
                        مقالہ {activeIndex + 1} از {DR_FAROOQ_ARTICLES.length} •{' '}
                        {activeArticle.journalShort}
                      </span>
                    </span>
                    <span
                      dir="ltr"
                      className="text-[11px] font-sans font-bold px-2.5 py-1 rounded-full bg-slate-100 text-slate-800 border border-slate-200"
                    >
                      {activeArticle.volumeIssue} • {activeArticle.pages}
                    </span>
                    <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-amber-100 text-amber-950 border border-amber-200">
                      {activeArticle.publishedDateUrdu} ({activeArticle.pageCount}{' '}
                      صفحات)
                    </span>
                    <span className="hidden sm:inline-flex text-[11px] font-bold px-2.5 py-1 rounded-full bg-teal-50 text-teal-900 border border-teal-200">
                      {activeArticle.recognitionUrdu}
                    </span>
                  </div>

                  {/* Prev / Next Article */}
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => selectArticle(activeIndex - 1)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white hover:bg-slate-100 border border-slate-300 text-slate-800 text-xs font-bold cursor-pointer transition-colors"
                    >
                      <ChevronRight className="w-3.5 h-3.5" />
                      <span>پچھلا</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => selectArticle(activeIndex + 1)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white hover:bg-slate-100 border border-slate-300 text-slate-800 text-xs font-bold cursor-pointer transition-colors"
                    >
                      <span>اگلا</span>
                      <ChevronLeft className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Urdu + English Titles */}
                <div className="space-y-1.5">
                  <h3 className="text-base sm:text-2xl font-black text-emerald-950 leading-[1.9] bg-emerald-50/75 border border-emerald-200/80 rounded-xl px-4 py-2.5">
                    {activeArticle.urduTitle}
                  </h3>
                  <p
                    dir="ltr"
                    className="text-xs sm:text-base font-sans font-bold text-slate-800 leading-snug text-right"
                  >
                    {activeArticle.title}
                  </p>
                </div>

                {/* Authors + Action Controls */}
                <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3 pt-1">
                  <div className="flex flex-wrap items-center gap-1.5 text-xs">
                    <span className="inline-flex items-center gap-1 font-bold text-slate-600">
                      <Users className="w-3.5 h-3.5 text-teal-700" />
                      <span>مصنفین:</span>
                    </span>
                    {activeArticle.authors.map((author) => (
                      <span
                        key={author.name}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border ${
                          author.isPrimaryProfile
                            ? 'bg-gradient-to-r from-emerald-100 to-teal-100 text-emerald-950 border-emerald-300'
                            : 'bg-slate-100 text-slate-700 border-slate-200'
                        }`}
                        title={author.affiliation}
                      >
                        {author.name}
                      </span>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                    <button
                      type="button"
                      onClick={() => setShowDetails((prev) => !prev)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 border border-slate-300 text-xs font-bold cursor-pointer transition-colors"
                    >
                      <FileText className="w-3.5 h-3.5 text-teal-700" />
                      <span>
                        {showDetails ? 'خلاصہ بند کریں' : 'خلاصہ و تفصیلات'}
                      </span>
                      {showDetails ? (
                        <ChevronUp className="w-3.5 h-3.5" />
                      ) : (
                        <ChevronDown className="w-3.5 h-3.5" />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleCopyCitation(activeArticle)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-900 border border-indigo-200 text-xs font-bold cursor-pointer transition-colors"
                    >
                      {copiedId === activeArticle.id ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                          <span className="text-emerald-700">حوالہ کاپی ہو گیا</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5 text-indigo-600" />
                          <span>APA حوالہ کاپی</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => setExpandedHeight((prev) => !prev)}
                      className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-950 border border-amber-300 text-xs font-bold cursor-pointer transition-colors"
                    >
                      {expandedHeight ? (
                        <>
                          <Minimize2 className="w-3.5 h-3.5 text-amber-700" />
                          <span>نارمل سائز</span>
                        </>
                      ) : (
                        <>
                          <Maximize2 className="w-3.5 h-3.5 text-amber-700" />
                          <span>بڑا ریڈر</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => setIsFullscreen(true)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-slate-900 to-indigo-900 hover:from-slate-800 hover:to-indigo-800 text-white text-xs font-bold shadow-sm cursor-pointer transition-all"
                    >
                      <Maximize2 className="w-3.5 h-3.5 text-amber-300" />
                      <span>فل اسکرین</span>
                    </button>

                    <a
                      href={activeArticle.pdfPath}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-teal-50 hover:bg-teal-100 text-teal-900 border border-teal-300 text-xs font-bold transition-colors"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>نیا ٹیب</span>
                    </a>

                    <a
                      href={activeArticle.pdfPath}
                      download={activeArticle.downloadFileName}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-amber-400 to-orange-400 hover:from-amber-300 hover:to-orange-300 text-slate-950 text-xs font-black shadow-sm transition-all"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>ڈاؤن لوڈ ({activeArticle.fileSizeLabel})</span>
                    </a>
                  </div>
                </div>

                {/* Collapsible Urdu & English Abstract + Citation Drawer */}
                {showDetails && (
                  <div className="mt-2 rounded-2xl bg-gradient-to-br from-slate-50 via-teal-50/40 to-indigo-50/40 border border-teal-200 p-4 sm:p-5 space-y-4">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                      <div className="lg:col-span-8 space-y-3">
                        <div>
                          <h4 className="text-xs font-black text-teal-900 mb-1">
                            اردو خلاصہ (Summary)
                          </h4>
                          <p className="text-xs sm:text-sm text-slate-700 leading-[2.15]">
                            {activeArticle.abstractUrdu}
                          </p>
                        </div>
                        <div className="pt-2 border-t border-teal-100">
                          <h4 className="text-xs font-sans font-bold text-slate-600 mb-1 text-left" dir="ltr">
                            English Abstract
                          </h4>
                          <p
                            dir="ltr"
                            className="text-xs sm:text-sm font-sans text-slate-700 leading-relaxed text-left"
                          >
                            {activeArticle.abstractEn}
                          </p>
                        </div>
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {activeArticle.keywords.map((kw) => (
                            <span
                              key={kw}
                              className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${activeTheme.pill}`}
                            >
                              {kw}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="lg:col-span-4 space-y-3 bg-white/95 rounded-xl border border-slate-200 p-4 text-xs">
                        <div>
                          <span className="font-black text-slate-900 block mb-1">
                            اشاعتی تفصیلات
                          </span>
                          <p
                            dir="ltr"
                            className="font-sans text-slate-700 font-semibold leading-snug text-right"
                          >
                            {activeArticle.journal}
                          </p>
                          <p className="text-slate-600 mt-1">
                            {activeArticle.volumeIssue} ({activeArticle.pages})
                          </p>
                          {activeArticle.issn && (
                            <p
                              dir="ltr"
                              className="font-sans text-teal-800 font-bold mt-1 text-right"
                            >
                              {activeArticle.issn}
                            </p>
                          )}
                          <p className="text-slate-600 mt-1">
                            زبان: {activeArticle.languageUrdu}
                          </p>
                        </div>

                        <div className="pt-2.5 border-t border-slate-200">
                          <span className="font-black text-slate-900 inline-flex items-center gap-1 mb-1">
                            <Quote className="w-3.5 h-3.5 text-amber-600" />
                            <span>APA حوالہ (Citation)</span>
                          </span>
                          <p
                            dir="ltr"
                            className="text-[11px] font-sans text-slate-600 leading-relaxed text-left"
                          >
                            {activeArticle.citationApa}
                          </p>
                        </div>

                        {activeArticle.externalUrl && (
                          <a
                            href={activeArticle.externalUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 hover:text-emerald-900 pt-1"
                          >
                            <span>اصل جرنل ریکارڈ دیکھیں</span>
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* LIVE EMBEDDED PDF VIEWPORT */}
              <div
                className={`relative w-full bg-slate-900 transition-all duration-300 ${
                  expandedHeight
                    ? 'h-[86vh] sm:h-[92vh] min-h-[620px]'
                    : 'h-[72vh] sm:h-[82vh] min-h-[540px]'
                }`}
              >
                {isPdfLoading && (
                  <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-slate-900/90 text-white gap-3 pointer-events-none px-4 text-center">
                    <div className="w-11 h-11 rounded-full border-4 border-amber-400/30 border-t-amber-400 animate-spin" />
                    <div>
                      <p className="text-base font-black text-amber-300">
                        تحقیقی مقالہ کی PDF لوڈ ہو رہی ہے...
                      </p>
                      <p className="text-xs text-slate-300 mt-1">
                        {activeArticle.shortLabelUrdu} ({activeArticle.pageCount}{' '}
                        صفحات • {activeArticle.fileSizeLabel})
                      </p>
                    </div>
                  </div>
                )}

                <iframe
                  key={activeArticle.pdfPath}
                  src={pdfViewerSrc}
                  title={`PDF Reader: ${activeArticle.title}`}
                  className="w-full h-full border-0 bg-white"
                  onLoad={() => setLoadedPdfPath(activeArticle.pdfPath)}
                />
              </div>

              {/* Bottom Reader Status & Mobile Native PDF Helper Bar */}
              <div className="bg-gradient-to-r from-slate-950 via-teal-950 to-indigo-950 text-slate-200 px-4 sm:px-5 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs">
                <div className="flex items-center gap-2 min-w-0">
                  <BookOpen className="w-4 h-4 text-amber-300 shrink-0" />
                  <span className="truncate">
                    <strong className="text-white">آن لائن مطالعہ:</strong>{' '}
                    {activeArticle.shortLabelUrdu} • {activeArticle.publishedDateUrdu}{' '}
                    • {activeArticle.pageCount} صفحات
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <a
                    href={activeArticle.pdfPath}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/25 hover:bg-emerald-500/35 border border-emerald-300/40 text-emerald-100 font-bold transition-colors"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>موبائل پر فل اسکرین PDF کھولیں</span>
                  </a>
                  <a
                    href={activeArticle.pdfPath}
                    download={activeArticle.downloadFileName}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-black transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>PDF محفوظ کریں</span>
                  </a>
                </div>
              </div>
            </div>

            {/* ALL 4 PUBLISHED RESEARCH PAPERS ARCHIVE CARDS */}
            <div className="mt-10 sm:mt-12">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
                <div>
                  <h3 className="text-xl sm:text-2xl font-black text-slate-900">
                    تمام شائع شدہ تحقیقی مقالات کی فہرست ({DR_FAROOQ_ARTICLES.length})
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 mt-1">
                    کسی بھی مقالے پر <strong>اوپر PDF ریڈر میں پڑھیں</strong> کلک کر کے فوری مطالعہ کریں۔
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {(
                    [
                      { key: 'All', label: `تمام مقالات (${DR_FAROOQ_ARTICLES.length})` },
                      {
                        key: 'CJSSR',
                        label: `CJSSR 2025 (${
                          DR_FAROOQ_ARTICLES.filter((a) => a.journalShort === 'CJSSR')
                            .length
                        })`,
                      },
                      {
                        key: 'JIBAS',
                        label: `JIBAS 2022 • HEC Y (${
                          DR_FAROOQ_ARTICLES.filter((a) => a.journalShort === 'JIBAS')
                            .length
                        })`,
                      },
                    ] as const
                  ).map((tab) => {
                    const active = journalFilter === tab.key;
                    return (
                      <button
                        key={tab.key}
                        type="button"
                        onClick={() => setJournalFilter(tab.key)}
                        className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                          active
                            ? 'bg-gradient-to-r from-emerald-700 via-teal-700 to-indigo-700 text-white shadow-md'
                            : 'bg-white border-2 border-slate-200 text-slate-700 hover:border-teal-400 hover:bg-teal-50/50'
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
                {filteredArticles.map((article) => {
                  const globalIndex = DR_FAROOQ_ARTICLES.findIndex(
                    (a) => a.id === article.id
                  );
                  const theme = ARTICLE_THEMES[globalIndex % ARTICLE_THEMES.length];
                  const isCurrentlyOpen = globalIndex === activeIndex;

                  return (
                    <article
                      key={article.id}
                      className={`relative overflow-hidden rounded-2xl sm:rounded-3xl p-4 sm:p-6 pt-5 sm:pt-7 shadow-md hover:shadow-xl transition-all flex flex-col justify-between ${
                        theme.card
                      } ${isCurrentlyOpen ? 'ring-2 ring-amber-400' : ''}`}
                    >
                      <div
                        className={`absolute top-0 inset-x-0 h-2 ${theme.topBar}`}
                      />

                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span
                              dir="ltr"
                              className={`text-[11px] font-sans font-bold px-2.5 py-1 rounded-full shadow-2xs ${theme.badge}`}
                            >
                              {article.journalShort} • {article.year}
                            </span>
                            <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-white/90 text-slate-800 border border-slate-200">
                              {article.categoryUrdu}
                            </span>
                          </div>

                          <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-700">
                            <Calendar className="w-3.5 h-3.5 text-amber-600" />
                            <span>
                              {article.publishedDateUrdu} • {article.pageCount}{' '}
                              صفحات
                            </span>
                          </span>
                        </div>

                        <h4 className="text-base sm:text-xl font-black text-slate-950 leading-[1.85] bg-white/85 border border-slate-200/80 rounded-xl px-3.5 py-2 mb-2.5">
                          {article.urduTitle}
                        </h4>

                        <p
                          dir="ltr"
                          className="text-xs sm:text-sm font-sans font-bold text-slate-800 leading-snug text-right mb-1.5"
                        >
                          {article.title}
                        </p>

                        <p
                          dir="ltr"
                          className={`text-[11px] sm:text-xs font-sans font-bold text-right ${theme.accentText}`}
                        >
                          {article.journal} • {article.volumeIssue} (
                          {article.pages})
                        </p>
                        <p className="text-xs text-slate-600 font-semibold mt-0.5 mb-3">
                          {article.recognitionUrdu}
                        </p>

                        <p className="text-xs sm:text-sm text-slate-700 leading-[2.15] mb-3.5">
                          {article.abstractUrdu}
                        </p>

                        <div className="flex flex-wrap gap-1.5 mb-4">
                          {article.keywords.map((kw) => (
                            <span
                              key={kw}
                              className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${theme.pill}`}
                            >
                              {kw}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="pt-3.5 border-t border-slate-200/80 flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => selectArticle(globalIndex, true)}
                          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-black shadow-sm cursor-pointer transition-all ${
                            isCurrentlyOpen
                              ? 'bg-slate-900 text-amber-300 hover:bg-slate-800'
                              : theme.button
                          }`}
                        >
                          {isCurrentlyOpen ? (
                            <>
                              <ArrowUp className="w-4 h-4" />
                              <span>اوپر اوپن ہے • ریڈر پر جائیں</span>
                            </>
                          ) : (
                            <>
                              <BookOpenCheck className="w-4 h-4" />
                              <span>اوپر PDF ریڈر میں پڑھیں</span>
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            selectArticle(globalIndex, false);
                            setIsFullscreen(true);
                          }}
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-900 border border-slate-300 text-xs font-bold cursor-pointer transition-colors"
                        >
                          <Maximize2 className="w-3.5 h-3.5" />
                          <span>فل اسکرین</span>
                        </button>

                        <a
                          href={article.pdfPath}
                          download={article.downloadFileName}
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white hover:bg-amber-50 text-slate-900 border border-amber-300 text-xs font-bold transition-colors"
                        >
                          <Download className="w-3.5 h-3.5 text-amber-700" />
                          <span>PDF ({article.fileSizeLabel})</span>
                        </a>

                        <button
                          type="button"
                          onClick={() => handleCopyCitation(article)}
                          className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-white hover:bg-indigo-50 text-indigo-900 border border-indigo-200 text-xs font-bold cursor-pointer transition-colors"
                        >
                          {copiedId === article.id ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                              <span className="text-emerald-700">کاپی ہو گیا</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span>حوالہ</span>
                            </>
                          )}
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* 6. CLOSING VICE CHANCELLOR CONTACT & JAMIA CTA */}
        <section className="py-12 sm:py-16 bg-gradient-to-br from-slate-50 via-emerald-50/40 to-indigo-50/50">
          <div className="max-w-5xl mx-auto px-3 sm:px-6 lg:px-8">
            <div className="rounded-3xl bg-gradient-to-r from-emerald-950 via-teal-900 to-indigo-950 text-white p-6 sm:p-10 shadow-2xl border-2 border-amber-400/55 text-center space-y-5">
              <span className="inline-flex items-center gap-1.5 px-4 py-1 rounded-full bg-amber-400/20 border border-amber-300/40 text-amber-200 text-xs font-bold">
                <Award className="w-4 h-4 text-amber-300" />
                <span>دفترِ وائس چانسلر • جامعہ شیرِ ربانی مانانوالہ</span>
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-white leading-[1.75]">
                علمی رہنمائی، داخلہ یا تحقیقی مشاورت کے لیے رابطہ فرمائیں
              </h2>
              <p className="text-xs sm:text-base text-teal-100/95 max-w-2xl mx-auto leading-[2.2]">
                جامعہ شیرِ ربانی کے تعلیمی پروگرامز (درسِ نظامی، حفظ، تجوید، تخصص)، تحقیقی مقالات کی رہنمائی یا علمی نشستوں کے لیے ڈاکٹر فاروق علی صاحب سے براہِ راست رابطہ کیا جا سکتا ہے۔
              </p>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <a
                  href={DR_FAROOQ_PROFILE.whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-white font-black text-xs sm:text-sm shadow-lg transition-all"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>واٹس ایپ: {DR_FAROOQ_PROFILE.phoneDisplay}</span>
                </a>
                <Link
                  href="/admissions"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-amber-400 to-orange-400 hover:from-amber-300 hover:to-orange-300 text-slate-950 font-black text-xs sm:text-sm shadow-lg transition-all"
                >
                  <span>جامعہ آن لائن داخلہ فارم</span>
                </Link>
                <Link
                  href="/faculty"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/15 hover:bg-white/25 border border-white/30 text-white font-bold text-xs sm:text-sm transition-all"
                >
                  <span>تمام فیکلٹی دیکھیں</span>
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />

      {/* FULL-SCREEN DISTRACTION-FREE PDF READER MODAL */}
      {isFullscreen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/95 backdrop-blur-md flex flex-col"
          role="dialog"
          aria-modal="true"
          aria-label={`Full screen PDF reader: ${activeArticle.title}`}
        >
          <div className="bg-gradient-to-r from-emerald-950 via-teal-950 to-indigo-950 border-b border-white/15 px-3 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-2 text-white">
            <div className="min-w-0 flex-1 pl-2 text-right">
              <span className="text-[10px] sm:text-xs font-bold text-amber-300 block">
                {activeArticle.journalShort} • {activeArticle.volumeIssue} •{' '}
                {activeArticle.publishedDateUrdu}
              </span>
              <h3 className="text-xs sm:text-base font-black text-white truncate">
                {activeArticle.urduTitle}
              </h3>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <div className="hidden md:flex items-center gap-1 ml-1" dir="ltr">
                {DR_FAROOQ_ARTICLES.map((art, idx) => (
                  <button
                    key={art.id}
                    type="button"
                    onClick={() => selectArticle(idx)}
                    className={`px-2.5 py-1 rounded-lg font-sans text-xs font-bold cursor-pointer transition-colors ${
                      idx === activeIndex
                        ? 'bg-amber-400 text-slate-950'
                        : 'bg-white/10 hover:bg-white/20 text-white'
                    }`}
                  >
                    #{idx + 1}
                  </button>
                ))}
              </div>

              <a
                href={activeArticle.pdfPath}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">نیا ٹیب</span>
              </a>

              <a
                href={activeArticle.pdfPath}
                download={activeArticle.downloadFileName}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">ڈاؤن لوڈ</span>
              </a>

              <button
                type="button"
                onClick={() => setIsFullscreen(false)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-rose-500/90 hover:bg-rose-500 text-white text-xs font-black cursor-pointer transition-colors"
                aria-label="بند کریں"
              >
                <X className="w-4 h-4" />
                <span>بند کریں</span>
              </button>
            </div>
          </div>

          <div className="flex-1 w-full bg-slate-900">
            <iframe
              key={`fullscreen-${activeArticle.pdfPath}`}
              src={pdfViewerSrc}
              title={`Full Screen PDF Reader: ${activeArticle.title}`}
              className="w-full h-full border-0 bg-white"
            />
          </div>
        </div>
      )}
    </div>
  );
}
