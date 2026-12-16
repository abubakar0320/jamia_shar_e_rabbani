'use client';

import React, { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { MessageCircle, Send, X, Bot, RotateCcw } from 'lucide-react';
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
interface Ctx { cls?: string; courseId?: number; topic?: string; section?: string }

const MAPS = 'https://maps.app.goo.gl/5ECkmfSHpbL54Rtu7';
const CONTACT =
  '**Rabta**\n' +
  '• Dr. Pir Abu Ahmad Farooq Ali Rabbani Sahib (Vice Chancellor): 0314 4081516 (WhatsApp bhi)\n' +
  '• Registrar Prof. Abu Bakar Siddique Rabbani Sahib: 0309 7354874\n' +
  '• Email: jamiashererabbani07@gmail.com\n' +
  '• Pata: جامعہ شیرربانی مانانوالہ (Jamia Sher-e-Rabbani), Mananwala, District Sheikhupura, Punjab, Pakistan\n' +
  `• Google Maps location: ${MAPS}`;
const NOT_LISTED =
  'Ye maloomat website par darj nahi hai, is liye main andaza nahi laga sakta. ' +
  'Sahi maloomat ke liye Jamia se rabta karein.\n\n' + CONTACT;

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

const HOSTEL =
  '**Hostel, rehaish aur khana**\n' +
  '• Doosre shehron aur door daraz ke talba o talibat ke liye pur-aman aur mayari hostel ka intizam mojood hai\n' +
  '• Baqaida nizam-e-taam (khana) aur security ka mukammal intizam hai\n' +
  '• Talba aur talibat ke liye alag alag purdah-dar aur mehfooz campus\n' +
  '• Mustahiq aur nadar talba ke liye sadqat o khairat fund se muft taleem, kutub, rehaish aur mukammal kifalat ki khusoosi gunjaish rakhi jati hai\n' +
  'Fees munasib aur asaan aqsaat mein hai. Kisi class ki fees poochni ho to class ka naam likh dein.\n\n' + CONTACT;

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

function norm(s: string): string {
  return s.toLowerCase()
    .replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
    .replace(/[ً-ٰٟ]/g, '')
    .replace(/[^a-z0-9؀-ۿ\s'-]/g, ' ')
    .replace(/\s+/g, ' ').trim();
}
// tolerant keyword test: exact, common misspellings, or 1-edit fuzzy on long words
function has(q: string, words: string[]): boolean {
  const tokens = q.split(' ');
  return words.some((w) => {
    if (w.includes(' ') || /[؀-ۿ]/.test(w)) return q.includes(w);
    if (tokens.some((t) => t === w || t.startsWith(w))) return true;
    if (w.length >= 5) {
      return tokens.some((t) => {
        if (Math.abs(t.length - w.length) > 1) return false;
        let diff = 0;
        for (let i = 0; i < Math.min(t.length, w.length); i++) if (t[i] !== w[i]) diff++;
        return diff <= 1;
      });
    }
    return false;
  });
}

const QUICK = ['Fees', 'Admission', 'Courses', 'Teachers', 'Hostel', 'Location', 'Contact'];

export default function JamiaChatbot() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const [chips, setChips] = useState<string[]>(QUICK);
  const [msgs, setMsgs] = useState<Msg[]>([{
    from: 'bot',
    text: 'Assalam-o-Alaikum! Main Jamia Sher-e-Rabbani ka assistant hoon.\n' +
      'Fees, admission, courses, teachers, hostel, location, kisi bhi cheez ke baare mein poochain. ' +
      'Urdu, Roman Urdu ya English, teeno chalegi.',
  }]);
  const [fees, setFees] = useState<FeeStructure[]>([]);
  const [feeConfig, setFeeConfig] = useState<FeeConfig | null>(null);
  const [schedule, setSchedule] = useState<AdmissionSchedule | null>(null);
  const [requirements, setRequirements] = useState<Requirement[]>([]);
  const [apiCourses, setApiCourses] = useState<ApiCourse[]>([]);
  const [apiFaculty, setApiFaculty] = useState<ApiFaculty[]>([]);
  const [news, setNews] = useState<NewsItem[]>([]);
  const ctxRef = useRef<Ctx>({});
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const load = async <T,>(url: string, set: (v: T) => void) => {
      try {
        const r = await fetch(url);
        if (r.ok) set((await r.json()) as T);
      } catch { /* built-in site knowledge still answers */ }
    };
    load<FeeStructure[]>('/api/public/fee-structures', (v) => setFees(Array.isArray(v) ? v : []));
    load<FeeConfig>('/api/fee-config', setFeeConfig);
    load<AdmissionSchedule>('/api/admission-schedule', setSchedule);
    load<Requirement[]>('/api/admission-requirements', (v) => setRequirements(Array.isArray(v) ? v : []));
    load<ApiCourse[]>('/api/courses', (v) => setApiCourses(Array.isArray(v) ? v : []));
    load<ApiFaculty[]>('/api/faculty', (v) => setApiFaculty(Array.isArray(v) ? v : []));
    load<NewsItem[]>('/api/news', (v) => setNews(Array.isArray(v) ? v : []));
  }, [open]);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [msgs, open, typing]);

  if (pathname?.startsWith('/admin')) return null;

  const findClass = (q: string): string | null => {
    let best: string | null = null; let bestLen = 0;
    for (const cls of CLASSES) {
      for (const n of [cls.toLowerCase(), ...(CLASS_ALIASES[cls] || [])]) {
        if (q.includes(n) && n.length > bestLen) { best = cls; bestLen = n.length; }
      }
    }
    return best;
  };
  const findCourse = (q: string): number | null => {
    let best: number | null = null; let bestLen = 0;
    for (const c of ALL_COURSES) {
      for (const n of COURSE_KEYS[c.id] || []) {
        if (q.includes(n) && n.length > bestLen) { best = c.id; bestLen = n.length; }
      }
    }
    return best;
  };

  const feeBlock = (f: FeeStructure): string => {
    const parts: string[] = [];
    const add = (label: string, v?: number) => { const s = rs(v); if (s) parts.push(`• ${label}: ${s}`); };
    add('Admission fee', f.admissionFee);
    add('Registration fee', f.registrationFee);
    add('Phase 1 fee', f.phase1Fee);
    add('Phase 2 fee', f.phase2Fee);
    add('Phase 3 fee', f.phase3Fee);
    add('Monthly fee', f.monthlyFee);
    add('Annual charges', f.annualCharges ?? f.annualFee);
    add('Exam fee', f.examFee);
    const sec = f.sectionType ? ` (${f.sectionType} Section)` : '';
    return `**${f.classProgram}${sec}**\n${parts.length ? parts.join('\n') : 'Fee ki tafseel admin dashboard mein abhi darj nahi hai.'}`;
  };

  const classFees = (cls: string, section?: string): string => {
    let rows = fees.filter((f) => f.classProgram?.toLowerCase() === cls.toLowerCase());
    if (section) {
      const filtered = rows.filter((f) => (f.sectionType || '').toLowerCase().includes(section));
      if (filtered.length) rows = filtered;
    }
    const special = schedule?.specialFees?.[cls];
    if (rows.length) {
      let out = rows.map(feeBlock).join('\n\n');
      if (special) {
        out += `\n\n**Khusoosi admission fee**\n• Normal: ${rs(special.normal) || ''}` +
          (special.urgent ? `\n• Urgent: ${rs(special.urgent)}` : '');
      }
      out += '\n\nYe fees Jamia ke admin dashboard ke current data se hain, fees munasib aur asaan aqsaat mein hai. ' +
        'Mustahiq talba ke liye sadqat fund se kifalat ki gunjaish bhi hai.';
      return out;
    }
    if (special) {
      return `**${cls}**\n• Admission fee (normal): ${rs(special.normal) || ''}` +
        (special.urgent ? `\n• Admission fee (urgent): ${rs(special.urgent)}` : '') + '\n\n' + CONTACT;
    }
    if (!fees.length) return 'Fees ka data abhi load ho raha hai, chand second baad dobara poochain.\n\n' + CONTACT;
    return `${cls} ki fees admin dashboard mein abhi darj nahi mili. Sahi fees ke liye rabta karein.\n\n` + CONTACT;
  };

  const allFees = (): string => {
    const lines: string[] = ['**Fees, tamam classes**'];
    if (feeConfig?.admissionFee || feeConfig?.registrationFee) {
      lines.push(`Session ${feeConfig.session || ''} ki aam admission fee ${rs(feeConfig.admissionFee) || ''}` +
        (feeConfig.registrationFee ? ` aur registration fee ${rs(feeConfig.registrationFee)} hai.` : ' hai.'));
    }
    if (fees.length) {
      const seen = new Set<string>();
      for (const f of fees) {
        const key = `${f.classProgram}|${f.sectionType || ''}`;
        if (seen.has(key)) continue;
        seen.add(key);
        lines.push(feeBlock(f));
      }
      lines.push('Ye tamam fees admin dashboard ke current data se hain. Kisi ek class ki tafseel ke liye class ka naam likh dein.');
    } else {
      lines.push('Har class ki fees admin dashboard data se aati hai jo abhi load ho raha hai. Class ka naam likh kar poochain, maslan "Alamiya Dom ki fees", ya thodi dair baad dobara koshish karein.');
    }
    return lines.join('\n\n');
  };

  const admissionAnswer = (): string => {
    const lines: string[] = ['**Admission**'];
    if (schedule?.academicYear) lines.push(`Admission academic year ${schedule.academicYear} ke liye hai, dakhle jaari hain.`);
    if (schedule?.phases?.length) {
      lines.push(schedule.phases.map((p) => `• ${p.name}: ${p.startDate} se ${p.endDate} tak`).join('\n'));
    }
    if (schedule?.lateFee?.enabled && schedule.lateFee.amountPerDay) {
      lines.push(`Late fee: Rs ${schedule.lateFee.amountPerDay} rozana.`);
    }
    if (schedule?.specialFees) {
      const sp = Object.entries(schedule.specialFees)
        .map(([n, s]) => `• ${n}: normal ${rs(s.normal) || ''}${s.urgent ? `, urgent ${rs(s.urgent)}` : ''}`).join('\n');
      if (sp) lines.push('**Khusoosi admission fees**\n' + sp);
    }
    lines.push(ADMISSION_STEPS);
    lines.push(docsAnswer());
    lines.push(CONTACT);
    return lines.join('\n\n');
  };

  const docsAnswer = (): string => {
    if (requirements.length) {
      const items = requirements.filter((r) => r.text)
        .map((r) => `• ${r.title ? `**${r.title}:** ` : ''}${r.text}`).join('\n');
      if (items) return '**Zaroori documents aur sharaait**\n' + items +
        '\n• Interview o test ke waqt asal asnad aur shanakhti card saath lana laazmi hoga';
    }
    return FALLBACK_DOCS;
  };

  const coursesList = (): string => {
    const lines = ['**Jamia ke courses aur shobay**'];
    ALL_COURSES.forEach((c, i) => {
      lines.push(`${i + 1}. **${c.title}**\n   Muddat: ${c.duration}, Level: ${c.level}\n   ${clean(c.desc)}`);
    });
    lines.push('**Classes**\n' + CLASSES.join(', ') + '.');
    const apiNames = apiCourses.map((c) => c.title || c.name).filter(Boolean) as string[];
    if (apiNames.length) lines.push('Website par darj courses: ' + apiNames.join(', ') + '.');
    lines.push('Kisi course ki mukammal tafseel ke liye us ka naam likh dein, maslan "Dars-e-Nizami", "Hifz" ya "Mufti course".');
    return lines.join('\n\n');
  };

  const courseDetail = (id: number, q: string): string => {
    const c = ALL_COURSES.find((x) => x.id === id);
    if (!c) return coursesList();
    const wantSubjects = has(q, ['subject', 'mazmoon', 'mazameen', 'kitab', 'books', 'syllabus', 'nisaab', 'نصاب', 'مضامین', 'کتاب']);
    const wantElig = has(q, ['eligibility', 'ahl', 'sharaait', 'umar', 'age', 'qualification', 'kiske', 'kis ke', 'اہلیت', 'عمر']);
    const wantFuture = has(q, ['future', 'nokri', 'job', 'career', 'baad', 'mustaqbil', 'مستقبل', 'نوکری']);
    const lines = [`**${c.title}**`, `Muddat: ${c.duration} | Level: ${c.level}`, clean(c.overview)];
    if (c.highlights?.length) lines.push('**Khasoosiyat**\n' + c.highlights.map((h) => '• ' + clean(h)).join('\n'));
    if (wantSubjects || (!wantElig && !wantFuture)) {
      if (c.curriculumStages?.length) {
        lines.push('**Marhalay aur mazameen**\n' + c.curriculumStages.map((s) =>
          `• **${s.stage}** (${s.equivalent})\n  Mazameen: ${s.subjects.join(', ')}\n  Kutub: ${s.books.join(', ')}`).join('\n'));
      }
      if (c.curriculumSubjects?.length) lines.push('**Mazameen**\n' + c.curriculumSubjects.map((s) => '• ' + s).join('\n'));
      if (c.booksTaught?.length) lines.push('**Parhai jaane wali kutub**\n' + c.booksTaught.map((b) => '• ' + b).join('\n'));
    }
    if (wantElig || (!wantSubjects && !wantFuture)) {
      if (c.eligibility?.length) lines.push('**Dakhle ki ahliyat**\n' + c.eligibility.map((e) => '• ' + e).join('\n'));
    }
    if (wantFuture || (!wantSubjects && !wantElig)) {
      if (c.learningOutcomes?.length) lines.push('**Seekhne ke nataij**\n' + c.learningOutcomes.map((o) => '• ' + o).join('\n'));
      if (c.futureProspects?.length) lines.push('**Mustaqbil ke mauqay**\n' + c.futureProspects.map((o) => '• ' + o).join('\n'));
    }
    lines.push('Is course ki fees poochni ho to bas "fees" likh dein, admission ke liye "admission" likh dein.');
    return lines.join('\n\n');
  };

  const teachersAnswer = (q: string): string => {
    const female = has(q, ['female', 'talibat', 'banat', 'ladies', 'ustani', 'muallima', 'بنات', 'طالبات', 'معلمہ']);
    if (female) {
      return '**Shoba Banat ki asatiza**\n' + FEMALE_TEACHERS.map((t) => '• ' + t).join('\n') +
        '\n\nTalibat ke liye alag purdah-dar campus aur mehfooz mahol hai.\n\n' + CONTACT;
    }
    const named = TEACHERS.find((t) => t.keys.some((k) => q.includes(k)));
    if (named) {
      return `**${named.name}**\n• Ohda: ${named.role}\n• Shoba: ${named.dept}\n• Taleem: ${named.edu}\n• Maharat: ${named.spec}`;
    }
    const lines = ['**Jamia ke asatiza aur intizamia**'];
    for (const t of TEACHERS) lines.push(`• **${t.name}**\n  ${t.role} | ${t.dept}`);
    if (apiFaculty.length) {
      const extra = apiFaculty.filter((f) => f.name).map((f) =>
        `• **${f.name}**${f.designation ? `\n  ${f.designation}` : ''}${f.department ? ` | ${f.department}` : ''}` +
        `${f.specialization ? `\n  Maharat: ${f.specialization}` : ''}${f.qualification ? `\n  Taleem: ${f.qualification}` : ''}`);
      if (extra.length) lines.push('**Website par darj mazeed faculty**\n' + extra.join('\n'));
    }
    lines.push('Shoba Banat ki asatiza ke liye "female teachers" likh dein. Kisi ustad ki tafseel ke liye un ka naam likh dein.');
    return lines.join('\n');
  };

  const answer = (raw: string): { text: string; chips: string[] } => {
    const q = norm(raw);
    const ctx = ctxRef.current;
    const parts: string[] = [];
    let nextChips = QUICK;

    const cls = findClass(q);
    const courseId = findCourse(q);
    const section = has(q, ['talibat', 'female', 'ladies', 'banat', 'طالبات', 'بنات']) ? 'talibat'
      : has(q, ['tulba', 'male', 'boys', 'طلبہ']) ? 'tulba' : ctx.section;

    const wantsFee = has(q, ['fee', 'fees', 'fess', 'feez', 'charges', 'charge', 'qeemat', 'kharcha', 'kharch', 'cost', 'price', 'kitni', 'kitna', 'فیس', 'خرچ']);
    const wantsAdmission = has(q, ['admission', 'admisson', 'dakhla', 'dakhila', 'apply', 'enroll', 'داخلہ', 'داخل']);
    const wantsDocs = has(q, ['document', 'documents', 'kagaz', 'kaghaz', 'requirements', 'requirement', 'sharaait', 'دستاویز', 'کاغذات']);
    const wantsCourse = has(q, ['course', 'courses', 'class', 'classes', 'shoba', 'shobay', 'program', 'programs', 'subject', 'subjects', 'syllabus', 'nisaab', 'کورس', 'شعبہ', 'مضامین']);
    const wantsTeacher = has(q, ['teacher', 'teachers', 'ustad', 'ustaz', 'faculty', 'professor', 'asatiza', 'principal', 'chancellor', 'registrar', 'controller', 'dean', 'استاد', 'اساتذہ', 'ٹیچر']);
    const wantsHostel = has(q, ['hostel', 'hostle', 'rehaish', 'rehais', 'khana', 'taam', 'mess', 'room', 'ہاسٹل', 'رہائش', 'کھانا']);
    const wantsContact = has(q, ['contact', 'rabta', 'phone', 'number', 'whatsapp', 'email', 'call', 'رابطہ', 'نمبر']);
    const wantsLocation = has(q, ['location', 'locaton', 'address', 'pata', 'kahan', 'map', 'maps', 'rasta', 'پتہ', 'کہاں']);
    const wantsAbout = has(q, ['about', 'taaruf', 'history', 'tareekh', 'founder', 'bani', 'kab bana', 'registration', 'affiliation', 'ilhaaq', 'hec', 'wafaq', 'تعارف', 'تاریخ', 'بانی']);
    const wantsDonation = has(q, ['donation', 'donate', 'zakat', 'sadqa', 'sadaqah', 'atiya', 'atiyaat', 'bank', 'account', 'عطیہ', 'زکوٰۃ', 'صدقہ']);
    const wantsResult = has(q, ['result', 'roll', 'slip', 'marks', 'نتیجہ', 'رزلٹ']);
    const wantsTiming = has(q, ['timing', 'timings', 'time', 'waqt', 'auqat', 'schedule class', 'اوقات', 'وقت']);
    const wantsNews = has(q, ['news', 'event', 'events', 'khabar', 'khabrain', 'announcement', 'خبر', 'تقریب']);
    const wantsFree = has(q, ['muft', 'free', 'wazifa', 'scholarship', 'mustahiq', 'مفت', 'وظیفہ']);
    const greeting = has(q, ['salam', 'assalam', 'hello', 'hi', 'hey', 'السلام', 'سلام']);
    const thanks = has(q, ['shukriya', 'thanks', 'thank', 'jazak', 'شکریہ']);
    const followUp = /^(aur|or|and|phir|to|uski|iski|us ka|is ka|wo|yeh|ye|uska|iska)\b/.test(q) || q.split(' ').length <= 3;

    // Context inheritance for follow-ups: "aur hostel ki?", "uski fees?"
    const effCls = cls || (followUp && (wantsFee || wantsAdmission) ? ctx.cls : undefined);
    const effCourse = courseId || (followUp && (wantsCourse || wantsFee || wantsTiming) ? ctx.courseId : undefined);

    if (greeting && q.split(' ').length <= 4 && !wantsFee && !wantsAdmission && !wantsCourse) {
      return { text: 'Wa Alaikum Assalam! Khush aamdeed. Fees, admission, courses ya teachers, jo janna ho poochain, ya neeche diye gaye button dabayein.', chips: QUICK };
    }
    if (thanks && q.split(' ').length <= 5) {
      return { text: 'JazakAllah khairan! Aur koi sawal ho to poochain, main hazir hoon.', chips: QUICK };
    }

    if (wantsTeacher || TEACHERS.some((t) => t.keys.some((k) => q.includes(k)))) {
      parts.push(teachersAnswer(q));
      ctx.topic = 'teachers';
      nextChips = ['Female teachers', 'Courses', 'Admission', 'Contact'];
    }
    if (wantsFee || (effCls && !wantsCourse && !wantsTeacher && q.split(' ').length <= 6)) {
      if (effCls) { parts.push(classFees(effCls, section)); ctx.cls = effCls; }
      else if (effCourse === 1) { parts.push(classFees('Hifz-ul-Quran', section)); ctx.cls = 'Hifz-ul-Quran'; }
      else if (effCourse === 3) { parts.push(classFees("Tajweed-o-Qira'at", section)); ctx.cls = "Tajweed-o-Qira'at"; }
      else if (effCourse === 5) { parts.push(classFees('Takhassus Awal', section) + '\n\n' + classFees('Takhassus Dom', section)); }
      else if (effCourse === 7) { parts.push(classFees('Almiya Khasusi Part One', section) + '\n\n' + classFees('Almiya Khasusi Part Two', section)); }
      else parts.push(allFees());
      ctx.topic = 'fees';
      nextChips = ['Admission', 'Hostel', 'Courses', 'Contact'];
    }
    if (wantsAdmission) {
      parts.push(admissionAnswer());
      ctx.topic = 'admission';
      if (effCls) ctx.cls = effCls;
      nextChips = ['Fees', 'Documents', 'Courses', 'Location'];
    } else if (wantsDocs) {
      parts.push(docsAnswer());
      ctx.topic = 'documents';
      nextChips = ['Admission', 'Fees', 'Contact'];
    }
    if ((wantsCourse || effCourse) && !wantsFee && !wantsTeacher) {
      if (effCourse) {
        parts.push(courseDetail(effCourse, q));
        ctx.courseId = effCourse;
        nextChips = ['Fees', 'Admission', 'Teachers', 'Hostel'];
      } else {
        parts.push(coursesList());
        nextChips = ['Hifz course', 'Dars-e-Nizami', 'Mufti course', 'Fees'];
      }
      ctx.topic = 'courses';
    }
    if (wantsHostel || (wantsFree && !wantsFee)) {
      parts.push(HOSTEL);
      ctx.topic = 'hostel';
      nextChips = ['Fees', 'Admission', 'Location', 'Contact'];
    }
    if (wantsAbout) { parts.push(ABOUT); ctx.topic = 'about'; nextChips = ['Courses', 'Teachers', 'Admission', 'Location']; }
    if (wantsDonation) { parts.push(DONATIONS); ctx.topic = 'donations'; }
    if (wantsResult) {
      parts.push('**Result aur roll number slip**\nResult website ke Records aur Wafaq Results page par dekha ja sakta hai, roll number slip bhi website se milti hai. Koi masla ho to Controller of Examinations se rabta karein.\n\n' + CONTACT);
      ctx.topic = 'result';
    }
    if (wantsNews) {
      if (news.length) {
        parts.push('**Taza khabrain aur taqreebaat**\n' + news.slice(0, 5).map((n) =>
          `• **${n.title || ''}**${n.date ? ` (${n.date})` : ''}${n.excerpt ? `\n  ${n.excerpt}` : ''}`).join('\n') +
          '\n\nMazeed tafseel website ke News page par hai.');
      } else {
        parts.push('Taza khabrain website ke News page par darj hoti hain. Is waqt khabron ka data load nahi hua, website ka News page dekh lein ya rabta karein.\n\n' + CONTACT);
      }
      ctx.topic = 'news';
    }
    if (wantsTiming && !wantsAdmission) {
      parts.push('**Auqat**\n' +
        'Khasoosi Dars-e-Nizami (college o university talba aur mulazmeen ke liye) ki classes shaam ke auqat aur weekend par hoti hain. ' +
        'Baqi classes aur daftar ke exact auqat website par darj nahi hain, sahi waqt ki tasdeeq ke liye rabta karein.\n\n' + CONTACT);
      ctx.topic = 'timing';
    }
    if (wantsLocation) {
      parts.push('**Jamia ki location**\nجامعہ شیرربانی مانانوالہ (Jamia Sher-e-Rabbani), Mananwala, District Sheikhupura, Punjab, Pakistan.\n' +
        `Google Maps par rasta: ${MAPS}`);
      ctx.topic = 'location';
      nextChips = ['Contact', 'Admission', 'Courses'];
    } else if (wantsContact) {
      parts.push(CONTACT);
      ctx.topic = 'contact';
    }
    if (has(q, ['facility', 'facilities', 'sahoolat', 'library', 'kutub khana', 'سہولت', 'لائبریری'])) {
      parts.push(FACILITIES);
      ctx.topic = 'facilities';
    }
    if (has(q, ['online class', 'online classes', 'distance', 'آن لائن کلاس'])) {
      parts.push('Online classes ki maloomat website par darj nahi hai. Admission online form se ho sakta hai, lekin classes ke tareeqay ki tasdeeq ke liye rabta karein.\n\n' + CONTACT);
    }
    if (has(q, ['degree', 'certificate', 'sanad', 'سند', 'ڈگری']) && !wantsDocs) {
      parts.push('**Asnad aur degree**\n' +
        '• Shahadat-ul-Alamiya (Dars-e-Nizami mukammal) HEC se MA Arabic / Islamiat ke masawi hai\n' +
        '• Sanawiya Aamma masawi Matric, Sanawiya Khasa masawi Intermediate, Aliya masawi BA\n' +
        '• Hifz aur Qiraat ki asnad Wafaq-ul-Madaris Al-Islamia Al-Rizvia Pakistan se jaari hoti hain\n' +
        '• Jamia 2022 se Wafaq-ul-Madaris se mulhiq aur Wizarat-e-Taleem se registered hai');
      ctx.topic = 'degree';
    }

    if (section) ctx.section = section;
    if (cls) ctx.cls = cls;
    if (courseId) ctx.courseId = courseId;

    if (!parts.length) {
      // Short follow-up with no new intent: continue last topic
      if (followUp && ctx.topic === 'fees' && ctx.cls) return { text: classFees(ctx.cls, ctx.section), chips: nextChips };
      if (followUp && ctx.courseId) return { text: courseDetail(ctx.courseId, q), chips: ['Fees', 'Admission', 'Teachers'] };
      return {
        text: 'Main Jamia ki fees, admission, documents, courses, teachers, hostel, location aur rabte ke baare mein mukammal maloomat de sakta hoon.\n' +
          'Maslan poochain:\n• "Alamiya Dom ki fees kitni hai?"\n• "Admission kab hai aur documents kya chahiye?"\n• "Dars-e-Nizami mein kya parhaya jata hai?"\n• "Teachers kon kon hain?"\n\n' + NOT_LISTED,
        chips: QUICK,
      };
    }
    return { text: parts.join('\n\n'), chips: nextChips };
  };

  const ask = (raw: string) => {
    const text = raw.trim();
    if (!text || typing) return;
    setInput('');
    setMsgs((m) => [...m, { from: 'user', text }]);
    setTyping(true);
    const { text: reply, chips: next } = answer(text);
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
      {open && (
        <div className="mb-3 flex h-[32rem] max-h-[calc(100vh-8rem)] w-[min(23rem,calc(100vw-3rem))] flex-col overflow-hidden rounded-2xl border border-emerald-900/20 bg-white shadow-2xl">
          <div className="flex items-center justify-between bg-emerald-800 px-4 py-3 text-white">
            <div className="flex items-center gap-2">
              <Bot size={20} />
              <div className="leading-tight">
                <p className="text-sm font-bold">Jamia Assistant</p>
                <p className="text-[11px] text-emerald-100">Fees, admission, courses, teachers, sab maloomat</p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button onClick={reset} aria-label="Nayi guftagu" className="rounded-full p-1 hover:bg-emerald-700"><RotateCcw size={16} /></button>
              <button onClick={() => setOpen(false)} aria-label="Chat band karein" className="rounded-full p-1 hover:bg-emerald-700"><X size={18} /></button>
            </div>
          </div>
          <div className="flex-1 space-y-2 overflow-y-auto bg-emerald-50/60 p-3">
            {msgs.map((m, i) => (
              <div key={i} className={`max-w-[88%] rounded-2xl px-3 py-2 text-sm leading-relaxed ${
                m.from === 'user' ? 'ml-auto bg-emerald-700 text-white' : 'mr-auto border border-emerald-900/10 bg-white text-slate-800'}`}>
                {renderText(m.text)}
              </div>
            ))}
            {typing && (
              <div className="mr-auto flex w-16 items-center justify-center gap-1 rounded-2xl border border-emerald-900/10 bg-white px-3 py-3" aria-label="Jawab likha ja raha hai">
                <span className="h-2 w-2 animate-bounce rounded-full bg-emerald-700 [animation-delay:0ms]" />
                <span className="h-2 w-2 animate-bounce rounded-full bg-emerald-700 [animation-delay:150ms]" />
                <span className="h-2 w-2 animate-bounce rounded-full bg-emerald-700 [animation-delay:300ms]" />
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
        className="flex items-center gap-2 rounded-full bg-emerald-800 px-4 py-3 text-sm font-bold text-white shadow-2xl transition-transform hover:scale-105 active:scale-95">
        <MessageCircle size={20} />
        Sawal poochain
      </button>
    </div>
  );
}
