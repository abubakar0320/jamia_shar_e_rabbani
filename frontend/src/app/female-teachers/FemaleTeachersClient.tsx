'use client';

import React, { useMemo, useState } from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  BookOpen,
  Building2,
  ChevronLeft,
  Crown,
  GraduationCap,
  Layers,
  Phone,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';

type PostureTheme = 'amber' | 'emerald' | 'teal' | 'rose';

interface FemaleTeacherMember {
  id: number;
  nameUrdu: string;
  nameEnglish: string;
  roleUrdu: string;
  roleEnglish: string;
  tier: 'principal' | 'nazim' | 'teachers';
  postureTheme: PostureTheme;
  badge: string;
  badgeColor: string;
  department: string;
  responsibility: string;
}

const POSTURE_THEMES: Record<
  PostureTheme,
  {
    bgTop: string;
    bgMid: string;
    bgBottom: string;
    halo: string;
    archFill: string;
    archStart: string;
    archMid: string;
    archEnd: string;
    accent: string;
    veilTop: string;
    veilMid: string;
    veilEnd: string;
    foldStart: string;
    foldEnd: string;
    inner: string;
  }
> = {
  amber: {
    bgTop: '#78350f',
    bgMid: '#451a03',
    bgBottom: '#1c1917',
    halo: '#f59e0b',
    archFill: '#291509',
    archStart: '#fbbf24',
    archMid: '#fcd34d',
    archEnd: '#fbbf24',
    accent: '#fbbf24',
    veilTop: '#fffbeb',
    veilMid: '#fef3c7',
    veilEnd: '#e7e5e4',
    foldStart: '#d6d3d1',
    foldEnd: '#a8a29e',
    inner: '#1c1917',
  },
  emerald: {
    bgTop: '#065f46',
    bgMid: '#064e3b',
    bgBottom: '#0f172a',
    halo: '#10b981',
    archFill: '#022c22',
    archStart: '#34d399',
    archMid: '#6ee7b7',
    archEnd: '#34d399',
    accent: '#34d399',
    veilTop: '#f0fdf4',
    veilMid: '#d1fae5',
    veilEnd: '#cbd5e1',
    foldStart: '#a7f3d0',
    foldEnd: '#64748b',
    inner: '#0f172a',
  },
  teal: {
    bgTop: '#115e59',
    bgMid: '#134e4a',
    bgBottom: '#0f172a',
    halo: '#14b8a6',
    archFill: '#042f2e',
    archStart: '#2dd4bf',
    archMid: '#5eead4',
    archEnd: '#2dd4bf',
    accent: '#2dd4bf',
    veilTop: '#f0fdfa',
    veilMid: '#ccfbf1',
    veilEnd: '#cbd5e1',
    foldStart: '#99f6e4',
    foldEnd: '#64748b',
    inner: '#0f172a',
  },
  rose: {
    bgTop: '#881337',
    bgMid: '#4c0519',
    bgBottom: '#1c1917',
    halo: '#f43f5e',
    archFill: '#2b0613',
    archStart: '#fda4af',
    archMid: '#fb7185',
    archEnd: '#fda4af',
    accent: '#fda4af',
    veilTop: '#fff1f2',
    veilMid: '#ffe4e6',
    veilEnd: '#e2e8f0',
    foldStart: '#fecdd3',
    foldEnd: '#94a3b8',
    inner: '#1c1917',
  },
};

const CARD_ACCENTS: Record<
  PostureTheme,
  {
    borderHover: string;
    deptChip: string;
    titleHover: string;
    roleText: string;
    iconColor: string;
    phoneHover: string;
    ctaBtn: string;
  }
> = {
  amber: {
    borderHover: 'hover:border-amber-400',
    deptChip: 'border-amber-200 bg-amber-50 text-amber-900',
    titleHover: 'group-hover:text-amber-800',
    roleText: 'text-amber-800',
    iconColor: 'text-amber-700',
    phoneHover: 'hover:bg-amber-100 hover:text-amber-900',
    ctaBtn: 'bg-amber-700 hover:bg-amber-800',
  },
  emerald: {
    borderHover: 'hover:border-emerald-400',
    deptChip: 'border-emerald-200 bg-emerald-50 text-emerald-800',
    titleHover: 'group-hover:text-emerald-700',
    roleText: 'text-emerald-800',
    iconColor: 'text-emerald-700',
    phoneHover: 'hover:bg-emerald-100 hover:text-emerald-800',
    ctaBtn: 'bg-emerald-700 hover:bg-emerald-800',
  },
  teal: {
    borderHover: 'hover:border-teal-400',
    deptChip: 'border-teal-200 bg-teal-50 text-teal-800',
    titleHover: 'group-hover:text-teal-700',
    roleText: 'text-teal-800',
    iconColor: 'text-teal-700',
    phoneHover: 'hover:bg-teal-100 hover:text-teal-800',
    ctaBtn: 'bg-teal-700 hover:bg-teal-800',
  },
  rose: {
    borderHover: 'hover:border-rose-400',
    deptChip: 'border-rose-200 bg-rose-50 text-rose-900',
    titleHover: 'group-hover:text-rose-800',
    roleText: 'text-rose-800',
    iconColor: 'text-rose-700',
    phoneHover: 'hover:bg-rose-100 hover:text-rose-900',
    ctaBtn: 'bg-rose-700 hover:bg-rose-800',
  },
};

