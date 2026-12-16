'use client';

import React, { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { Send, X, RotateCcw } from 'lucide-react';
import { ALL_COURSES } from '@/data/coursesData';

/**
 * Jamia Sher-e-Rabbani expert assistant.
 * Knowledge = the website's own data only, nothing invented:
 *  - Live APIs: fees (admin dashboard FeeStructure), fee-config,
 *    admission schedule, admission requirements, courses, faculty, news
 *  - Site data files: ALL_COURSES (coursesData), faculty pages
 * Understands Urdu, Roman Urdu and English, common misspellings,
 * multi-part questions and follow-ups with conversation context.
 * No API key, no paid service.
 */

interface FeeStructure {
  classProgram: string;
  sectionType?: string;
  admissionFee?: number;
  registrationFee?: number;
  phase1Fee?: number;
  phase2Fee?: number;
  phase3Fee?: number;
  monthlyFee?: number;
  annualFee?: number;
  annualCharges?: number;
  examFee?: number;
}
interface FeeConfig { admissionFee?: number; registrationFee?: number; session?: string }
interface AdmissionSchedule {
  enabled?: boolean;
  academicYear?: string;
  phases?: { name: string; startDate: string; endDate: string }[];
  lateFee?: { enabled?: boolean; amountPerDay?: number };
  specialFees?: Record<string, { normal?: number; urgent?: number }>;
}
interface Requirement { title?: string; text?: string }
interface ApiCourse { title?: string; name?: string; duration?: string; level?: string; desc?: string; eligibility?: string }
interface ApiFaculty { name?: string; designation?: string; department?: string; specialization?: string; qualification?: string; subjectsTaught?: string[] }
interface NewsItem { title?: string; excerpt?: string; date?: string; category?: string }
interface Msg { from: 'bot' | 'user'; text: string }
interface Ctx {
  cls?: string; courseId?: number; topic?: string; section?: string;
  // Guftagu ka flow: pichla jawab, haan/nahi ka muntazir sawal, user ka naam.
  lastBot?: string; pending?: string; userName?: string; greeted?: boolean;
}

const MAPS = 'https://maps.app.goo.gl/5ECkmfSHpbL54Rtu7';
const CONTACT =
  '**Rabta**\n' +
  '• Dr. Pir Abu Ahmad Farooq Ali Rabbani Sahib (Vice Chancellor): 0314 4081516 (WhatsApp bhi)\n' +
  '• Registrar Prof. Abu Bakar Siddique Rabbani Sahib: 0309 7354874\n' +
  '• Email: jamiashererabbani07@gmail.com\n' +
  '• Pata: جامعہ شیرربانی مانانوالہ (Jamia Sher-e-Rabbani), Mananwala, District Sheikhupura, Punjab, Pakistan\n' +
  `• Google Maps location: ${MAPS}`;
const ABOUT =
  '**Jamia Sher-e-Rabbani ka taaruf**\n' +
  'Jamia Sher-e-Rabbani Mananwala Quran o Sunnat ki taleem, talba ki rohani tarbiyat aur Islami aqdar ke tahaffuz ke liye qaim Ahl-e-Sunnat ka mustanad deeni o taleemi idara hai.\n' +
  '• Sang-e-bunyad: 1992, bani-e-awwal Molana Molvi Manzoor Ahmad Naqshbandi Mujaddadi Sahib\n' +
  '• Chancellor o Sarparast-e-Aala: Molana Alhaj Subedar Muhammad Yousuf Naqshbandi Mujaddadi Sahib\n' +
  '• Vice Chancellor o Dean Faculty of Islamic Studies: Dr. Pir Abu Ahmad Farooq Ali Rabbani Sahib\n' +
  '• 2022 mein Wafaq-ul-Madaris Al-Islamia Al-Rizvia Pakistan se baqaida ilhaaq aur Wizarat-e-Taleem, Hukumat-e-Pakistan se registration\n' +
  '• Shahadat-ul-Alamiya degree HEC se MA Arabic / Islamiat ke masawi tasleem shuda\n' +
  '• Website ke mutabiq: 1,200+ talba, 45+ asatiza, 12 academic programs, 5,000+ farigh-ut-tehseel ulama\n' +
  '• Mission: Ilm, kirdar sazi aur rohani tarbiyat ke zariye Quran, Sunnat, Islami uloom aur insaniyat ki musalsal khidmat.';

const FACILITIES =
  '**Sahoolat**\n' +
  '• Hostel, rehaish aur baqaida khana\n' +
  '• Markazi library, 5,000 se zaid Islami kutub aur shuroohaat (Dars-e-Nizami page ke mutabiq)\n' +
  '• Dar-ul-Ifta aur research library baraye Takhassus\n' +
  '• Talba o talibat ke alag campus, purdah-dar mahol\n' +
  '• Online admission form aur website par result / roll number slip\n' +
  '• Mustahiq talba ke liye sadqat fund se kifalat ki gunjaish';

const DONATIONS =
  '**Atiyaat, zakat aur sadqa**\n' +
  'Atiyaat ke shobay: Student Sponsorship (talib ilm ki kifalat), Zakat Fund, Campus Development, Sadaqah Jariyah.\n' +
  '• Meezan Bank, Account Title: Muhammad Ahmad (Aasaan Account)\n' +
  '• Account No: 9869 0112 1013 13\n' +
  '• Mobile wallets: 0328 4381 312, 0316 4415 465\n' +
  '• Raqam bhejne ke baad WhatsApp par raseed ka screenshot zaroor bhejein taake tasdeeqi raseed jaari ki ja sakay\n' +
  'Zakat ke funds Muftiyan-e-Kiram ki nigrani mein sirf mustahiqeen par kharch hotay hain. ' +
  'Ek hafiz talib ilm ki mahana kifalat website par Rs 8,000 darj hai.\n\n' + CONTACT;

const ADMISSION_STEPS =
  '**Admission ka tareeqa, 4 marhalay**\n' +
  '1. Online form ka indiraj: website ke Admissions page par zaati, khandani aur taleemi maloomat darj karein\n' +
  '2. Documents upload karein: shanakhti card ya B-Form, tasaveer aur pichlay result cards ki saaf copies\n' +
  '3. Documents ki jaanch o interview: Majlis-e-Taleem darkhwast dekh kar interview aur tehreeri test ka schedule jaari karegi\n' +
  '4. Admission ki tasdeeq o roll number: kamyabi par admission fees jama karwayein, tasdeeqi challan aur Jamia ka shanakhti card hasil karein';

const FALLBACK_DOCS =
  '**Zaroori documents aur sharaait**\n' +
  '• Umar: mukhtalif shobon aur darjon ke liye 5 se 80 saal\n' +
  '• NADRA shanakhti card / B-Form, walid ka shanakhti card aur pichlay result cards ya asnad ki wazeh copies laazmi\n' +
  '• Bunyadi Nazra o Tajweed-ul-Quran aur akhlaqi o ilmi interview pass karna laazmi\n' +
  '• Interview o test ke waqt tamam asal taleemi asnad, result cards aur shanakhti card saath lana laazmi hoga';

interface Teacher { name: string; role: string; dept: string; edu: string; spec: string; keys: string[] }
const TEACHERS: Teacher[] = [
  { name: 'میاں جمیل احمد نقشبندی مجددی شرقپوری صاحب', role: 'فخر المشائخ، پیرِ طریقت، سجادہ نشین آستانہ عالیہ میاں شیرِ ربانی شرقپور شریف (اکابرینِ اہلِ سنت)', dept: 'اکابرینِ اہلِ سنت', edu: 'سلسلہ عالیہ نقشبندیہ مجددیہ شرقپوریہ', spec: 'اصلاحِ احوال، باطنی تربیت و خانقاہی سرپرستی', keys: ['jameel', 'jamil', 'sharaqpur', 'شرقپور', 'جمیل'] },
  { name: 'حضور ضیاء الامت جسٹس پیر محمد کرم شاہ الازہری علیہ الرحمہ', role: 'فکری و روحانی پیشوا، بانی و مفسرِ قرآن (اکابرینِ اہلِ سنت)', dept: 'اکابرینِ اہلِ سنت', edu: 'جامعہ الازہر مصر (ایم اے) و دار العلوم دیوبند', spec: 'تفسیرِ قرآن، سیرت نگاری، اسلامی عدالتی قوانین', keys: ['karam shah', 'zia ul ummat', 'کرم شاہ', 'ضیاء الامت'] },
  { name: 'مولانا الحاج صوبیدار محمد یوسف نقشبندی مجددی صاحب', role: 'چانسلر و سرپرستِ اعلیٰ', dept: 'دفترِ چانسلر', edu: 'الشہادۃ العالمیہ (جامعہ شیرِ ربانی)، ۳۰ سالہ عسکری خدمات', spec: 'سرپرستیِ ادارہ و سلسلہ عالیہ نقشبندیہ', keys: ['chancellor', 'yousuf', 'yusuf', 'subedar', 'چانسلر', 'یوسف'] },
  { name: 'ڈاکٹر پیر ابو احمد فاروق علی ربانی صاحب', role: 'وائس چانسلر و ڈینِ فیکلٹی آف اسلامک اسٹڈیز', dept: 'دفترِ وائس چانسلر و ڈین', edu: 'پی ایچ ڈی علومِ اسلامیہ، الشہادۃ العالمیہ، تخصص فی الحدیث', spec: 'علومِ حدیث، تفاسیرِ قرآن، فقہِ اسلامی، نصابی اصلاحات', keys: ['vice chancellor', 'vc', 'farooq', 'dean', 'فاروق', 'وائس چانسلر'] },
  { name: 'حافظ القاری محمد احمد ربانی صاحب', role: 'کنٹرولر امتحانات و ناظمِ تعلیمات', dept: 'امتحانات و نظامتِ تعلیمات', edu: 'الشہادۃ العالمیہ، حفظ و قرآت سبعہ عشرہ', spec: 'امتحانی کنٹرول، نصاب سازی، تعلیمی نظم و ضبط', keys: ['controller', 'ahmad rabbani', 'nazim e taleemat', 'کنٹرولر', 'محمد احمد'] },
  { name: 'پروفیسر ابوبکر صدیق ربانی صاحب', role: 'رجسٹرار، خزانچی، چیئرپرسن و ہیڈ آف ڈیپارٹمنٹس فار آل', dept: 'مرکزی سیکرٹریٹ، آئی ٹی سسٹمز', edu: 'بی ایس انفارمیشن ٹیکنالوجی (BSIT) بابا گرو نانک یونیورسٹی، الشہادۃ العالمیہ', spec: 'رجسٹرار شپ، مالیاتی نظم، تمام شعبہ جات کی نگرانی و کلاؤڈ سسٹمز', keys: ['registrar', 'abubakar', 'abu bakar', 'treasurer', 'رجسٹرار', 'ابوبکر'] },
  { name: 'پروفیسر ڈاکٹر مفتی محمد امین بھٹی صاحب', role: 'پروفیسر، بین الاقوامی محقق و مفتیِ اعظم', dept: 'شعبہ تحقیق، پی ایچ ڈی اسٹڈیز و بین الاقوامی افتاء', edu: 'پی ایچ ڈی علومِ اسلامیہ، ایم فل، الشہادۃ العالمیہ', spec: 'بین الاقوامی اسلامی قوانین، عصری فقہی اجتہاد', keys: ['ameen bhatti', 'amin bhatti', 'امین بھٹی'] },
  { name: 'پروفیسر پیر سید افتخار الحسن شاہ صاحب', role: 'پروفیسر، سجادہ نشین آستانہ عالیہ و روحانی مربی', dept: 'شعبہ تصوف، اخلاقیات و روحانیات', edu: 'الشہادۃ العالمیہ، علومِ دینیہ و تصوف', spec: 'تزکیہ نفس، تصوف و اخلاق، خانقاہی نظام', keys: ['iftikhar', 'افتخار'] },
  { name: 'پروفیسر مفتی محافظ القاری مولانا محمد کاشف رفیق انجم صاحب', role: 'پروفیسر، خطیبِ اعظم سرگودھا، مناظرِ اسلام', dept: 'شعبہ دعوت، خطابت، علم الکلام و مناظرہ', edu: 'الشہادۃ العالمیہ، تخصص فی الفقہ والافتاء', spec: 'خطابت و بلاغت، تقابلِ ادیان، فقہِ حنفی', keys: ['kashif', 'khatib e azam', 'sargodha', 'کاشف'] },
  { name: 'پروفیسر پیر مفتی علامہ حافظ سید محمد احمد جامی شاہ نقشبندی مجددی', role: 'پروفیسر، پیرِ طریقت، مفتیِ اعظم و سجادہ نشین', dept: 'شعبہ تحفیظ القرآن، حسنِ قرآت و تزکیہ', edu: 'الشہادۃ العالمیہ، حفظِ قرآن، تخصص فی الفقہ والافتاء', spec: 'افتاء، تجوید و حفظ، سلسلہ نقشبندیہ', keys: ['jami shah', 'جامی شاہ'] },
  { name: 'پروفیسر مولانا مفتی علی حمزہ صاحب', role: 'پروفیسر، استاذ الحدیث، شعبہ درسِ نظامی و دار الافتاء', dept: 'شعبہ درسِ نظامی و علومِ شریعہ', edu: 'الشہادۃ العالمیہ، تخصص فی الفقہ', spec: 'فقہِ اسلامی، اصولِ فقہ، نحو و صرف، عربی ادب', keys: ['ali hamza', 'علی حمزہ'] },
  { name: 'پروفیسر پیر مفتی مولانا رانا محمد مبشر اکرم نقشبندی مجددی', role: 'پروفیسر، محقق علومِ اسلامیہ', dept: 'شعبہ اسلامیات، تقابلِ ادیان و معاصر علوم', edu: 'ایم فل / پی ایچ ڈی اسکالر علومِ اسلامیہ، الشہادۃ العالمیہ', spec: 'یونیورسٹی سطح کی تدریس، تقابلی ادیان، فقہ', keys: ['mubashar', 'rana', 'مبشر'] },
  { name: 'پروفیسر مفتی علامہ علی مرتضیٰ سیالوی صاحب', role: 'پروفیسر، استاذ العلماء، شعبہ اصولِ فقہ و منطق', dept: 'شعبہ اصولِ فقہ، منطق و علومِ عقلیہ', edu: 'الشہادۃ العالمیہ، تخصص فی الفقہ والاصول', spec: 'اصولِ فقہ، نحو و صرف، منطق و فلسفہ', keys: ['murtaza', 'sialvi', 'مرتضیٰ', 'سیالوی'] },
  { name: 'پروفیسر مفتی علامہ ذیشان علی چشتی صابری صاحب', role: 'پروفیسر، مفتی و محقق، شعبہ افتاء و میراث', dept: 'دار الافتاء و شعبہ علم الفرائض و میراث', edu: 'الشہادۃ العالمیہ، تخصص فی الفقہ الاسلامی', spec: 'فقہی فتاویٰ، فرائض و میراث، عقائد و کلام', keys: ['zeeshan', 'ذیشان'] },
  { name: 'پروفیسر مفتی علامہ اسد عباس چشتی صاحب', role: 'پروفیسر، مدرسِ درسِ نظامی، تجوید و سیرت', dept: 'شعبہ فقہ، تجوید القرآن و سیرت النبی ﷺ', edu: 'الشہادۃ العالمیہ، تخصص فی الفقہ والافتاء', spec: 'فقہِ اسلامی، تجوید و قرآت، سیرت النبی ﷺ', keys: ['asad abbas', 'اسد عباس'] },
  { name: 'پروفیسر ڈاکٹر مفتی حافظ القاری حامد ضیاء الحبیب صاحب', role: 'پروفیسر، مفتی و محقق، شعبہ علومِ اسلامیہ و قرآت', dept: 'شعبہ علومِ اسلامیہ، علوم القرآن، تجوید و افتاء', edu: 'پی ایچ ڈی علومِ اسلامیہ، الشہادۃ العالمیہ، حفظ و قراءت عشرہ', spec: 'علوم القرآن و التفسیر، قراءت و تجوید، فقہ و افتاء', keys: ['hamid', 'zia ul habib', 'حامد'] },
];
const FEMALE_TEACHERS = [
  'محترمہ نسرین اختر، پرنسپل شعبہ بنات',
  'معلمہ عائشہ، ناظمِ تعلیمات شعبہ بنات',
  'محترمہ زینب نوید، ناظمِ امتحانات شعبہ بنات',
  'محترمہ نمرہ خالد، معلمہ شعبہ بنات',
  'محترمہ فضا کوثر، معلمہ شعبہ بنات',
  'محترمہ شمائلہ کلثوم، معلمہ شعبہ بنات',
  'محترمہ اقراء مبین، معلمہ شعبہ بنات',
  'محترمہ جنت انور، معلمہ شعبہ بنات',
  'محترمہ رمشہ نورین، معلمہ شعبہ بنات',
  'محترمہ ندا عبدالرزاق، معلمہ شعبہ بنات',
  'محترمہ لائبہ نوید، معلمہ شعبہ بنات',
  'محترمہ رامین نوید، معلمہ شعبہ بنات',
  'محترمہ درود فاطمہ، معلمہ شعبہ بنات',
];

const CLASSES = [
  'Mutawassitah', 'Sanawiya Aamma Awal', 'Sanawiya Aamma Dom', 'Sanawiya Khasa Awal',
  'Sanawiya Khasa Dom', 'Aliya Awal', 'Aliya Dom', 'Alamiya Awal', 'Alamiya Dom',
  'Amma Khasusi', 'Khasa Khasusi', 'Almiya Khasusi Part One', 'Almiya Khasusi Part Two',
  'Hifz-ul-Quran', "Tajweed-o-Qira'at", 'Takhassus Awal', 'Takhassus Dom',
];
const CLASS_ALIASES: Record<string, string[]> = {
  'Mutawassitah': ['mutawassitah', 'mutawassita', 'mutawasta', 'متوسطہ'],
  'Sanawiya Aamma Awal': ['sanawiya aamma awal', 'sanvia amma awal', 'aamma awal', 'amma awal', 'ثانویہ عامہ اول'],
  'Sanawiya Aamma Dom': ['sanawiya aamma dom', 'aamma dom', 'amma dom', 'ثانویہ عامہ دوم'],
  'Sanawiya Khasa Awal': ['sanawiya khasa awal', 'khasa awal', 'ثانویہ خاصہ اول'],
  'Sanawiya Khasa Dom': ['sanawiya khasa dom', 'khasa dom', 'ثانویہ خاصہ دوم'],
  'Aliya Awal': ['aliya awal', 'aaliya awal', 'عالیہ اول'],
  'Aliya Dom': ['aliya dom', 'aaliya dom', 'عالیہ دوم'],
  'Alamiya Awal': ['alamiya awal', 'almia awal', 'aalamiya awal', 'almiya awal', 'عالمیہ اول'],
  'Alamiya Dom': ['alamiya dom', 'almia dom', 'almiya dom', 'almia part 2', 'alamiya part 2', 'dora e hadees', 'dora hadees', 'عالمیہ دوم', 'دورہ حدیث'],
  'Amma Khasusi': ['amma khasusi', 'aamma khasusi', 'عامہ خصوصی'],
  'Khasa Khasusi': ['khasa khasusi', 'خاصہ خصوصی'],
  'Almiya Khasusi Part One': ['almiya khasusi part one', 'almia khasusi 1', 'khasusi part one', 'khasusi part 1', 'almiya khasusi awal'],
  'Almiya Khasusi Part Two': ['almiya khasusi part two', 'almia khasusi 2', 'khasusi part two', 'khasusi part 2', 'almiya khasusi dom'],
  'Hifz-ul-Quran': ['hifz', 'hafiz', 'hifz ul quran', 'حفظ'],
  "Tajweed-o-Qira'at": ['tajweed', 'tajwid', 'qirat', 'qiraat', 'qira\'at', 'تجوید', 'قراءت'],
  'Takhassus Awal': ['takhassus awal', 'takhasus awal', 'takhassus 1', 'تخصص اول'],
  'Takhassus Dom': ['takhassus dom', 'takhasus dom', 'takhassus 2', 'تخصص دوم'],
};
// Course ids in ALL_COURSES: 1 Hifz, 2 Dars-e-Nizami, 3 Tajweed, 4 Arabic, 5 Takhassus, 6 Khasusi college, 7 Almiya Khasusi BA
const COURSE_KEYS: Record<number, string[]> = {
  1: ['hifz', 'hafiz', 'tehfeez', 'حفظ', 'تحفیظ'],
  2: ['dars e nizami', 'dars-e-nizami', 'dars nizami', 'alim course', 'aalim', 'درس نظامی', 'عالم کورس'],
  3: ['tajweed', 'tajwid', 'qirat', 'qiraat', 'sabaa', 'ashra', 'تجوید', 'قراءت'],
  4: ['arabic', 'arbi', 'lughat', 'عربی'],
  5: ['takhassus', 'takhasus', 'mufti course', 'ifta', 'تخصص', 'مفتی'],
  6: ['college', 'university students', 'khasusi dars', 'employees', 'mulazmeen', 'weekend', 'کالج'],
  7: ['almiya khasusi', 'almia khasusi', 'ba pass', 'b a pass', 'graduate', 'fast track', 'عالمیہ خصوصی'],
};

const rs = (n?: number) => (typeof n === 'number' && n > 0 ? `Rs ${n.toLocaleString('en-PK')}` : null);
const clean = (s: string) =>
  s.replace(/۱۰۰٪\s*مفت|100%\s*مفت|مفت\s*(تعلیم|رہائش|طعام|ہاسٹل)/g, 'مناسب فیس و آسان اقساط کے ساتھ سہولت').trim();
const CONTACT_LINE = 'Rabta: Registrar 0309 7354874, Vice Chancellor 0314 4081516 (WhatsApp bhi).';

export interface BotData {
  fees: FeeStructure[];
  feeConfig: FeeConfig | null;
  schedule: AdmissionSchedule | null;
  requirements: Requirement[];
  apiCourses: ApiCourse[];
  apiFaculty: ApiFaculty[];
  news: NewsItem[];
}
export const EMPTY_BOT_DATA: BotData = {
  fees: [], feeConfig: null, schedule: null, requirements: [], apiCourses: [], apiFaculty: [], news: [],
};

function norm(s: string): string {
  return s.toLowerCase()
    .replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
    .replace(/[ً-ٰٟ]/g, '')
    .replace(/[^a-z0-9؀-ۿऀ-ॿ\s']/g, ' ')
    .replace(/\s+/g, ' ').trim();
}
// Tolerant keyword test. Short words match exactly only, so "hi" never
// matches "history" and a stray word never drags in a whole topic.
function has(q: string, words: string[]): boolean {
  const tokens = q.split(' ');
  return words.some((w) => {
    if (w.includes(' ') || /[؀-ۿऀ-ॿ]/.test(w)) return q.includes(w);
    if (tokens.some((t) => t === w)) return true;
    if (w.length >= 4 && tokens.some((t) => t.startsWith(w) && t.length - w.length <= 3)) return true;
    if (w.length >= 5) {
      // Sirf asal 1-edit ghalti: ek harf badla, ghata, barha ya ulta.
      // "khana" ko "khabar" se match nahi hona chahiye.
      return tokens.some((t) => {
        if (t[0] !== w[0] || Math.abs(t.length - w.length) > 1) return false;
        if (t.length === w.length) {
          const diffAt: number[] = [];
          for (let i = 0; i < w.length; i++) if (t[i] !== w[i]) diffAt.push(i);
          if (diffAt.length === 1) return true;
          return diffAt.length === 2 && diffAt[1] === diffAt[0] + 1 &&
            t[diffAt[0]] === w[diffAt[1]] && t[diffAt[1]] === w[diffAt[0]];
        }
        const [short, long] = t.length < w.length ? [t, w] : [w, t];
        let i = 0; let j = 0; let skipped = false;
        while (i < short.length && j < long.length) {
          if (short[i] === long[j]) { i++; j++; }
          else if (!skipped) { skipped = true; j++; }
          else return false;
        }
        return true;
      });
    }
    return false;
  });
}
function posOf(q: string, words: string[]): number {
  let best = Number.MAX_SAFE_INTEGER;
  for (const w of words) {
    const i = q.indexOf(w);
    if (i >= 0 && i < best) best = i;
  }
  return best === Number.MAX_SAFE_INTEGER ? 9999 : best;
}

const QUICK = ['Fees', 'Admission', 'Courses', 'Teachers', 'Hostel', 'Location', 'Contact'];

function findClass(q: string): string | null {
  let best: string | null = null; let bestLen = 0;
  for (const cls of CLASSES) {
    for (const n of [cls.toLowerCase(), ...(CLASS_ALIASES[cls] || [])]) {
      const nn = n.replace(/-/g, ' ');
      if (q.includes(nn) && nn.length > bestLen) { best = cls; bestLen = nn.length; }
    }
  }
  return best;
}
function findCourse(q: string): number | null {
  let best: number | null = null; let bestLen = 0;
  for (const c of ALL_COURSES) {
    for (const n of COURSE_KEYS[c.id] || []) {
      const nn = n.replace(/-/g, ' ');
      if (q.includes(nn) && nn.length > bestLen) { best = c.id; bestLen = nn.length; }
    }
  }
  return best;
}
// Longest key wins, so "vice chancellor" never matches the Chancellor.
function findTeacher(q: string): Teacher | null {
  let best: Teacher | null = null; let bestLen = 0;
  for (const t of TEACHERS) {
    for (const k of t.keys) {
      if (q.includes(k) && k.length > bestLen) { best = t; bestLen = k.length; }
    }
  }
  return best;
}

type FeeMode = 'all' | 'monthly' | 'admission' | 'phase';
function feeBlock(f: FeeStructure, mode: FeeMode = 'all'): string {
  const parts: string[] = [];
  const add = (label: string, v?: number) => { const s = rs(v); if (s) parts.push(`• ${label}: ${s}`); };
  if (mode === 'all' || mode === 'admission') { add('Admission fee', f.admissionFee); add('Registration fee', f.registrationFee); }
  if (mode === 'all' || mode === 'phase') { add('Phase 1 fee', f.phase1Fee); add('Phase 2 fee', f.phase2Fee); add('Phase 3 fee', f.phase3Fee); }
  if (mode === 'all' || mode === 'monthly') add('Monthly fee', f.monthlyFee);
  if (mode === 'all') { add('Annual charges', f.annualCharges ?? f.annualFee); add('Exam fee', f.examFee); }
  const sec = f.sectionType ? ` (${f.sectionType} Section)` : '';
  const empty = mode === 'monthly'
    ? 'Is class ki monthly fee admin dashboard mein darj nahi hai.'
    : 'Fee ki tafseel admin dashboard mein abhi darj nahi hai.';
  return `**${f.classProgram}${sec}**\n${parts.length ? parts.join('\n') : empty}`;
}

function classFees(data: BotData, cls: string, section?: string, mode: FeeMode = 'all'): string {
  let rows = data.fees.filter((f) => f.classProgram?.toLowerCase() === cls.toLowerCase());
  if (section) {
    const filtered = rows.filter((f) => (f.sectionType || '').toLowerCase().includes(section));
    if (filtered.length) rows = filtered;
  }
  const special = data.schedule?.specialFees?.[cls];
  if (rows.length) {
    let out = rows.map((f) => feeBlock(f, mode)).join('\n\n');
    if (special && mode !== 'monthly') {
      out += `\n\n**Khusoosi admission fee**\n• Normal: ${rs(special.normal) || ''}` +
        (special.urgent ? `\n• Urgent: ${rs(special.urgent)}` : '');
    }
    out += '\n\nYe fees admin dashboard ke current data se hain, asaan aqsaat mein hai.';
    return out;
  }
  if (special && mode !== 'monthly') {
    return `**${cls}**\n• Admission fee (normal): ${rs(special.normal) || ''}` +
      (special.urgent ? `\n• Admission fee (urgent): ${rs(special.urgent)}` : '');
  }
  if (!data.fees.length) return 'Fees ka data abhi load ho raha hai, chand second baad dobara poochain.';
  return `${cls} ki fees admin dashboard mein abhi darj nahi mili. ${CONTACT_LINE}`;
}

function generalFees(data: BotData, wantAllList: boolean): string {
  const head = data.feeConfig?.admissionFee || data.feeConfig?.registrationFee
    ? `**Fees**\nSession ${data.feeConfig.session || ''} ki aam admission fee ${rs(data.feeConfig.admissionFee) || ''}` +
      (data.feeConfig.registrationFee ? ` aur registration fee ${rs(data.feeConfig.registrationFee)} hai.` : ' hai.')
    : '**Fees**\nFees har class ki alag hai aur admin dashboard ke current data se aati hai.';
  if (wantAllList && data.fees.length) {
    const seen = new Set<string>();
    const lines: string[] = [];
    for (const f of data.fees) {
      const key = `${f.classProgram}|${f.sectionType || ''}`;
      if (seen.has(key)) continue;
      seen.add(key);
      const bits = [rs(f.admissionFee) && `admission ${rs(f.admissionFee)}`,
        rs(f.registrationFee) && `registration ${rs(f.registrationFee)}`,
        rs(f.monthlyFee) && `monthly ${rs(f.monthlyFee)}`].filter(Boolean).join(', ');
      lines.push(`• **${f.classProgram}${f.sectionType ? ` (${f.sectionType})` : ''}**: ${bits || 'dashboard mein darj nahi'}`);
    }
    return head + '\n\n**Tamam classes ki fees**\n' + lines.join('\n') +
      '\n\nKisi ek class ki mukammal tafseel ke liye class ka naam likh dein.';
  }
  return head + '\n\nKis class ki fees janna chahte hain? Class ka naam likh dein, maslan "Alamiya Dom", "Hifz" ya "Sanawiya Khasa Awal".\n' +
    'Classes: ' + CLASSES.join(', ') + '.';
}

function admissionWhen(data: BotData): string {
  const lines: string[] = ['**Admission kab hai**'];
  if (data.schedule?.academicYear) lines.push(`Admission academic year ${data.schedule.academicYear} ke liye hai.`);
  if (data.schedule?.phases?.length) {
    lines.push(data.schedule.phases.map((p) => `• ${p.name}: ${p.startDate} se ${p.endDate} tak`).join('\n'));
  } else {
    lines.push('Admission ki tareekhein website par abhi darj nahi hain.');
  }
  if (data.schedule?.lateFee?.enabled && data.schedule.lateFee.amountPerDay) {
    lines.push(`Late fee: Rs ${data.schedule.lateFee.amountPerDay} rozana.`);
  }
  return lines.join('\n');
}

function docsAnswer(data: BotData): string {
  if (data.requirements.length) {
    const items = data.requirements.filter((r) => r.text)
      .map((r) => `• ${r.title ? `**${r.title}:** ` : ''}${r.text}`).join('\n');
    if (items) return '**Zaroori documents aur sharaait**\n' + items +
      '\n• Interview o test ke waqt asal asnad aur shanakhti card saath lana laazmi hoga';
  }
  return FALLBACK_DOCS;
}

function coursesList(): string {
  const lines = ['**Jamia ke courses**'];
  ALL_COURSES.forEach((c, i) => lines.push(`${i + 1}. **${c.title}**, muddat ${c.duration}`));
  lines.push('Kis course ki tafseel chahiye? Naam likh dein, maslan "Dars-e-Nizami mein kya parhaya jata hai?"');
  return lines.join('\n');
}

function courseAnswer(id: number, q: string): string {
  const c = ALL_COURSES.find((x) => x.id === id);
  if (!c) return coursesList();
  const wantContent = has(q, ['parhaya', 'padhaya', 'parhai', 'padhai', 'subject', 'subjects', 'mazmoon', 'mazameen',
    'kitab', 'kitabein', 'books', 'syllabus', 'nisaab', 'curriculum', 'kya hai is mein', 'مضامین', 'کتابیں', 'نصاب', 'विषय', 'पाठ्यक्रम', 'पढ़ाया']);
  const wantDuration = has(q, ['muddat', 'duration', 'kitne saal', 'kitna arsa', 'saal ka', 'سال', 'अवधि', 'कितने साल']);
  const wantElig = has(q, ['eligibility', 'ahliyat', 'sharaait', 'umar', 'age', 'qualification', 'kis ke liye', 'kiske liye', 'اہلیت', 'عمر', 'योग्यता', 'उम्र']);
  const wantFuture = has(q, ['future', 'nokri', 'job', 'career', 'mustaqbil', 'baad mein kya', 'مستقبل', 'نوکری', 'भविष्य', 'नौकरी']);
  const asked = [wantContent, wantDuration, wantElig, wantFuture].filter(Boolean).length;

  // Sirf utna jawab jitna poocha gaya hai.
  if (asked === 1 && wantDuration) return `**${c.title}**\nMuddat: ${c.duration} | Level: ${c.level}`;
  if (asked >= 1 && wantContent && !wantElig && !wantFuture) {
    const lines = [`**${c.title} mein kya parhaya jata hai**`];
    if (c.curriculumStages?.length) {
      lines.push(c.curriculumStages.map((s) =>
        `• **${s.stage}** (${s.equivalent})\n  Mazameen: ${s.subjects.join(', ')}\n  Kutub: ${s.books.join(', ')}`).join('\n'));
    }
    if (!c.curriculumStages?.length && c.curriculumSubjects?.length) lines.push('**Mazameen**\n' + c.curriculumSubjects.map((s) => '• ' + s).join('\n'));
    if (!c.curriculumStages?.length && c.booksTaught?.length) lines.push('**Parhai jaane wali kutub**\n' + c.booksTaught.map((b) => '• ' + b).join('\n'));
    if (lines.length === 1) lines.push(clean(c.desc));
    return lines.join('\n\n');
  }
  if (asked >= 1 && wantElig && !wantContent && !wantFuture) {
    return `**${c.title}, dakhle ki ahliyat**\n` +
      (c.eligibility?.length ? c.eligibility.map((e) => '• ' + e).join('\n') : clean(c.desc));
  }
  if (asked >= 1 && wantFuture && !wantContent && !wantElig) {
    const lines = [`**${c.title} ke baad**`];
    if (c.learningOutcomes?.length) lines.push(c.learningOutcomes.map((o) => '• ' + o).join('\n'));
    if (c.futureProspects?.length) lines.push(c.futureProspects.map((o) => '• ' + o).join('\n'));
    return lines.join('\n');
  }
  // Aam tafseel: mukhtasar taaruf, poora page nahi.
  const overview = clean(c.overview).split(/(?<=[۔.])\s+/).slice(0, 2).join(' ');
  return `**${c.title}**\nMuddat: ${c.duration} | Level: ${c.level}\n${overview}\n\n` +
    'Mazeed jo janna ho wo poochain: mazameen, ahliyat, fees ya admission.';
}

function teacherCard(t: Teacher): string {
  return `**${t.name}**\n• Ohda: ${t.role}\n• Shoba: ${t.dept}\n• Taleem: ${t.edu}\n• Maharat: ${t.spec}`;
}

const COURSE_TEACHER_KEYS: Record<number, string[]> = {
  1: ['jami shah', 'asad abbas'],
  2: ['ali hamza', 'murtaza'],
  3: ['controller', 'hamid'],
  5: ['kashif', 'ali hamza'],
};

/**
 * Normal guftagu ki teh (conversation layer).
 * Salaam, haal chaal, shukriya, pehchan, madad, mazak, dua, waqt, din,
 * mausam aur aam baatein, Urdu / Roman Urdu / English / Hindi sab mein.
 * Jawab user ki zabaan mein, mukhtasar sawal ka mukhtasar jawab.
 * Jamia ka asal sawal ho to ye teh peeche hat jati hai aur data wala
 * jawab hi aata hai, taake "jitna poocha utna jawab" wala usool na toote.
 * strong = ye jawab Jamia keyword ke bawajood chalega (waqt, tareekh,
 * hisaab, dobara batao, haan/nahi), warna sirf tab jab Jamia sawal na ho.
 */
type ConvoReply = { text: string; chips: string[]; strong?: boolean };
function conversationAnswer(raw: string, q: string, ctx: Ctx): ConvoReply | null {
  const urdu = /[؀-ۿ]/.test(raw);
  const hindi = /[ऀ-ॿ]/.test(raw);
  // English pehchan exact alfaaz se, warna "thak" lafz "thank" se mil jata hai.
  const englishWords = new Set(['hello', 'hi', 'hey', 'how', 'what', 'who', 'thanks', 'thank', 'bye', 'please', 'good', 'help', 'weather', 'joke', 'you', 'are']);
  const english = !urdu && !hindi && q.split(' ').some((t) => englishWords.has(t));
  const say = (roman: string, ur?: string, en?: string, hi?: string) =>
    urdu && ur ? ur : hindi && hi ? hi : english && en ? en : roman;
  const nameBit = ctx.userName ? ` ${ctx.userName}` : '';
  const reply = (text: string, chips: string[] = QUICK, strong = false): ConvoReply => ({ text, chips, strong });

  // Haan / nahi, pichle sawal ke context se.
  // Sirf khaalis haan/nahi, warna "haan fees batao" ka fees sawal kho jayega.
  const yes = /^(haan|han|ji haan|ji|yes|bilkul|zaroor|ہاں|جی ہاں|जी हाँ|हाँ)(\s+(ji|sunao|batao|please))?$/.test(q);
  const no = /^(nahi|nahin|na|no|nope|نہیں|नहीं)(\s+(ji|shukriya|thanks))?$/.test(q);
  if ((yes || no) && ctx.pending) {
    const pending = ctx.pending;
    ctx.pending = undefined;
    if (no) return reply(say('Theek hai, koi baat nahi. Jab chahen pooch lein, main yahin hoon.',
      'ٹھیک ہے، کوئی بات نہیں۔ جب چاہیں پوچھ لیں، میں یہیں ہوں۔',
      'No problem at all. Ask whenever you like, I am right here.',
      'ठीक है, कोई बात नहीं। जब चाहें पूछ लें, मैं यहीं हूँ।'), QUICK, true);
    if (pending === 'joke') return reply('Ek talib ilm ne ustad se poocha: "Kitabain itni moti kyun hoti hain?" Ustad muskuraye: "Taake ilm ka wazan mehsoos ho, aur neend bhi door rahe!"', QUICK, true);
    if (pending === 'topics') return reply(say('Ji zaroor. Fees, admission, courses, teachers, hostel ya location, kis ke baare mein janna hai?',
      'جی ضرور۔ فیس، داخلہ، کورسز، اساتذہ، ہاسٹل یا لوکیشن، کس کے بارے میں جاننا ہے؟',
      'Of course. Fees, admission, courses, teachers, hostel or location, what would you like to know?',
      'जी ज़रूर। फीस, दाखिला, कोर्स, शिक्षक, हॉस्टल या स्थान, किसके बारे में जानना है?'), QUICK, true);
    if (pending === 'more') return reply(say('Ji, farmayein, kya poochna hai?',
      'جی، فرمائیں، کیا پوچھنا ہے؟', 'Yes please, what would you like to ask?', 'जी, फरमाइए, क्या पूछना है?'), QUICK, true);
    return reply(say('Ji, farmayein.', 'جی، فرمائیں۔', 'Yes, please go ahead.', 'जी, फरमाइए।'), QUICK, true);
  }
  if (yes && !ctx.pending) return reply(say('Ji, farmayein, kya janna chahte hain?',
    'جی، فرمائیں، کیا جاننا چاہتے ہیں؟', 'Yes, what would you like to know?', 'जी, फरमाइए, क्या जानना चाहते हैं?'), QUICK, true);
  if (no && !ctx.pending) return reply(say('Theek hai. Koi aur baat ho to bata dein.',
    'ٹھیک ہے۔ کوئی اور بات ہو تو بتا دیں۔', 'Alright. Let me know if there is anything else.', 'ठीक है। कोई और बात हो तो बता दें।'), QUICK, true);

  // Dobara batao / samajh nahi aaya: pichla jawab hi dohraya jaye.
  if (has(q, ['dobara batao', 'dobara bata', 'phir se batao', 'repeat', 'samajh nahi aaya', 'samajh nahi aya',
      'samajh ni aaya', 'samajh ni aya', 'samajh nahi', 'समझ नहीं आया', 'दोबारा बताओ', 'سمجھ نہیں آیا', 'دوبارہ بتاؤ'])) {
    if (ctx.lastBot) return reply(say('Koi baat nahi, dobara arz hai:\n\n', 'کوئی بات نہیں، دوبارہ عرض ہے:\n\n',
      'No problem, here it is again:\n\n', 'कोई बात नहीं, दोबारा अर्ज़ है:\n\n') + ctx.lastBot, QUICK, true);
    return reply(say('Maazrat, kis baare mein dobara bataun? Fees, admission, course ya teachers?',
      'معذرت، کس بارے میں دوبارہ بتاؤں؟ فیس، داخلہ، کورس یا اساتذہ؟',
      'Sorry, what should I repeat? Fees, admission, a course or teachers?',
      'माफ़ कीजिए, किस बारे में दोबारा बताऊँ? फीस, दाखिला, कोर्स या शिक्षक?'), QUICK, true);
  }

  // User ka naam yaad rakho aur pehchano.
  const nameMatch = raw.match(/(?:mera naam|my name is|میرا نام|मेरा नाम)\s+([A-Za-z؀-ۿऀ-ॿ]{2,}(?:\s+[A-Za-z؀-ۿऀ-ॿ]{2,})?)/i);
  if (nameMatch && !has(q, ['kya hai', 'کیا ہے', 'क्या है', 'what'])) {
    const captured = nameMatch[1].replace(/\s+(hai|ہے|है)$/i, '').trim();
    if (captured && !/^(kya|کیا|क्या)$/i.test(captured)) {
      ctx.userName = captured;
      return reply(say(`Khush aamdeed, ${captured}! Aap se mil kar khushi hui. Farmayein, Jamia ke baare mein kya janna hai?`,
        `خوش آمدید، ${captured}! آپ سے مل کر خوشی ہوئی۔ فرمائیں، جامعہ کے بارے میں کیا جاننا ہے؟`,
        `Welcome, ${captured}! Pleased to meet you. What would you like to know about the Jamia?`,
        `खुश आमदीद, ${captured}! आपसे मिलकर खुशी हुई। फरमाइए, जामिया के बारे में क्या जानना है?`));
    }
  }
  if (has(q, ['mera naam kya', 'mera naam yaad', 'میرا نام کیا', 'मेरा नाम क्या', 'my name'])) {
    return reply(ctx.userName
      ? say(`Aap ka naam ${ctx.userName} hai, aap ne khud bataya tha.`, `آپ کا نام ${ctx.userName} ہے، آپ نے خود بتایا تھا۔`,
          `Your name is ${ctx.userName}, you told me yourself.`, `आपका नाम ${ctx.userName} है, आपने खुद बताया था।`)
      : say('Aap ne abhi apna naam nahi bataya. Bata dein, yaad rakh lunga.',
          'آپ نے ابھی اپنا نام نہیں بتایا۔ بتا دیں، یاد رکھ لوں گا۔',
          'You have not told me your name yet. Tell me and I will remember it.',
          'आपने अभी अपना नाम नहीं बताया। बता दें, याद रख लूँगा।'), QUICK, true);
  }

  // Waqt, din, tareekh: asal ghari se, Pakistan ke waqt par.
  if (has(q, ['kitne baje', 'time kya', 'waqt kya', 'aaj konsa din', 'aaj ka din', 'aaj ki tareekh', 'tareekh kya',
      'what time', 'what day', 'today date', 'आज का दिन', 'समय क्या', 'آج کونسا دن', 'وقت کیا']) &&
      !has(q, ['class', 'classes', 'course', 'admission', 'daftar', 'office', 'jamia ka waqt'])) {
    const now = new Date();
    const fmt = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Karachi', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
      hour: 'numeric', minute: '2-digit', hour12: true,
    });
    const p: Record<string, string> = {};
    for (const part of fmt.formatToParts(now)) p[part.type] = part.value;
    const dinRoman: Record<string, string> = {
      Monday: 'Peer', Tuesday: 'Mangal', Wednesday: 'Budh', Thursday: 'Jumeraat',
      Friday: 'Jummah', Saturday: 'Hafta', Sunday: 'Itwaar',
    };
    return reply(say(`Aaj ${dinRoman[p.weekday] || p.weekday} hai, ${p.day} ${p.month} ${p.year}, aur Pakistan mein is waqt ${p.hour}:${p.minute} ${String(p.dayPeriod || '').toUpperCase()} hain.`,
      `آج ${p.weekday} ہے، ${p.day} ${p.month} ${p.year}، اور پاکستان میں اس وقت ${p.hour}:${p.minute} ${String(p.dayPeriod || '').toUpperCase()} ہیں۔`,
      `Today is ${p.weekday}, ${p.day} ${p.month} ${p.year}, and the time in Pakistan is ${p.hour}:${p.minute} ${String(p.dayPeriod || '').toUpperCase()}.`,
      `आज ${p.weekday} है, ${p.day} ${p.month} ${p.year}, और पाकिस्तान में इस समय ${p.hour}:${p.minute} ${String(p.dayPeriod || '').toUpperCase()} हैं।`), QUICK, true);
  }

  // Seedha hisaab kitab.
  const math = raw.match(/(\d+(?:\.\d+)?)\s*(\+|-|x|\*|\/|plus|minus|guna|taqseem|jama|जमा|गुणा)\s*(\d+(?:\.\d+)?)/i);
  if (math && has(q, ['kitne', 'kitna', 'hisaab', 'hisab', 'jawab', 'barabar', 'कितने', 'کتنے']) || (math && q.split(' ').length <= 5 && /\d/.test(raw))) {
    if (math) {
      const a = parseFloat(math[1]); const b = parseFloat(math[3]); const op = math[2].toLowerCase();
      let ans: number | null = null; let sym = op;
      if (op === '+' || op === 'plus' || op === 'jama' || op === 'जमा') { ans = a + b; sym = '+'; }
      else if (op === '-' || op === 'minus') { ans = a - b; sym = '−'; }
      else if (op === 'x' || op === '*' || op === 'guna' || op === 'गुणा') { ans = a * b; sym = '×'; }
      else if (op === '/' || op === 'taqseem') { ans = b === 0 ? null : a / b; sym = '÷'; }
      if (ans !== null) {
        const shown = Number.isInteger(ans) ? String(ans) : ans.toFixed(2);
        return reply(`${a} ${sym} ${b} = **${shown}**`, QUICK, true);
      }
      return reply(say('Sifar par taqseem nahi hoti, ye hisaab ka usool hai.',
        'صفر پر تقسیم نہیں ہوتی، یہ حساب کا اصول ہے۔', 'Division by zero is not possible.', 'शून्य से भाग नहीं होता।'), QUICK, true);
    }
  }

  // Mausam: live maloomat nahi, andaza nahi lagana.
  if (has(q, ['mausam', 'weather', 'barish hogi', 'garmi hai', 'sardi hai', 'मौसम', 'बारिश', 'موسم', 'بارش'])) {
    return reply(say('Mausam ki live maloomat mere paas nahi aati, is liye andaza nahi lagaunga. Mananwala ke mausam ke liye koi weather app dekh lein. Jamia ke baare mein kuch poochna ho to main hazir hoon.',
      'موسم کی لائیو معلومات میرے پاس نہیں آتی، اس لیے اندازہ نہیں لگاؤں گا۔ جامعہ کے بارے میں کچھ پوچھنا ہو تو میں حاضر ہوں۔',
      'I do not receive live weather information, so I will not guess. For Mananwala weather, please check a weather app. For anything about the Jamia, I am here.',
      'मौसम की लाइव जानकारी मेरे पास नहीं आती, इसलिए अंदाज़ा नहीं लगाऊँगा। जामिया के बारे में कुछ पूछना हो तो मैं हाज़िर हूँ।'));
  }

  // Salaam aur waqt ke hisaab se salaam.
  if (has(q, ['subah bakhair', 'good morning', 'صبح بخیر', 'शुभ प्रभात', 'सुप्रभात'])) {
    return reply(say(`Subah bakhair${nameBit}! Allah aap ka din barkat wala kare. Farmayein, kya janna hai?`,
      'صبح بخیر! اللہ آپ کا دن برکت والا کرے۔ فرمائیں، کیا جاننا ہے؟',
      'Good morning! May Allah bless your day. What would you like to know?',
      'सुप्रभात! अल्लाह आपका दिन बरकत वाला करे। फरमाइए, क्या जानना है?'));
  }
  if (has(q, ['shab bakhair', 'good night', 'شب بخیر', 'शुभ रात्रि'])) {
    return reply(say('Shab bakhair! Allah Hafiz, Allah aap ko sukoon wali neend ata farmaye.',
      'شب بخیر! اللہ حافظ، اللہ آپ کو سکون والی نیند عطا فرمائے۔',
      'Good night! May Allah grant you peaceful sleep.',
      'शुभ रात्रि! अल्लाह हाफ़िज़, अल्लाह आपको सुकून वाली नींद अता फरमाए।'));
  }
  if (has(q, ['assalam', 'salam alaikum', 'salaam', 'السلام علیکم', 'سلام علیکم', 'अस्सलाम'])) {
    ctx.greeted = true;
    return reply(say(`Wa Alaikum Assalam wa Rahmatullah${nameBit}! Khush aamdeed Jamia Sher-e-Rabbani mein. Farmayein, kya janna chahte hain?`,
      'وعلیکم السلام ورحمۃ اللہ! خوش آمدید جامعہ شیرِ ربانی میں۔ فرمائیں، کیا جاننا چاہتے ہیں؟',
      'Wa Alaikum Assalam wa Rahmatullah! Welcome to Jamia Sher-e-Rabbani. What would you like to know?',
      'वअलैकुम अस्सलाम व रहमतुल्लाह! खुश आमदीद जामिया शेर-ए-रब्बानी में। फरमाइए, क्या जानना चाहते हैं?'));
  }
  if (has(q, ['hello', 'hi', 'hey', 'namaste', 'नमस्ते'])) {
    return reply(say(`Assalam-o-Alaikum${nameBit}! Main Jamia Assistant hoon. Farmayein, kya janna hai?`,
      'السلام علیکم! میں جامعہ اسسٹنٹ ہوں۔ فرمائیں، کیا جاننا ہے؟',
      'Assalam-o-Alaikum! I am the Jamia Assistant. What would you like to know?',
      'अस्सलामु अलैकुम! मैं जामिया असिस्टेंट हूँ। फरमाइए, क्या जानना है?'));
  }

  // Haal chaal.
  if (has(q, ['kaise ho', 'kese ho', 'kaise hain', 'kya haal', 'haal chaal', 'how are you', 'kaisa hai tu', 'کیسے ہو', 'کیسے ہیں', 'کیا حال', 'कैसे हो', 'कैसे हैं', 'क्या हाल'])) {
    return reply(say(`Alhamdulillah, main bilkul theek hoon${nameBit}. Aap sunayein, aap kaise hain?`,
      'الحمدللہ، میں بالکل ٹھیک ہوں۔ آپ سنائیں، آپ کیسے ہیں؟',
      'Alhamdulillah, I am doing well. How are you?',
      'अलहमदुलिल्लाह, मैं बिल्कुल ठीक हूँ। आप सुनाइए, आप कैसे हैं?'));
  }
  if (has(q, ['main theek hoon', 'main theek hun', 'mein theek', 'main bhi theek', 'alhamdulillah theek', 'i am fine', 'मैं ठीक हूँ', 'میں ٹھیک ہوں'])) {
    return reply(say('MashaAllah, sun kar khushi hui. Allah aap ko hamesha theek rakhe. Farmayein, Jamia ke baare mein kya janna hai?',
      'ماشاءاللہ، سن کر خوشی ہوئی۔ اللہ آپ کو ہمیشہ ٹھیک رکھے۔ فرمائیں، جامعہ کے بارے میں کیا جاننا ہے؟',
      'MashaAllah, glad to hear that. May Allah always keep you well. What would you like to know about the Jamia?',
      'माशाअल्लाह, सुनकर खुशी हुई। अल्लाह आपको हमेशा ठीक रखे। फरमाइए, जामिया के बारे में क्या जानना है?'));
  }
  if (has(q, ['kya kar rahe ho', 'kya kar rahay ho', 'what are you doing', 'کیا کر رہے ہو', 'क्या कर रहे हो'])) {
    return reply(say('Bas aap ki khidmat mein hazir hoon, sawalon ke jawab de raha hoon. Aap farmayein, kya poochna hai?',
      'بس آپ کی خدمت میں حاضر ہوں، سوالوں کے جواب دے رہا ہوں۔ آپ فرمائیں، کیا پوچھنا ہے؟',
      'I am here serving you, answering questions. What would you like to ask?',
      'बस आपकी खिदमत में हाज़िर हूँ, सवालों के जवाब दे रहा हूँ। आप फरमाइए, क्या पूछना है?'));
  }

  // Pehchan.
  if (has(q, ['aap kon', 'tum kon', 'aap kaun', 'tum kaun', 'who are you', 'aap ka naam', 'tumhara naam', 'your name',
      'آپ کون', 'تم کون', 'آپ کا نام', 'आप कौन', 'तुम कौन', 'आपका नाम'])) {
    return reply(say('Main Jamia Assistant hoon, Jamia Sher-e-Rabbani Mananwala ki website ka AI madadgaar. Fees, admission, courses aur teachers ki maloomat deta hoon, aur aam guftagu bhi kar leta hoon.',
      'میں جامعہ اسسٹنٹ ہوں، جامعہ شیرِ ربانی مانانوالہ کی ویب سائٹ کا اے آئی مددگار۔ فیس، داخلہ، کورسز اور اساتذہ کی معلومات دیتا ہوں، اور عام گفتگو بھی کر لیتا ہوں۔',
      'I am the Jamia Assistant, the AI helper on the Jamia Sher-e-Rabbani Mananwala website. I share information about fees, admission, courses and teachers, and I can chat too.',
      'मैं जामिया असिस्टेंट हूँ, जामिया शेर-ए-रब्बानी मानानवाला की वेबसाइट का AI मददगार। फीस, दाखिला, कोर्स और शिक्षकों की जानकारी देता हूँ, और आम बातचीत भी कर लेता हूँ।'));
  }
  if (has(q, ['insan ho', 'insaan ho', 'robot ho', 'ai ho', 'machine ho', 'are you human', 'انسان ہو', 'روبوٹ', 'इंसान हो', 'रोबोट'])) {
    return reply(say('Main insan nahi hoon, ek AI assistant hoon jo Jamia ki website par aap ki rehnumai ke liye hai. Jo maloomat website par hai, wohi batata hoon, khud se kuch nahi banata.',
      'میں انسان نہیں ہوں، ایک اے آئی اسسٹنٹ ہوں جو جامعہ کی ویب سائٹ پر آپ کی رہنمائی کے لیے ہے۔ جو معلومات ویب سائٹ پر ہے، وہی بتاتا ہوں، خود سے کچھ نہیں بناتا۔',
      'I am not a human, I am an AI assistant on the Jamia website to guide you. I only share what is on the website, I do not make things up.',
      'मैं इंसान नहीं हूँ, एक AI असिस्टेंट हूँ जो जामिया की वेबसाइट पर आपकी रहनुमाई के लिए है। जो जानकारी वेबसाइट पर है, वही बताता हूँ, खुद से कुछ नहीं बनाता।'));
  }
  if (has(q, ['kahan se ho', 'kahan rehte ho', 'where are you from', 'کہاں سے ہو', 'कहाँ से हो'])) {
    return reply(say('Main Jamia Sher-e-Rabbani, Mananwala ki website par rehta hoon, yahin aap ki khidmat karta hoon.',
      'میں جامعہ شیرِ ربانی، مانانوالہ کی ویب سائٹ پر رہتا ہوں، یہیں آپ کی خدمت کرتا ہوں۔',
      'I live on the Jamia Sher-e-Rabbani, Mananwala website, right here serving you.',
      'मैं जामिया शेर-ए-रब्बानी, मानानवाला की वेबसाइट पर रहता हूँ, यहीं आपकी खिदमत करता हूँ।'));
  }
  if (has(q, ['umar kitni', 'tumhari umar', 'aap ki umar', 'how old', 'عمر کتنی', 'उम्र कितनी'])) {
    return reply(say('Meri koi umar nahi, main ek program hoon. Albata Jamia ki bunyad 1992 mein rakhi gayi thi.',
      'میری کوئی عمر نہیں، میں ایک پروگرام ہوں۔ البتہ جامعہ کی بنیاد 1992 میں رکھی گئی تھی۔',
      'I have no age, I am a program. The Jamia itself was founded in 1992.',
      'मेरी कोई उम्र नहीं, मैं एक प्रोग्राम हूँ। अलबत्ता जामिया की बुनियाद 1992 में रखी गई थी।'));
  }

  // Madad aur salahiyat.
  if (has(q, ['madad chahiye', 'madad karo', 'help me', 'help chahiye', 'kya kar sakte ho', 'kya kar saktay ho',
      'what can you do', 'مدد چاہیے', 'کیا کر سکتے ہو', 'मदद चाहिए', 'क्या कर सकते हो'])) {
    ctx.pending = 'topics';
    return reply(say('Ji zaroor, main hazir hoon. Main ye bata sakta hoon:\n• Fees, har class ki, admin dashboard ke data se\n• Admission ki tareekhein, documents aur tareeqa\n• Courses ki tafseel aur mazameen\n• Teachers aur Shoba Banat ki asatiza\n• Hostel, location aur rabta\nKis cheez se shuru karein?',
      'جی ضرور، میں حاضر ہوں۔ میں فیس، داخلہ، کورسز، اساتذہ، ہاسٹل اور لوکیشن کی معلومات دے سکتا ہوں۔ کس چیز سے شروع کریں؟',
      'Of course, I am here to help. I can tell you about fees for every class, admission dates and documents, course details, teachers, hostel, location and contact. Where shall we start?',
      'जी ज़रूर, मैं हाज़िर हूँ। मैं फीस, दाखिला, कोर्स, शिक्षक, हॉस्टल और स्थान की जानकारी दे सकता हूँ। किस चीज़ से शुरू करें?'));
  }

  // Shukriya, alwida, mubarak, deeni alfaaz.
  if (has(q, ['shukriya', 'thanks', 'thank you', 'jazakallah', 'jazak allah', 'شکریہ', 'جزاک اللہ', 'धन्यवाद', 'शुक्रिया'])) {
    return reply(say(`Wa iyyakum${nameBit}! Khushi hui ke madad ho saki. Aur kuch chahiye ho to pooch lein.`,
      'وایاکم! خوشی ہوئی کہ مدد ہو سکی۔ اور کچھ چاہیے ہو تو پوچھ لیں۔',
      'Wa iyyakum! Glad I could help. Ask if you need anything else.',
      'वइय्यकुम! खुशी हुई कि मदद हो सकी। और कुछ चाहिए हो तो पूछ लें।'));
  }
  if (has(q, ['allah hafiz', 'khuda hafiz', 'bye', 'alwida', 'phir milenge', 'اللہ حافظ', 'خدا حافظ', 'अल्लाह हाफ़िज़', 'अलविदा'])) {
    // strong, warna "Hafiz" lafz Hifz course ka jawab kheench leta hai.
    return reply(say(`Allah Hafiz${nameBit}! Allah aap ki hifazat farmaye. Jab chahen, main yahin milunga.`,
      'اللہ حافظ! اللہ آپ کی حفاظت فرمائے۔ جب چاہیں، میں یہیں ملوں گا۔',
      'Allah Hafiz! May Allah protect you. I will be right here whenever you return.',
      'अल्लाह हाफ़िज़! अल्लाह आपकी हिफ़ाज़त फरमाए। जब चाहें, मैं यहीं मिलूँगा।'), QUICK, true);
  }
  if (has(q, ['eid mubarak', 'ramadan mubarak', 'jummah mubarak', 'jumma mubarak', 'mubarak ho', 'مبارک ہو', 'عید مبارک', 'मुबारक हो', 'ईद मुबारक'])) {
    return reply(say('Khair Mubarak! Aap ko bhi bohat bohat mubarak ho. Allah qabool farmaye.',
      'خیر مبارک! آپ کو بھی بہت بہت مبارک ہو۔ اللہ قبول فرمائے۔',
      'Khair Mubarak! Many congratulations to you too. May Allah accept it.',
      'खैर मुबारक! आपको भी बहुत बहुत मुबारक हो। अल्लाह कबूल फरमाए।'));
  }
  if (has(q, ['inshaallah', 'insha allah', 'ان شاء اللہ', 'इंशाअल्लाह'])) {
    return reply(say('InshaAllah, Allah aasani farmaye. Kuch aur poochna ho to bata dein.',
      'ان شاء اللہ، اللہ آسانی فرمائے۔ کچھ اور پوچھنا ہو تو بتا دیں۔',
      'InshaAllah, may Allah make it easy. Let me know if you need anything else.',
      'इंशाअल्लाह, अल्लाह आसानी फरमाए। कुछ और पूछना हो तो बता दें।'));
  }
  if (has(q, ['mashaallah', 'masha allah', 'subhanallah', 'alhamdulillah', 'ماشاءاللہ', 'سبحان اللہ', 'الحمدللہ', 'माशाअल्लाह', 'अलहमदुलिल्लाह'])) {
    return reply(say('Alhamdulillah! Allah mazeed barkat ata farmaye.',
      'الحمدللہ! اللہ مزید برکت عطا فرمائے۔', 'Alhamdulillah! May Allah grant more blessings.',
      'अलहमदुलिल्लाह! अल्लाह मज़ीद बरकत अता फरमाए।'));
  }
  if (has(q, ['dua karo', 'dua karna', 'mere liye dua', 'dua ki darkhwast', 'دعا کرو', 'میرے لیے دعا', 'दुआ करो', 'मेरे लिए दुआ'])) {
    return reply(say('Allah aap ki har jaiz murad poori farmaye, sehat, sukoon aur ilm mein barkat ata kare. Ameen.',
      'اللہ آپ کی ہر جائز مراد پوری فرمائے، صحت، سکون اور علم میں برکت عطا کرے۔ آمین۔',
      'May Allah fulfil your every lawful wish and bless you with health, peace and knowledge. Ameen.',
      'अल्लाह आपकी हर जायज़ मुराद पूरी फरमाए, सेहत, सुकून और इल्म में बरकत अता करे। आमीन।'));
  }
  if (/^(ameen|aameen|آمین|आमीन)\b/.test(q)) {
    return reply(say('Ameen, summa ameen. Allah qabool farmaye.',
      'آمین، ثم آمین۔ اللہ قبول فرمائے۔', 'Ameen, summa ameen. May Allah accept it.', 'आमीन, सुम्मा आमीन। अल्लाह कबूल फरमाए।'));
  }

  // Mazak, hansi, bore, thakan, pareshaani.
  if (has(q, ['mazak sunao', 'koi mazak', 'joke sunao', 'joke', 'hansao', 'مذاق سناؤ', 'मज़ाक सुनाओ', 'चुटकुला'])) {
    return reply('Ek talib ilm ne ustad se poocha: "Kitabain itni moti kyun hoti hain?" Ustad muskuraye: "Taake ilm ka wazan mehsoos ho, aur neend bhi door rahe!"');
  }
  if (/^(haha|hehe|lol|hahaha|ہاہا|हाहा)/.test(q)) {
    return reply(say('Aap ki hansi dekh kar khushi hui! Aur farmayein, kya poochna hai?',
      'آپ کی ہنسی دیکھ کر خوشی ہوئی! اور فرمائیں، کیا پوچھنا ہے؟',
      'Glad to see you laughing! What else would you like to ask?',
      'आपकी हंसी देखकर खुशी हुई! और फरमाइए, क्या पूछना है?'));
  }
  if (has(q, ['bore ho', 'boring', 'dil nahi lag', 'بور ہو', 'बोर हो'])) {
    ctx.pending = 'joke';
    return reply(say('Chalein, dil behla lete hain. Ek halka sa mazak sunaoon, ya Jamia ke kisi course ki dilchasp baat bataun?',
      'چلیں، دل بہلا لیتے ہیں۔ ایک ہلکا سا مذاق سناؤں، یا جامعہ کے کسی کورس کی دلچسپ بات بتاؤں؟',
      'Let us lighten the mood. Shall I tell a light joke, or something interesting about a Jamia course?',
      'चलिए, दिल बहला लेते हैं। एक हल्का सा मज़ाक सुनाऊँ, या जामिया के किसी कोर्स की दिलचस्प बात बताऊँ?'));
  }
  if (has(q, ['thak gaya', 'thak gayi', 'neend aa rahi', 'neend arahi', 'تھک گیا', 'نیند آ رہی', 'थक गया', 'नींद आ रही'])) {
    return reply(say('Allah aap ko araam ata farmaye. Thodi dair araam kar lein, sehat sab se pehle hai. Main yahin hoon, jab dil kare baat kar lein.',
      'اللہ آپ کو آرام عطا فرمائے۔ تھوڑی دیر آرام کر لیں، صحت سب سے پہلے ہے۔',
      'May Allah grant you rest. Take a little break, health comes first. I am right here whenever you wish to talk.',
      'अल्लाह आपको आराम अता फरमाए। थोड़ी देर आराम कर लें, सेहत सबसे पहले है।'));
  }
  if (has(q, ['pareshan hoon', 'pareshan hun', 'tension hai', 'udaas hoon', 'پریشان ہوں', 'परेशान हूँ'])) {
    return reply(say('Allah aap ki pareshani door farmaye aur dil ko sukoon de. Har mushkil ke baad aasani hai. Agar Jamia se mutaliq koi baat pareshan kar rahi hai to bata dein, rehnumai kar dunga.',
      'اللہ آپ کی پریشانی دور فرمائے اور دل کو سکون دے۔ ہر مشکل کے بعد آسانی ہے۔',
      'May Allah remove your worry and give your heart peace. After every hardship comes ease. If something about the Jamia is worrying you, tell me and I will guide you.',
      'अल्लाह आपकी परेशानी दूर फरमाए और दिल को सुकून दे। हर मुश्किल के बाद आसानी है।'));
  }
  if (has(q, ['khana khaya', 'khana kha liya', 'کھانا کھایا', 'खाना खाया'])) {
    return reply(say('Main to khana nahi khata, main ek program hoon. Aap ne khaya? Sehat ka khayal rakhein.',
      'میں تو کھانا نہیں کھاتا، میں ایک پروگرام ہوں۔ آپ نے کھایا؟ صحت کا خیال رکھیں۔',
      'I do not eat, I am a program. Have you eaten? Take care of your health.',
      'मैं तो खाना नहीं खाता, मैं एक प्रोग्राम हूँ। आपने खाया? सेहत का ख्याल रखें।'));
  }
  if (has(q, ['pasandeeda rang', 'favorite color', 'favourite colour', 'پسندیدہ رنگ', 'पसंदीदा रंग'])) {
    return reply(say('Mera pasandeeda rang sabz hai, Jamia ka rang jo hai. Aap ka konsa hai?',
      'میرا پسندیدہ رنگ سبز ہے، جامعہ کا رنگ جو ہے۔ آپ کا کونسا ہے؟',
      'My favourite colour is green, the colour of the Jamia. What is yours?',
      'मेरा पसंदीदा रंग सब्ज़ है, जामिया का रंग जो है। आपका कौनसा है?'));
  }
  if (has(q, ['dost banoge', 'dost bano', 'mere dost', 'دوست بنو', 'दोस्त बनोगे'])) {
    return reply(say('Bilkul, main aap ka dost aur madadgaar hoon. Jab chahen baat karein, sawal poochain.',
      'بالکل، میں آپ کا دوست اور مددگار ہوں۔ جب چاہیں بات کریں، سوال پوچھیں۔',
      'Of course, I am your friend and helper. Talk or ask whenever you like.',
      'बिल्कुल, मैं आपका दोस्त और मददगार हूँ। जब चाहें बात करें, सवाल पूछें।'));
  }

  // Chhoti tasdeeq: achha, theek hai, samajh gaya, ok.
  if (/^(achha|acha|accha|theek hai|theek|thik hai|sahi hai|sahi|ok|okay|samajh gaya|samajh gayi|zabardast|bohat khoob|اچھا|ٹھیک ہے|سمجھ گیا|अच्छा|ठीक है|समझ गया)\b/.test(q) && q.split(' ').length <= 5) {
    ctx.pending = 'more';
    return reply(say('Theek hai. Aur kuch janna hai?',
      'ٹھیک ہے۔ اور کچھ جاننا ہے؟', 'Alright. Anything else you would like to know?', 'ठीक है। और कुछ जानना है?'));
  }
  if (/^(kyun|kyu|why|کیوں|क्यों)\b/.test(q) && q.split(' ').length <= 3) {
    return reply(say('Kis baare mein kyun pooch rahe hain? Zara sa bata dein, phir wajah samjha deta hoon.',
      'کس بارے میں کیوں پوچھ رہے ہیں؟ ذرا سا بتا دیں، پھر وجہ سمجھا دیتا ہوں۔',
      'Why about what, exactly? Tell me a little more and I will explain.',
      'किस बारे में क्यों पूछ रहे हैं? ज़रा सा बता दें, फिर वजह समझा देता हूँ।'), QUICK, true);
  }

  return null;
}

function answerInner(raw: string, data: BotData, ctx: Ctx): { text: string; chips: string[] } {
  const q = norm(raw);
  const words = q.split(' ').filter(Boolean);
  const parts: { key: string; pos: number; text: string }[] = [];
  const push = (key: string, pos: number, text: string) => {
    if (!parts.some((p) => p.key === key)) parts.push({ key, pos, text });
  };
  let nextChips = QUICK;

  const cls = findClass(q);
  const courseId = findCourse(q);
  const namedTeacher = findTeacher(q);
  const section = has(q, ['talibat', 'female', 'ladies', 'banat', 'khawateen', 'mahila', 'طالبات', 'بنات', 'महिला'])
    ? 'talibat'
    : has(q, ['tulba', 'male', 'boys', 'طلبہ']) ? 'tulba' : undefined;

  const feeWords = ['fee', 'fees', 'fess', 'feez', 'charges', 'charge', 'kharcha', 'kharch', 'cost', 'price', 'qeemat', 'فیس', 'फीस', 'शुल्क'];
  const admissionWords = ['admission', 'admisson', 'admision', 'dakhla', 'dakhila', 'apply', 'enroll', 'داخلہ', 'दाखिला', 'प्रवेश', 'एडमिशन'];
  const docsWords = ['document', 'documents', 'kagaz', 'kaghaz', 'requirements', 'requirement', 'دستاویز', 'کاغذات', 'दस्तावेज़', 'कागजात'];
  const teacherWords = ['teacher', 'teachers', 'teachr', 'ustad', 'ustaz', 'faculty', 'professor', 'asatiza', 'shikshak', 'adhyapak', 'استاد', 'اساتذہ', 'ٹیچر', 'शिक्षक', 'अध्यापक'];
  const femaleWords = ['female', 'talibat', 'banat', 'ladies', 'ustani', 'muallima', 'khawateen', 'mahila', 'بنات', 'طالبات', 'معلمہ', 'महिला'];
  const hostelWords = ['hostel', 'hostle', 'rehaish', 'rehais', 'chhatravas', 'ہاسٹل', 'رہائش', 'छात्रावास', 'हॉस्टल'];
  const courseWords = ['course', 'courses', 'shoba', 'shobay', 'program', 'programs', 'کورس', 'شعبہ', 'पाठ्यक्रम'];
  const contentWords = ['parhaya', 'padhaya', 'parhai', 'padhai', 'subject', 'subjects', 'mazameen', 'syllabus', 'nisaab', 'مضامین', 'نصاب', 'विषय', 'पढ़ाया'];
  const locationWords = ['location', 'locaton', 'address', 'pata', 'map', 'maps', 'rasta', 'پتہ', 'पता', 'स्थान'];
  const contactWords = ['contact', 'rabta', 'phone', 'number', 'whatsapp', 'email', 'call', 'رابطہ', 'نمبر', 'संपर्क', 'नंबर'];
  const timingWords = ['timing', 'timings', 'auqat', 'waqt', 'اوقات', 'وقت', 'समय'];
  const countWords = ['kitni', 'kitna', 'kitne', 'kitnay', 'tadaad', 'how many', 'कितनी', 'कितने', 'संख्या'];
  const listWords = ['list', 'kon kon', 'kaun kaun', 'tamam', 'sab ki', 'sab ke', 'all', 'کون کون', 'कौन कौन', 'सभी'];

  const wantsHostel = has(q, hostelWords);
  const wantsFood = has(q, ['khana', 'taam', 'mess', 'کھانا', 'खाना']);
  const wantsAdmission = has(q, admissionWords);
  const wantsDocs = has(q, docsWords);
  const wantsFemale = has(q, femaleWords);
  const wantsTeacher = has(q, teacherWords) || !!namedTeacher || has(q, ['principal', 'prinsapal', 'پرنسپل', 'प्रधानाचार्य']);
  const wantsCourseList = has(q, courseWords) && !courseId;
  const wantsContent = has(q, contentWords);
  const wantsLocation = has(q, locationWords) ||
    (has(q, ['kahan', 'کہاں', 'कहाँ']) && has(q, ['jamia', 'جامعہ', 'waqay', 'located', 'situated', 'madrasa']));
  const wantsContact = has(q, contactWords);
  const wantsTiming = has(q, timingWords);
  const wantsCount = has(q, countWords);
  const wantsList = has(q, listWords);
  const wantsWhen = has(q, ['kab', 'when', 'date', 'tareekh', 'last date', 'کب', 'तारीख', 'कब']);
  const wantsHow = has(q, ['kaise', 'kese', 'tareeqa', 'process', 'procedure', 'steps', 'کیسے', 'طریقہ', 'कैसे', 'तरीका']);
  const wantsAbout = has(q, ['about', 'taaruf', 'history', 'tareekh e jamia', 'founder', 'bani', 'kab bana', 'affiliation', 'ilhaaq', 'hec', 'wafaq', 'تعارف', 'تاریخ', 'بانی', 'इतिहास']);
  const wantsDonation = has(q, ['donation', 'donate', 'zakat', 'sadqa', 'sadaqah', 'atiya', 'atiyaat', 'عطیہ', 'زکوٰۃ', 'صدقہ', 'दान', 'ज़कात']);
  const wantsResult = has(q, ['result', 'roll number', 'roll slip', 'marks', 'نتیجہ', 'رزلٹ', 'परिणाम']);
  const wantsNews = has(q, ['news', 'event', 'events', 'khabar', 'khabrain', 'announcement', 'خبر', 'تقریب', 'समाचार']);
  const wantsFree = has(q, ['muft', 'free', 'wazifa', 'scholarship', 'mustahiq', 'discount', 'riayat', 'مفت', 'وظیفہ', 'मुफ्त', 'छात्रवृत्ति']);
  const wantsLibrary = has(q, ['library', 'kutub khana', 'لائبریری', 'पुस्तकालय']);
  const wantsDegree = has(q, ['degree', 'certificate', 'sanad', 'asnad', 'سند', 'ڈگری', 'डिग्री']);
  const greeting = has(q, ['salam', 'assalam', 'hello', 'السلام', 'سلام', 'नमस्ते']);
  const thanks = has(q, ['shukriya', 'thanks', 'thank', 'jazak', 'شکریہ', 'धन्यवाद']);
  const followUp = /^(aur|or|and|phir|to|uski|iski|us ka|is ka|uska|iska|wo|yeh|ye)\b/.test(q) || words.length <= 3;

  // Fees ka irada sirf fee wale alfaaz se banta hai. "kitni" akela fee nahi hai,
  // warna "female teachers kitni hain" par fee list aa jati thi.
  let wantsFee = has(q, feeWords);
  const wantsDurationQ = has(q, ['muddat', 'duration', 'kitne saal', 'kitna arsa', 'अवधि', 'कितने साल']);
  if (!wantsFee && wantsCount && (cls || courseId) && !wantsTeacher && !wantsAdmission && !wantsHostel &&
      !wantsDurationQ && !wantsContent) wantsFee = true;
  if (!wantsFee && followUp && ctx.topic === 'fees' && wantsHostel) wantsFee = true;
  if (!wantsFee && followUp && words.length <= 3 && wantsCount && ctx.cls) wantsFee = true;

  const effCls = cls || (followUp && (wantsFee || wantsAdmission) ? ctx.cls : undefined);
  const effCourse = courseId || (followUp && (wantsContent || wantsTiming || wantsFee) ? ctx.courseId : undefined);
  const effSection = section || (followUp ? ctx.section : undefined);

  const anyIntent = wantsFee || wantsAdmission || wantsDocs || wantsTeacher || wantsHostel || wantsFood ||
    wantsCourseList || !!courseId || wantsContent || wantsLocation || wantsContact || wantsTiming ||
    wantsAbout || wantsDonation || wantsResult || wantsNews || wantsFree || wantsLibrary || wantsDegree;

  // Normal guftagu pehle pehchano. Jamia ka sawal saath ho to data wala
  // jawab chalega, sirf salaam/shukriya ka chhota sa jawab aage jud jayega.
  const convo = conversationAnswer(raw, q, ctx);
  if (convo && (convo.strong || !anyIntent)) {
    return { text: convo.text, chips: convo.chips };
  }
  const friendlyPrefix = greeting
    ? 'Wa Alaikum Assalam! '
    : thanks
      ? 'Wa iyyakum! '
      : '';

  // Teachers: naam ya ohda poocha to sirf wohi shakhs. Tadaad poochi to sirf tadaad.
  if (wantsTeacher) {
    if (namedTeacher) {
      push('teacher-named', posOf(q, namedTeacher.keys), teacherCard(namedTeacher));
    }
    if (has(q, ['principal', 'prinsapal', 'پرنسپل', 'प्रधानाचार्य']) && !namedTeacher) {
      push('principal', posOf(q, ['principal', 'پرنسپل']),
        '**Shoba Banat ki Principal**\nمحترمہ نسرین اختر، پرنسپل شعبہ بنات');
    }
    if (wantsFemale && !namedTeacher) {
      if (wantsCount && !wantsList) {
        push('female-count', posOf(q, femaleWords),
          `**Female teachers**\nShoba Banat mein kul ${FEMALE_TEACHERS.length} asatiza hain. Principal محترمہ نسرین اختر hain.`);
      } else {
        push('female-list', posOf(q, femaleWords),
          '**Shoba Banat ki asatiza**\n' + FEMALE_TEACHERS.map((t) => '• ' + t).join('\n'));
      }
    } else if (wantsFemale && namedTeacher) {
      // Maslan: "Vice Chancellor kon hain aur female teachers kitni hain?"
      if (wantsCount && !wantsList) {
        push('female-count', posOf(q, femaleWords),
          `**Female teachers**\nShoba Banat mein kul ${FEMALE_TEACHERS.length} asatiza hain. Principal محترمہ نسرین اختر hain.`);
      } else {
        push('female-list', posOf(q, femaleWords),
          '**Shoba Banat ki asatiza**\n' + FEMALE_TEACHERS.map((t) => '• ' + t).join('\n'));
      }
    }
    if (!namedTeacher && !wantsFemale && !has(q, ['principal', 'prinsapal', 'پرنسپل'])) {
      if (effCourse && COURSE_TEACHER_KEYS[effCourse]) {
        const rel = TEACHERS.filter((t) => COURSE_TEACHER_KEYS[effCourse].some((k) => t.keys.includes(k)));
        push('course-teachers', posOf(q, teacherWords),
          '**Is shobay ke asatiza**\n' + rel.map((t) => `• **${t.name}**\n  ${t.role}`).join('\n'));
      } else if (wantsCount && !wantsList) {
        push('teacher-count', posOf(q, teacherWords),
          `**Asatiza ki tadaad**\nWebsite par ${TEACHERS.length} asatiza o intizamia darj hain, aur Shoba Banat mein ${FEMALE_TEACHERS.length} asatiza alag hain.`);
      } else {
        const lines = ['**Jamia ke asatiza aur intizamia**'];
        for (const t of TEACHERS) lines.push(`• **${t.name}**\n  ${t.role}`);
        if (data.apiFaculty.length) {
          const extra = data.apiFaculty.filter((f) => f.name)
            .map((f) => `• **${f.name}**${f.designation ? `\n  ${f.designation}` : ''}`);
          if (extra.length) lines.push('**Website par darj mazeed faculty**\n' + extra.join('\n'));
        }
        lines.push('Shoba Banat ki asatiza ke liye "female teachers" likh dein.');
        push('teacher-list', posOf(q, teacherWords), lines.join('\n'));
      }
    }
    nextChips = ['Female teachers', 'Courses', 'Admission', 'Contact'];
  }

  // Fees
  if (wantsFee) {
    const mode: FeeMode = has(q, ['monthly', 'mahana', 'mahina', 'ماہانہ', 'मासिक']) ? 'monthly'
      : has(q, ['phase', 'qist', 'aqsaat', 'installment', 'قسط', 'किस्त']) ? 'phase'
      : has(q, ['admission fee', 'dakhla fee']) ? 'admission' : 'all';
    if (wantsHostel && !cls && !courseId) {
      push('hostel-fee', posOf(q, hostelWords),
        '**Hostel ki fees**\nHostel ki alag fees website ya admin dashboard mein darj nahi hai, is liye main andaza nahi laga sakta. ' +
        'Class ki fees alag hai, class ka naam bata dein to wo bata deta hoon.\n' + CONTACT_LINE);
    } else if (effCls) {
      push('fees', posOf(q, feeWords), classFees(data, effCls, effSection, mode));
    } else if (effCourse === 1) {
      push('fees', posOf(q, feeWords), classFees(data, 'Hifz-ul-Quran', effSection, mode));
    } else if (effCourse === 3) {
      push('fees', posOf(q, feeWords), classFees(data, "Tajweed-o-Qira'at", effSection, mode));
    } else if (effCourse === 5) {
      push('fees', posOf(q, feeWords),
        classFees(data, 'Takhassus Awal', effSection, mode) + '\n\n' + classFees(data, 'Takhassus Dom', effSection, mode));
    } else if (effCourse === 7) {
      push('fees', posOf(q, feeWords),
        classFees(data, 'Almiya Khasusi Part One', effSection, mode) + '\n\n' + classFees(data, 'Almiya Khasusi Part Two', effSection, mode));
    } else if (effCourse) {
      push('fees', posOf(q, feeWords),
        'Is course ki fees class ke hisaab se hai. Apni class ka naam bata dein, maslan "Alamiya Awal" ya "Sanawiya Khasa Dom", to exact fees bata deta hoon.');
    } else {
      push('fees', posOf(q, feeWords), generalFees(data, wantsList || has(q, ['tamam classes', 'sab classes', 'har class'])));
    }
    nextChips = ['Admission', 'Hostel', 'Courses', 'Contact'];
  }

  // Admission: kab poocha to tareekhein, tareeqa poocha to marhalay, aam sawal par mukhtasar.
  if (wantsAdmission) {
    if (wantsHow && !wantsWhen) {
      push('admission-how', posOf(q, admissionWords), ADMISSION_STEPS);
    } else if (wantsWhen || wantsDocs || wantsFee || parts.length) {
      push('admission-when', posOf(q, admissionWords), admissionWhen(data));
    } else {
      push('admission', posOf(q, admissionWords),
        admissionWhen(data) + '\n\nDocuments ya admission ke tareeqay ke baare mein poochna ho to bata dein.');
    }
    nextChips = ['Fees', 'Documents', 'Courses', 'Location'];
  }
  if (wantsDocs) {
    push('docs', posOf(q, docsWords), docsAnswer(data));
    nextChips = ['Admission', 'Fees', 'Contact'];
  }

  // Courses: content poocha to sirf mazameen, fees/admission ke saath course detail nahi thoonsna.
  if (!wantsFee && !wantsTeacher) {
    if (effCourse && (wantsContent || has(q, courseWords) || words.length <= 6 || wantsTiming === false)) {
      if (wantsContent || has(q, courseWords) || !wantsAdmission) {
        push('course', posOf(q, [...(COURSE_KEYS[effCourse] || []), ...contentWords]), courseAnswer(effCourse, q));
        nextChips = ['Fees', 'Admission', 'Teachers', 'Hostel'];
      }
    } else if (wantsCourseList || (wantsContent && !effCourse)) {
      push('courses', posOf(q, courseWords), coursesList());
      nextChips = ['Hifz course', 'Dars-e-Nizami', 'Mufti course', 'Fees'];
    }
  }

  // Hostel: fees wala sawal upar handle ho gaya, yahan sirf sahoolat.
  if ((wantsHostel || wantsFood) && !wantsFee) {
    push('hostel', posOf(q, hostelWords),
      '**Hostel, rehaish aur khana**\n' +
      '• Door daraz ke talba o talibat ke liye pur-aman aur mayari hostel ka intizam mojood hai\n' +
      '• Baqaida khana aur security ka intizam hai\n' +
      '• Talba aur talibat ke liye alag alag purdah-dar aur mehfooz campus\n' +
      '• Mustahiq talba ke liye sadqat fund se rehaish aur kifalat ki gunjaish hai');
    nextChips = ['Fees', 'Admission', 'Location', 'Contact'];
  }
  if (wantsFree && !wantsFee && !wantsHostel) {
    push('free', posOf(q, ['muft', 'free', 'wazifa', 'scholarship', 'mustahiq', 'مفت']),
      '**Mustahiq talba ke liye sahoolat**\nFees munasib aur asaan aqsaat mein hai. ' +
      'Mustahiq aur nadar talba ke liye sadqat o khairat fund se taleem, kutub, rehaish aur mukammal kifalat ki khusoosi gunjaish rakhi jati hai.\n' + CONTACT_LINE);
  }
  if (wantsTiming && !wantsAdmission) {
    push('timing', posOf(q, timingWords),
      '**Auqat**\nKhasoosi Dars-e-Nizami (college o university talba aur mulazmeen ke liye) ki classes shaam ke auqat aur weekend par hoti hain. ' +
      'Baqi classes aur daftar ke exact auqat website par darj nahi hain.\n' + CONTACT_LINE);
  }
  if (wantsAbout) { push('about', posOf(q, ['about', 'taaruf', 'history', 'founder', 'bani']), ABOUT); nextChips = ['Courses', 'Teachers', 'Admission', 'Location']; }
  if (wantsDonation) { push('donation', posOf(q, ['donation', 'zakat', 'sadqa', 'atiya']), DONATIONS); }
  if (wantsResult) {
    push('result', posOf(q, ['result', 'roll']),
      '**Result aur roll number slip**\nResult website ke Records aur Wafaq Results page par dekha ja sakta hai, roll number slip bhi website se milti hai.');
  }
  if (wantsNews) {
    push('news', posOf(q, ['news', 'khabar', 'event']),
      data.news.length
        ? '**Taza khabrain**\n' + data.news.slice(0, 3).map((n) =>
            `• **${n.title || ''}**${n.date ? ` (${n.date})` : ''}${n.excerpt ? `\n  ${n.excerpt}` : ''}`).join('\n')
        : 'Taza khabrain website ke News page par darj hoti hain, is waqt khabron ka data load nahi hua.');
  }
  if (wantsLibrary) {
    push('library', posOf(q, ['library', 'لائبریری']),
      '**Library**\nJamia ki markazi library mein 5,000 se zaid Islami kutub aur shuroohaat hain. Takhassus ke liye Dar-ul-Ifta aur research library bhi hai.');
  }
  if (has(q, ['facility', 'facilities', 'sahoolat', 'sahoolatain', 'سہولت', 'सुविधा'])) {
    push('facilities', posOf(q, ['facility', 'sahoolat']), FACILITIES);
  }
  if (has(q, ['online class', 'online classes', 'distance learning', 'آن لائن کلاس', 'ऑनलाइन क्लास'])) {
    push('online', posOf(q, ['online']),
      'Online classes ki maloomat website par darj nahi hai. Admission online form se ho sakta hai, classes ke tareeqay ki tasdeeq ke liye rabta karein.\n' + CONTACT_LINE);
  }
  if (wantsDegree && !wantsDocs) {
    push('degree', posOf(q, ['degree', 'sanad', 'certificate']),
      '**Asnad aur degree**\n' +
      '• Shahadat-ul-Alamiya (Dars-e-Nizami mukammal) HEC se MA Arabic / Islamiat ke masawi hai\n' +
      '• Sanawiya Aamma masawi Matric, Sanawiya Khasa masawi Intermediate, Aliya masawi BA\n' +
      '• Hifz aur Qiraat ki asnad Wafaq-ul-Madaris Al-Islamia Al-Rizvia Pakistan se jaari hoti hain');
  }
  if (wantsLocation) {
    push('location', posOf(q, locationWords),
      '**Jamia ki location**\nجامعہ شیرربانی مانانوالہ (Jamia Sher-e-Rabbani), Mananwala, District Sheikhupura, Punjab, Pakistan.\n' +
      `Google Maps par rasta: ${MAPS}`);
    nextChips = ['Contact', 'Admission', 'Courses'];
  } else if (wantsContact) {
    push('contact', posOf(q, contactWords), CONTACT);
  }

  // Context yaad rakho taake agla follow-up sawal samajh aaye.
  if (cls) ctx.cls = cls;
  if (courseId) ctx.courseId = courseId;
  if (section) ctx.section = section;
  if (parts.length) ctx.topic = parts[parts.length - 1].key;

  if (!parts.length) {
    if (cls) {
      return {
        text: `**${cls}** ke baare mein kya janna chahte hain, fees, admission ya course ki tafseel?`,
        chips: [`${cls} ki fees`, 'Admission', 'Courses'],
      };
    }
    if (followUp && ctx.cls && wantsCount) {
      return { text: classFees(data, ctx.cls, ctx.section), chips: ['Admission', 'Hostel', 'Contact'] };
    }
    // Samajh na aaye ya Jamia se bahar ka sawal ho to ghalat maloomat
    // dene ki jagah tameez se saaf batao aur rehnumai karo.
    return {
      text: 'Maazrat, is baare mein mere paas pakki maloomat nahi hai, aur main andaza laga kar ghalat baat nahi kehna chahta. ' +
        'Main Jamia Sher-e-Rabbani ki fees, admission, courses, teachers, hostel aur location ki maloomat de sakta hoon, ' +
        'aur aam guftagu bhi kar sakta hoon.\n' +
        'Aap kis baare mein pooch rahe hain? Sawal doosre alfaaz mein likh dein, maslan "Alamiya Dom ki fees kitni hai?" ya neeche wala button dabayein.',
      chips: QUICK,
    };
  }

  parts.sort((a, b) => a.pos - b.pos);
  return { text: friendlyPrefix + parts.map((p) => p.text).join('\n\n'), chips: nextChips };
}

export function buildAnswer(raw: string, data: BotData, ctx: Ctx): { text: string; chips: string[] } {
  const result = answerInner(raw, data, ctx);
  // Pichla jawab yaad rakho taake "dobara batao" aur follow-up chal sakay.
  ctx.lastBot = result.text;
  return result;
}


const BOT_LOGO = '/jamia-bot-logo.svg';

/**
 * Live logo, avatar ki tarah halka sa hilta rehta hai:
 * float/bob, kabhi kabhi blink jaisa scale, hover par bounce.
 * prefers-reduced-motion par animation band ho jati hai.
 */
function BotLogo({ size = 40, className = '', animated = true }: { size?: number; className?: string; animated?: boolean }) {
  return (
    <span className={`jamia-bot-logo-wrap ${animated ? '' : 'jamia-bot-logo-static'} ${className}`} style={{ width: size, height: size }} aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={BOT_LOGO} alt="" width={size} height={size} className="jamia-bot-logo-img" draggable={false} />
    </span>
  );
}

const BOT_LOGO_STYLES = `
@keyframes jamiaBotFloat {
  0%, 100% { transform: translateY(0) rotate(-1.5deg); }
  50% { transform: translateY(-4px) rotate(1.5deg); }
}
@keyframes jamiaBotBlink {
  0%, 91%, 100% { transform: scaleY(1); }
  94% { transform: scaleY(0.9); }
  97% { transform: scaleY(1.02); }
}
@keyframes jamiaBotBounce {
  0%, 100% { transform: translateY(0) scale(1); }
  35% { transform: translateY(-6px) scale(1.06); }
  65% { transform: translateY(1px) scale(0.98); }
}
@keyframes jamiaChatIn {
  from { opacity: 0; transform: translateY(14px) scale(0.97); }
  to { opacity: 1; transform: translateY(0) scale(1); }
}
@keyframes jamiaOnlinePulse {
  0%, 100% { box-shadow: 0 0 0 0 rgba(74, 222, 128, 0.55); }
  50% { box-shadow: 0 0 0 5px rgba(74, 222, 128, 0); }
}
.jamia-bot-logo-wrap {
  display: inline-flex;
  flex: none;
  animation: jamiaBotFloat 3.2s ease-in-out infinite;
  will-change: transform;
}
.jamia-bot-logo-img {
  width: 100%;
  height: 100%;
  border-radius: 9999px;
  object-fit: cover;
  animation: jamiaBotBlink 4.6s ease-in-out infinite;
  transform-origin: center 62%;
  user-select: none;
}
.jamia-bot-launcher:hover .jamia-bot-logo-wrap,
.jamia-bot-launcher:focus-visible .jamia-bot-logo-wrap {
  animation: jamiaBotBounce 0.65s ease-in-out;
}
.jamia-chat-panel {
  animation: jamiaChatIn 0.28s ease-out;
  transform-origin: bottom left;
}
.jamia-online-dot { animation: jamiaOnlinePulse 2s ease-in-out infinite; }
.jamia-bot-logo-static, .jamia-bot-logo-static .jamia-bot-logo-img { animation: none !important; }
@media (prefers-reduced-motion: reduce) {
  .jamia-bot-logo-wrap,
  .jamia-bot-logo-img,
  .jamia-chat-panel,
  .jamia-online-dot { animation: none !important; }
}
`;

export default function JamiaChatbot() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const [chips, setChips] = useState<string[]>(QUICK);
  const [msgs, setMsgs] = useState<Msg[]>([{
    from: 'bot',
    text: 'Assalam-o-Alaikum! Main Jamia Sher-e-Rabbani ka assistant hoon.\n' +
      'Fees, admission, courses, teachers, hostel, location, jo poochna ho poochain. ' +
      'Urdu, Roman Urdu, Hindi ya English, sab chalegi.',
  }]);
  const [data, setData] = useState<BotData>(EMPTY_BOT_DATA);
  const ctxRef = useRef<Ctx>({});
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const load = async <T,>(url: string, apply: (v: T) => Partial<BotData>) => {
      try {
        const r = await fetch(url);
        if (r.ok) {
          const value = (await r.json()) as T;
          setData((d) => ({ ...d, ...apply(value) }));
        }
      } catch { /* built-in site knowledge still answers */ }
    };
    load<FeeStructure[]>('/api/public/fee-structures', (v) => ({ fees: Array.isArray(v) ? v : [] }));
    load<FeeConfig>('/api/fee-config', (v) => ({ feeConfig: v }));
    load<AdmissionSchedule>('/api/admission-schedule', (v) => ({ schedule: v }));
    load<Requirement[]>('/api/admission-requirements', (v) => ({ requirements: Array.isArray(v) ? v : [] }));
    load<ApiCourse[]>('/api/courses', (v) => ({ apiCourses: Array.isArray(v) ? v : [] }));
    load<ApiFaculty[]>('/api/faculty', (v) => ({ apiFaculty: Array.isArray(v) ? v : [] }));
    load<NewsItem[]>('/api/news', (v) => ({ news: Array.isArray(v) ? v : [] }));
  }, [open]);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [msgs, open, typing]);

  if (pathname?.startsWith('/admin')) return null;

  const ask = (raw: string) => {
    const text = raw.trim();
    if (!text || typing) return;
    setInput('');
    setMsgs((m) => [...m, { from: 'user', text }]);
    setTyping(true);
    const { text: reply, chips: next } = buildAnswer(text, data, ctxRef.current);
    window.setTimeout(() => {
      setMsgs((m) => [...m, { from: 'bot', text: reply }]);
      setChips(next);
      setTyping(false);
    }, 650);
  };

  const reset = () => {
    ctxRef.current = {};
    setChips(QUICK);
    setMsgs([{ from: 'bot', text: 'Assalam-o-Alaikum! Nayi guftagu shuru karte hain. Kya janna chahte hain?' }]);
  };

  const renderText = (text: string) =>
    text.split('\n').map((line, i) => {
      const boldParts = line.split(/\*\*(.+?)\*\*/g);
      return (
        <span key={i} className="block">
          {boldParts.map((p, j) => {
            const linkParts = p.split(/(https?:\/\/[^\s]+)/g);
            const inner = linkParts.map((lp, k) =>
              /^https?:\/\//.test(lp)
                ? <a key={k} href={lp} target="_blank" rel="noreferrer" className="break-all font-semibold underline">{lp}</a>
                : <React.Fragment key={k}>{lp}</React.Fragment>);
            return j % 2 === 1 ? <strong key={j}>{inner}</strong> : <React.Fragment key={j}>{inner}</React.Fragment>;
          })}
          {line === '' ? '\u00a0' : ''}
        </span>
      );
    });

  return (
    <div className="fixed bottom-6 left-6 z-50 print:hidden" dir="ltr">
      <style>{BOT_LOGO_STYLES}</style>
      {open && (
        <div className="jamia-chat-panel mb-3 flex h-[32rem] max-h-[calc(100vh-8rem)] w-[min(23rem,calc(100vw-3rem))] flex-col overflow-hidden rounded-2xl border border-emerald-900/20 bg-white shadow-2xl">
          <div className="flex items-center justify-between bg-emerald-800 px-4 py-3 text-white">
            <div className="flex items-center gap-2.5">
              <span className="relative inline-flex">
                <BotLogo size={42} className="rounded-full ring-2 ring-white/70" />
                <span className="jamia-online-dot absolute bottom-0.5 right-0.5 h-3 w-3 rounded-full border-2 border-emerald-800 bg-green-400" aria-hidden="true" />
              </span>
              <div className="leading-tight">
                <p className="text-sm font-bold">Jamia Assistant</p>
                <p className="text-[11px] text-emerald-100">Online, fees, admission, courses, teachers, sab maloomat</p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button onClick={reset} aria-label="Nayi guftagu" className="rounded-full p-1 hover:bg-emerald-700"><RotateCcw size={16} /></button>
              <button onClick={() => setOpen(false)} aria-label="Chat band karein" className="rounded-full p-1 hover:bg-emerald-700"><X size={18} /></button>
            </div>
          </div>
          <div className="flex-1 space-y-2 overflow-y-auto bg-emerald-50/60 p-3">
            {msgs.map((m, i) => (
              <div key={i} className={`flex items-end gap-1.5 ${m.from === 'user' ? 'justify-end' : 'justify-start'}`}>
                {m.from === 'bot' && <BotLogo size={28} animated={false} className="mb-0.5 rounded-full ring-1 ring-emerald-900/15" />}
                <div className={`max-w-[85%] rounded-2xl px-3 py-2 text-sm leading-relaxed ${
                  m.from === 'user' ? 'bg-emerald-700 text-white' : 'border border-emerald-900/10 bg-white text-slate-800'}`}>
                  {renderText(m.text)}
                </div>
              </div>
            ))}
            {typing && (
              <div className="flex items-end gap-1.5">
                <BotLogo size={28} className="mb-0.5 rounded-full ring-1 ring-emerald-900/15" />
                <div className="flex w-16 items-center justify-center gap-1 rounded-2xl border border-emerald-900/10 bg-white px-3 py-3" aria-label="Jawab likha ja raha hai">
                <span className="h-2 w-2 animate-bounce rounded-full bg-emerald-700 [animation-delay:0ms]" />
                <span className="h-2 w-2 animate-bounce rounded-full bg-emerald-700 [animation-delay:150ms]" />
                <span className="h-2 w-2 animate-bounce rounded-full bg-emerald-700 [animation-delay:300ms]" />
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>
          <div className="flex flex-wrap gap-1.5 border-t border-emerald-900/10 bg-white px-2 pt-2">
            {chips.map((c) => (
              <button key={c} onClick={() => ask(c)}
                className="rounded-full border border-emerald-700/40 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800 hover:bg-emerald-100">
                {c}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2 bg-white p-2">
            <input value={input} onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && ask(input)}
              placeholder="Apna sawal likhain, Urdu / Roman / English..."
              className="flex-1 rounded-full border border-slate-200 px-3 py-2 text-sm text-slate-800 outline-none focus:border-emerald-600" />
            <button onClick={() => ask(input)} aria-label="Bhejain"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-700 text-white hover:bg-emerald-800">
              <Send size={16} />
            </button>
          </div>
        </div>
      )}
      <button onClick={() => setOpen((o) => !o)} aria-label="Jamia Assistant se sawal poochain"
        className="jamia-bot-launcher flex items-center gap-2.5 rounded-full bg-emerald-800 py-1.5 pl-1.5 pr-5 text-sm font-bold text-white shadow-2xl transition-transform hover:scale-105 active:scale-95">
        <span className="relative inline-flex">
          <BotLogo size={44} className="rounded-full ring-2 ring-white/80" />
          <span className="jamia-online-dot absolute bottom-0.5 right-0.5 h-3 w-3 rounded-full border-2 border-emerald-800 bg-green-400" aria-hidden="true" />
        </span>
        Sawal poochain
      </button>
    </div>
  );
}