function FemalePostureSvg({ theme, label }: { theme: PostureTheme; label: string }) {
  const palette = POSTURE_THEMES[theme];
  const bgId = `bgGrad-${theme}`;
  const haloId = `haloGrad-${theme}`;
  const archId = `archGrad-${theme}`;
  const mainId = `hijabMain-${theme}`;
  const foldId = `hijabFold-${theme}`;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 320 400"
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label={label}
      className="w-full h-full object-cover"
    >
      <defs>
        <linearGradient id={bgId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={palette.bgTop} />
          <stop offset="55%" stopColor={palette.bgMid} />
          <stop offset="100%" stopColor={palette.bgBottom} />
        </linearGradient>
        <radialGradient id={haloId} cx="50%" cy="42%" r="48%">
          <stop offset="0%" stopColor={palette.halo} stopOpacity="0.24" />
          <stop offset="100%" stopColor={palette.bgBottom} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={archId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={palette.archStart} stopOpacity="0.6" />
          <stop offset="50%" stopColor={palette.archMid} stopOpacity="0.3" />
          <stop offset="100%" stopColor={palette.archEnd} stopOpacity="0.55" />
        </linearGradient>
        <linearGradient id={mainId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={palette.veilTop} />
          <stop offset="65%" stopColor={palette.veilMid} />
          <stop offset="100%" stopColor={palette.veilEnd} />
        </linearGradient>
        <linearGradient id={foldId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={palette.foldStart} />
          <stop offset="100%" stopColor={palette.foldEnd} />
        </linearGradient>
      </defs>

      <rect width="320" height="400" fill={`url(#${bgId})`} />
      <rect width="320" height="400" fill={`url(#${haloId})`} />

      <rect
        x="14"
        y="14"
        width="292"
        height="372"
        rx="18"
        fill="none"
        stroke={palette.accent}
        strokeOpacity="0.2"
        strokeWidth="1"
      />

      <path
        d="M 42 368 L 42 155 C 42 86, 110 56, 160 36 C 210 56, 278 86, 278 155 L 278 368 Z"
        fill={palette.archFill}
        fillOpacity="0.32"
        stroke={`url(#${archId})`}
        strokeWidth="1.75"
      />
      <path
        d="M 52 360 L 52 158 C 52 98, 114 68, 160 49 C 206 68, 268 98, 268 158 L 268 360"
        fill="none"
        stroke={palette.accent}
        strokeOpacity="0.25"
        strokeWidth="1"
      />

      <polygon points="160,22 165,29 160,36 155,29" fill={palette.accent} fillOpacity="0.5" />

      <g transform="translate(0, 10)">
        <path
          d="M 160 112 C 122 112, 98 140, 96 184 C 94 218, 84 252, 74 286 L 246 286 C 236 252, 226 218, 224 184 C 222 140, 198 112, 160 112 Z"
          fill={`url(#${foldId})`}
          opacity="0.9"
        />
        <path
          d="M 62 342 C 66 282, 98 250, 134 242 L 186 242 C 222 250, 254 282, 258 342 Z"
          fill={`url(#${mainId})`}
        />
        <path
          d="M 98 260 C 118 278, 138 286, 160 286 C 182 286, 202 278, 222 260 L 236 342 L 84 342 Z"
          fill={palette.foldStart}
          opacity="0.35"
        />
        <path
          d="M 160 116 C 128 116, 106 140, 106 176 C 106 212, 120 248, 160 272 C 200 248, 214 212, 214 176 C 214 140, 192 116, 160 116 Z"
          fill={`url(#${mainId})`}
        />
        <ellipse cx="160" cy="175" rx="33" ry="42" fill={palette.inner} fillOpacity="0.72" />
        <path
          d="M 127 175 C 127 148, 142 133, 160 133 C 178 133, 193 148, 193 175 C 193 160, 179 144, 160 144 C 141 144, 127 160, 127 175 Z"
          fill={palette.veilMid}
          opacity="0.9"
        />
        <path
          d="M 110 202 C 126 226, 148 238, 184 242 C 198 228, 208 214, 212 198 C 200 226, 178 254, 152 266 C 128 254, 114 230, 110 202 Z"
          fill={`url(#${foldId})`}
          opacity="0.92"
        />
      </g>

      <line x1="76" y1="366" x2="144" y2="366" stroke={palette.accent} strokeOpacity="0.4" strokeWidth="1" />
      <polygon points="160,360 166,366 160,372 154,366" fill={palette.accent} fillOpacity="0.5" />
      <line x1="176" y1="366" x2="244" y2="366" stroke={palette.accent} strokeOpacity="0.4" strokeWidth="1" />
    </svg>
  );
}

const FEMALE_TEACHERS: FemaleTeacherMember[] = [
  // --- TIER 1: PRINCIPAL (پرنسپل شعبہ بنات) ---
  {
    id: 1,
    nameUrdu: 'محترمہ نسرین اختر',
    nameEnglish: 'Mohtarma Nasreen Akhtar',
    roleUrdu: 'پرنسپل شعبہ بنات',
    roleEnglish: 'Principal Female',
    tier: 'principal',
    postureTheme: 'amber',
    badge: 'پرنسپل',
    badgeColor: 'bg-amber-100 text-amber-900 border-amber-300',
    department: 'دفترِ پرنسپل — شعبہ بنات، جامعہ شیرِ ربانی',
    responsibility:
      'شعبہ بنات کے تعلیمی و انتظامی امور کی مجموعی سربراہی، اساتذہ کی رہنمائی اور طالبات کے تربیتی معیار کی نگرانی۔',
  },

  // --- TIER 2: NAZIM-E-TALEEM & NAZIM-E-IMTIHANAT (ناظمِ تعلیمات و ناظمِ امتحانات) ---
  {
    id: 2,
    nameUrdu: 'معلمہ عائشہ',
    nameEnglish: 'Moalma Ayesha',
    roleUrdu: 'ناظمِ تعلیمات شعبہ بنات',
    roleEnglish: 'Nazim-e-Taleem Female',
    tier: 'nazim',
    postureTheme: 'emerald',
    badge: 'ناظمِ تعلیمات',
    badgeColor: 'bg-emerald-100 text-emerald-900 border-emerald-300',
    department: 'شعبہ نظامتِ تعلیمات — بنات، جامعہ شیرِ ربانی',
    responsibility:
      'نصابِ تعلیم کی ترتیب، تدریسی شیڈول، حاضری اور طالبات کی علمی کارکردگی کا روزانہ بنیادوں پر جائزہ۔',
  },
  {
    id: 3,
    nameUrdu: 'محترمہ زینب نوید',
    nameEnglish: 'Mohtarma Zainab Naveed',
    roleUrdu: 'ناظمِ امتحانات شعبہ بنات',
    roleEnglish: 'Nazim-e-Imtihanat Female',
    tier: 'nazim',
    postureTheme: 'teal',
    badge: 'ناظمِ امتحانات',
    badgeColor: 'bg-teal-100 text-teal-900 border-teal-300',
    department: 'شعبہ نظامتِ امتحانات — بنات، جامعہ شیرِ ربانی',
    responsibility:
      'سہ ماہی و سالانہ امتحانات کا انعقاد، پرچہ جات کی جانچ، نتائج کی تیاری اور امتحانی شفافیت کی نگرانی۔',
  },

  // --- TIER 3: FEMALE TEACHING FACULTY (معلمات و تدریسی فیکلٹی) ---
  {
    id: 4,
    nameUrdu: 'محترمہ نمرہ خالد',
    nameEnglish: 'Mohtarma Nimra Khalid',
    roleUrdu: 'معلمہ / استانی (شعبہ بنات)',
    roleEnglish: 'Teacher (Female Wing)',
    tier: 'teachers',
    postureTheme: 'rose',
    badge: 'معلمہ / ٹیچر',
    badgeColor: 'bg-rose-100 text-rose-900 border-rose-300',
    department: 'شعبہ بنات — جامعہ شیرِ ربانی',
    responsibility:
      'شعبہ بنات میں طالبات کی دینی تعلیم، درسی مضامین کی تدریس اور اخلاقی و عملی تربیت۔',
  },
  {
    id: 5,
    nameUrdu: 'محترمہ فضا کوثر',
    nameEnglish: 'Mohtarma Fiza Kosar',
    roleUrdu: 'معلمہ / استانی (شعبہ بنات)',
    roleEnglish: 'Teacher (Female Wing)',
    tier: 'teachers',
    postureTheme: 'rose',
    badge: 'معلمہ / ٹیچر',
    badgeColor: 'bg-rose-100 text-rose-900 border-rose-300',
    department: 'شعبہ بنات — جامعہ شیرِ ربانی',
    responsibility:
      'شعبہ بنات میں طالبات کی دینی تعلیم، درسی مضامین کی تدریس اور اخلاقی و عملی تربیت۔',
  },
  {
    id: 6,
    nameUrdu: 'محترمہ شمائلہ کلثوم',
    nameEnglish: 'Mohtarma Shamaila Kalsoom',
    roleUrdu: 'معلمہ / استانی (شعبہ بنات)',
    roleEnglish: 'Teacher (Female Wing)',
    tier: 'teachers',
    postureTheme: 'rose',
    badge: 'معلمہ / ٹیچر',
    badgeColor: 'bg-rose-100 text-rose-900 border-rose-300',
    department: 'شعبہ بنات — جامعہ شیرِ ربانی',
    responsibility:
      'شعبہ بنات میں طالبات کی دینی تعلیم، درسی مضامین کی تدریس اور اخلاقی و عملی تربیت۔',
  },
  {
    id: 7,
    nameUrdu: 'محترمہ اقراء مبین',
    nameEnglish: 'Mohtarma Iqra Mubeen',
    roleUrdu: 'معلمہ / استانی (شعبہ بنات)',
    roleEnglish: 'Teacher (Female Wing)',
    tier: 'teachers',
    postureTheme: 'rose',
    badge: 'معلمہ / ٹیچر',
    badgeColor: 'bg-rose-100 text-rose-900 border-rose-300',
    department: 'شعبہ بنات — جامعہ شیرِ ربانی',
    responsibility:
      'شعبہ بنات میں طالبات کی دینی تعلیم، درسی مضامین کی تدریس اور اخلاقی و عملی تربیت۔',
  },
  {
    id: 8,
    nameUrdu: 'محترمہ جنت انور',
    nameEnglish: 'Mohtarma Jannat Anwar',
    roleUrdu: 'معلمہ / استانی (شعبہ بنات)',
    roleEnglish: 'Teacher (Female Wing)',
    tier: 'teachers',
    postureTheme: 'rose',
    badge: 'معلمہ / ٹیچر',
    badgeColor: 'bg-rose-100 text-rose-900 border-rose-300',
    department: 'شعبہ بنات — جامعہ شیرِ ربانی',
    responsibility:
      'شعبہ بنات میں طالبات کی دینی تعلیم، درسی مضامین کی تدریس اور اخلاقی و عملی تربیت۔',
  },
  {
    id: 9,
    nameUrdu: 'محترمہ رمشہ نورین',
    nameEnglish: 'Mohtarma Rimsha Noreen',
    roleUrdu: 'معلمہ / استانی (شعبہ بنات)',
    roleEnglish: 'Teacher (Female Wing)',
    tier: 'teachers',
    postureTheme: 'rose',
    badge: 'معلمہ / ٹیچر',
    badgeColor: 'bg-rose-100 text-rose-900 border-rose-300',
    department: 'شعبہ بنات — جامعہ شیرِ ربانی',
    responsibility:
      'شعبہ بنات میں طالبات کی دینی تعلیم، درسی مضامین کی تدریس اور اخلاقی و عملی تربیت۔',
  },
  {
    id: 10,
    nameUrdu: 'محترمہ ندا عبدالرزاق',
    nameEnglish: 'Mohtarma Nida Abdul Razaq',
    roleUrdu: 'معلمہ / استانی (شعبہ بنات)',
    roleEnglish: 'Teacher (Female Wing)',
    tier: 'teachers',
    postureTheme: 'rose',
    badge: 'معلمہ / ٹیچر',
    badgeColor: 'bg-rose-100 text-rose-900 border-rose-300',
    department: 'شعبہ بنات — جامعہ شیرِ ربانی',
    responsibility:
      'شعبہ بنات میں طالبات کی دینی تعلیم، درسی مضامین کی تدریس اور اخلاقی و عملی تربیت۔',
  },
  {
    id: 11,
    nameUrdu: 'محترمہ لائبہ نوید',
    nameEnglish: 'Mohtarma Laiba Naveed',
    roleUrdu: 'معلمہ / استانی (شعبہ بنات)',
    roleEnglish: 'Teacher (Female Wing)',
    tier: 'teachers',
    postureTheme: 'rose',
    badge: 'معلمہ / ٹیچر',
    badgeColor: 'bg-rose-100 text-rose-900 border-rose-300',
    department: 'شعبہ بنات — جامعہ شیرِ ربانی',
    responsibility:
      'شعبہ بنات میں طالبات کی دینی تعلیم، درسی مضامین کی تدریس اور اخلاقی و عملی تربیت۔',
  },
  {
    id: 12,
    nameUrdu: 'محترمہ رامین نوید',
    nameEnglish: 'Mohtarma Rameen Naveed',
    roleUrdu: 'معلمہ / استانی (شعبہ بنات)',
    roleEnglish: 'Teacher (Female Wing)',
    tier: 'teachers',
    postureTheme: 'rose',
    badge: 'معلمہ / ٹیچر',
    badgeColor: 'bg-rose-100 text-rose-900 border-rose-300',
    department: 'شعبہ بنات — جامعہ شیرِ ربانی',
    responsibility:
      'شعبہ بنات میں طالبات کی دینی تعلیم، درسی مضامین کی تدریس اور اخلاقی و عملی تربیت۔',
  },
  {
    id: 13,
    nameUrdu: 'محترمہ درود فاطمہ',
    nameEnglish: 'Mohtarma Darood Fatima',
    roleUrdu: 'معلمہ / استانی (شعبہ بنات)',
    roleEnglish: 'Teacher (Female Wing)',
    tier: 'teachers',
    postureTheme: 'rose',
    badge: 'معلمہ / ٹیچر',
    badgeColor: 'bg-rose-100 text-rose-900 border-rose-300',
    department: 'شعبہ بنات — جامعہ شیرِ ربانی',
    responsibility:
      'شعبہ بنات میں طالبات کی دینی تعلیم، درسی مضامین کی تدریس اور اخلاقی و عملی تربیت۔',
  },
];

const TIERS_CONFIG = [
  {
    id: 'principal' as const,
    title: 'پرنسپل شعبہ بنات (Principal — Female Wing)',
    subtitle: 'شعبہ بنات کی سربراہ و پرنسپل، جامعہ شیرِ ربانی مانانوالہ',
    badge: 'پرنسپل شعبہ بنات',
    headerBg: 'bg-gradient-to-r from-amber-950 via-amber-900 to-amber-950 text-white',
    badgeBg: 'bg-amber-400 text-slate-950',
    icon: <Crown size={22} className="text-amber-300 shrink-0" />,
  },
  {
    id: 'nazim' as const,
    title: 'ناظمِ تعلیمات و ناظمِ امتحانات (Nazim-e-Taleem & Nazim-e-Imtihanat)',
    subtitle: 'شعبہ بنات کے تعلیمی نظام اور امتحانی شفافیت کی نگران قیادت',
    badge: 'نظماءِ شعبہ بنات',
    headerBg: 'bg-gradient-to-r from-emerald-950 via-emerald-900 to-teal-950 text-white',
    badgeBg: 'bg-emerald-400 text-slate-950',
    icon: <ShieldCheck size={22} className="text-emerald-300 shrink-0" />,
  },
  {
    id: 'teachers' as const,
    title: 'معلمات و تدریسی فیکلٹی (Female Teaching Faculty)',
    subtitle: 'طالبات کی دینی و عصری تعلیم، حفظ، تجوید و درسِ نظامی کی تدریس پر مامور معزز معلمات',
    badge: 'تدریسی اسٹاف',
    headerBg: 'bg-gradient-to-r from-rose-950 via-rose-900 to-slate-900 text-white',
    badgeBg: 'bg-rose-300 text-slate-950',
    icon: <BookOpen size={22} className="text-rose-300 shrink-0" />,
  },
];

export default function FemaleTeachersClient() {
  const [selectedTier, setSelectedTier] = useState<'all' | 'principal' | 'nazim' | 'teachers'>('all');

  const tierCounts = useMemo(() => {
    const principalCount = FEMALE_TEACHERS.filter((m) => m.tier === 'principal').length;
    const nazimCount = FEMALE_TEACHERS.filter((m) => m.tier === 'nazim').length;
    const teacherCount = FEMALE_TEACHERS.filter((m) => m.tier === 'teachers').length;
    return {
      all: FEMALE_TEACHERS.length,
      principal: principalCount,
      nazim: nazimCount,
      teachers: teacherCount,
    };
  }, []);

  return (
    <div
      className="flex flex-col min-h-screen bg-gradient-to-b from-rose-50/70 via-purple-50/40 to-amber-50/60 font-urdu selection:bg-rose-100 selection:text-rose-900"
      dir="rtl"
    >
      <Header />

      <main className="flex-1 bg-transparent text-slate-900">
        {/* --- 1. HERO SECTION (Deep Burgundy, Rose & Plum) --- */}
        <section className="relative pt-12 sm:pt-16 md:pt-20 pb-10 sm:pb-14 border-b-4 border-amber-400 bg-gradient-to-br from-rose-950 via-purple-900 to-fuchsia-950 text-white overflow-hidden text-right">
          <div className="absolute top-0 right-1/4 w-72 sm:w-96 h-72 sm:h-96 bg-pink-500/15 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-1/4 w-72 sm:w-96 h-72 sm:h-96 bg-amber-500/15 rounded-full blur-3xl pointer-events-none" />

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            {/* Breadcrumb */}
            <div className="flex items-center gap-2 text-xs sm:text-sm text-rose-200 mb-5">
              <Link href="/" prefetch={false} className="hover:text-amber-300 transition-colors">
                ہوم
              </Link>
              <ChevronLeft size={14} />
              <span className="text-amber-300 font-bold">معلمات (شعبہ بنات)</span>
            </div>

            <div className="max-w-4xl">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-400/20 border border-amber-300/45 text-amber-200 text-xs sm:text-sm font-bold mb-3 sm:mb-4 shadow-sm">
                <Sparkles size={14} className="text-amber-300 shrink-0" />
                <span>شعبہ بنات — جامعہ شیرِ ربانی مانانوالہ (Female Teachers &amp; Wing Leadership)</span>
              </div>

              <h1 className="text-2xl sm:text-4xl md:text-5xl font-black text-white leading-[1.7] mb-3 sm:mb-4">
                معلمات و انتظامی قیادت <span className="text-amber-300">(شعبہ بنات)</span>
              </h1>

              <p className="text-xs sm:text-base md:text-lg text-rose-100/95 leading-[2.1] max-w-3xl mb-6">
                جامعہ شیرِ ربانی مانانوالہ کے شعبہ بنات میں طالبات کی دینی تعلیم، قرآن و سنت کی فہم اور پاکیزہ اخلاقی تربیت کے لیے مامور پرنسپل، نظماء اور معزز معلمات کا تعارف۔
              </p>

              {/* Quick Stats Badges */}
              <div className="flex flex-wrap items-center gap-3 pt-5 border-t border-white/15">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-amber-400/20 text-xs sm:text-sm text-amber-100 border border-amber-300/40">
                  <ShieldCheck size={14} className="text-amber-300" />
                  <span>۱۳ معلمات و انتظامی قیادت</span>
                </div>
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-pink-400/20 text-xs sm:text-sm text-pink-100 border border-pink-300/40">
                  <Building2 size={14} className="text-pink-300" />
                  <span>شعبہ بنات — جامعہ شیرِ ربانی</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* --- 2. STICKY FILTER BAR --- */}
        <section className="bg-gradient-to-r from-rose-50 via-white to-purple-50 border-b border-rose-200 sticky top-0 z-30 shadow-sm">
          <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-2.5 sm:py-3.5">
            <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto pb-1 scrollbar-none">
              <button
                type="button"
                onClick={() => setSelectedTier('all')}
                className={`inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all duration-200 shrink-0 cursor-pointer ${
                  selectedTier === 'all'
                    ? 'bg-gradient-to-r from-purple-600 to-rose-600 text-white shadow-md'
                    : 'bg-white border border-purple-200 hover:bg-purple-50 text-purple-900'
                }`}
              >
                <Layers size={15} />
                <span>تمام معلمات ({tierCounts.all})</span>
              </button>

              <button
                type="button"
                onClick={() => setSelectedTier('principal')}
                className={`inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all duration-200 shrink-0 cursor-pointer ${
                  selectedTier === 'principal'
                    ? 'bg-gradient-to-r from-amber-500 to-orange-600 text-white shadow-md'
                    : 'bg-white border border-amber-200 hover:bg-amber-50 text-amber-900'
                }`}
              >
                <Crown size={15} />
                <span>پرنسپل ({tierCounts.principal})</span>
              </button>

              <button
                type="button"
                onClick={() => setSelectedTier('nazim')}
                className={`inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all duration-200 shrink-0 cursor-pointer ${
                  selectedTier === 'nazim'
                    ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-md'
                    : 'bg-white border border-emerald-200 hover:bg-emerald-50 text-emerald-900'
                }`}
              >
                <ShieldCheck size={15} />
                <span>نظماء ({tierCounts.nazim})</span>
              </button>

              <button
                type="button"
                onClick={() => setSelectedTier('teachers')}
                className={`inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all duration-200 shrink-0 cursor-pointer ${
                  selectedTier === 'teachers'
                    ? 'bg-gradient-to-r from-rose-600 to-pink-600 text-white shadow-md'
                    : 'bg-white border border-rose-200 hover:bg-rose-50 text-rose-900'
                }`}
              >
                <BookOpen size={15} />
                <span>معلمات و تدریسی اسٹاف ({tierCounts.teachers})</span>
              </button>
            </div>
          </div>
        </section>

        {/* --- 3. TIERED FEMALE FACULTY SECTIONS (2-COLUMN GRID) --- */}
        <section className="py-8 sm:py-12 md:py-16 px-3 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto space-y-10 sm:space-y-14">
            {TIERS_CONFIG.map((tierConfig) => {
              if (selectedTier !== 'all' && selectedTier !== tierConfig.id) {
                return null;
              }

              const tierMembers = FEMALE_TEACHERS.filter((m) => m.tier === tierConfig.id);
              if (tierMembers.length === 0) return null;

              return (
                <div key={tierConfig.id} className="scroll-mt-20">
                  {/* Tier Header Banner */}
                  <div
                    className={`p-4 sm:p-6 md:p-7 rounded-2xl sm:rounded-3xl ${tierConfig.headerBg} shadow-lg mb-6 sm:mb-8 flex flex-col md:flex-row md:items-center justify-between gap-3 sm:gap-4 border-2 border-white/20`}
                  >
                    <div className="flex items-start sm:items-center gap-3">
                      <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-white/15 backdrop-blur-md flex items-center justify-center border border-white/20 shrink-0 mt-1 sm:mt-0">
                        {tierConfig.icon}
                      </div>
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span
                            className={`text-[10px] sm:text-[11px] font-bold px-2.5 sm:px-3 py-0.5 rounded-full font-urdu ${tierConfig.badgeBg}`}
                          >
                            {tierConfig.badge}
                          </span>
                          <span className="text-[11px] sm:text-xs text-white/80 font-sans font-bold">
                            ({tierMembers.length} ارکان)
                          </span>
                        </div>
                        <h2 className="text-xl sm:text-2xl md:text-3xl font-black text-white leading-[1.8] sm:leading-[1.9]">
                          {tierConfig.title}
                        </h2>
                        <p className="text-xs sm:text-sm text-white/85 leading-relaxed mt-1 max-w-3xl">
                          {tierConfig.subtitle}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Tier Cards Container: Single centered card for Principal, 2-Column grid for Nazims & Teachers */}
                  <div
                    className={
                      tierConfig.id === 'principal' && tierMembers.length === 1
                        ? 'max-w-4xl mx-auto'
                        : 'grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-6'
                    }
                  >
                    {tierMembers.map((member, index) => {
                      const accents = CARD_ACCENTS[member.postureTheme];
                      return (
                        <motion.article
                          key={member.id}
                          initial={{ opacity: 0, y: 15 }}
                          whileInView={{ opacity: 1, y: 0 }}
                          viewport={{ once: true }}
                          transition={{ delay: index * 0.04, duration: 0.35 }}
                          className={`flex flex-col sm:flex-row bg-white border border-slate-200/90 shadow-md hover:shadow-xl rounded-2xl sm:rounded-3xl overflow-hidden transition-all duration-300 group ${accents.borderHover}`}
                        >
                          {/* Theme-Matched Modest Female Posture SVG */}
                          <div
                            className={`w-full ${
                              tierConfig.id === 'principal' && tierMembers.length === 1
                                ? 'sm:w-[230px] md:w-[260px]'
                                : 'sm:w-[190px] md:w-[210px]'
                            } aspect-[4/5] sm:aspect-auto sm:min-h-[260px] relative bg-slate-950 shrink-0 flex items-center justify-center overflow-hidden`}
                          >
                            <FemalePostureSvg theme={member.postureTheme} label={member.nameUrdu} />
                            <div className="absolute top-2.5 sm:top-3 right-2.5 sm:right-3 left-2.5 sm:left-3 flex items-center justify-between gap-1.5 pointer-events-none z-20">
                              <span
                                className={`text-[10px] sm:text-[11px] font-bold px-2.5 py-1 rounded-lg shadow-md border leading-normal ${member.badgeColor}`}
                              >
                                {member.badge}
                              </span>
                            </div>
                          </div>

                          {/* Info Body */}
                          <div className="p-4 sm:p-5 flex flex-col justify-between flex-1 text-right bg-white">
                            <div>
                              <div className="mb-2">
                                <span
                                  className={`text-[10px] sm:text-[11px] font-bold px-2.5 py-0.5 rounded-md border inline-block leading-normal max-w-full truncate ${accents.deptChip}`}
                                >
                                  <Building2 size={11} className="inline ml-1 -mt-0.5" />
                                  {member.department}
                                </span>
                              </div>

                              <h3
                                className={`text-base sm:text-lg md:text-xl font-black text-slate-900 mb-0.5 leading-[1.8] transition-colors ${accents.titleHover}`}
                              >
                                {member.nameUrdu}
                              </h3>

                              <p
                                className="text-xs font-sans font-semibold text-slate-500 mb-2 text-right"
                                dir="ltr"
                              >
                                {member.nameEnglish}
                              </p>

                              <p className={`text-xs sm:text-sm font-bold mb-3 leading-normal ${accents.roleText}`}>
                                {member.roleUrdu}{' '}
                                <span className="font-sans text-[11px] text-slate-500 font-semibold">
                                  ({member.roleEnglish})
                                </span>
                              </p>

                              <div className="bg-slate-50 p-2.5 sm:p-3 rounded-xl border border-slate-100 mb-4 text-xs">
                                <span className="font-bold text-slate-900 flex items-center gap-1.5 mb-0.5 text-[11px]">
                                  <GraduationCap size={13} className={`${accents.iconColor} shrink-0`} />
                                  <span>ذمہ داری و شعبہ جات:</span>
                                </span>
                                <span className="text-slate-600 block leading-relaxed text-[11px] sm:text-xs">
                                  {member.responsibility}
                                </span>
                              </div>
                            </div>

                            {/* Bottom Action Row */}
                            <div className="flex items-center justify-between pt-3 border-t border-slate-100 gap-2">
                              <Link
                                href="tel:03144081516"
                                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-100 text-slate-700 transition-colors text-xs font-sans font-bold ${accents.phoneHover}`}
                                title="جامعہ دفتر رابطہ"
                                dir="ltr"
                              >
                                <Phone size={14} />
                                <span>03144081516</span>
                              </Link>

                              <Link
                                href="/admissions"
                                prefetch={false}
                                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 sm:py-2 rounded-xl text-white text-xs font-bold shadow-xs hover:shadow-md transition-all active:scale-95 ${accents.ctaBtn}`}
                              >
                                <span>داخلہ معلومات</span>
                                <ChevronLeft size={13} />
                              </Link>
                            </div>
                          </div>
                        </motion.article>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* --- 4. FEMALE WING ADMISSIONS CTA --- */}
        <section className="bg-gradient-to-r from-emerald-950 via-slate-900 to-emerald-950 text-white py-10 sm:py-14 px-4 sm:px-6 lg:px-8 border-t-4 border-amber-400">
          <div className="max-w-5xl mx-auto text-center">
            <Building2 size={36} className="text-amber-400 mx-auto mb-2.5" />
            <h2 className="text-xl sm:text-3xl md:text-4xl font-black text-white leading-[1.9] mb-2 sm:mb-3">
              شعبہ بنات میں طالبات کے لیے آن لائن داخلے جاری ہیں
            </h2>
            <p className="text-emerald-100/90 text-xs sm:text-base leading-[2.1] max-w-3xl mx-auto mb-6 sm:mb-8">
              درسِ نظامی، حفظ و تجوید القرآن اور دیگر دینی و عصری کورسز برائے طالبات میں داخلہ لینے کے لیے آن لائن فارم پر کریں۔
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/admissions"
                prefetch={false}
                className="w-full sm:w-auto px-7 py-3 bg-amber-400 hover:bg-amber-300 text-slate-950 font-black rounded-xl text-xs sm:text-sm shadow-lg hover:shadow-xl transition-all"
              >
                آن لائن داخلہ فارم پر کریں
              </Link>
              <Link
                href="/courses"
                prefetch={false}
                className="w-full sm:w-auto px-7 py-3 bg-emerald-700 hover:bg-emerald-600 text-white font-bold rounded-xl text-xs sm:text-sm shadow-md border border-emerald-500/40 transition-all"
              >
                تمام کورسز کی تفصیلات
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
