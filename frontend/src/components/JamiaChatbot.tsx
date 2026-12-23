'use client';

import React, { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { Send, X, RotateCcw } from 'lucide-react';
import { ALL_COURSES } from '@/data/coursesData';
import { wafaqGazette2027, type WafaqCandidate } from '@/data/wafaqGazette2027';
import { wafaqGazette2026 } from '@/data/wafaqGazette2026';

/**
 * Jamia Sher-e-Rabbani expert assistant.
 * Knowledge = the website's own data only, nothing invented:
 *  - Live APIs: fees (admin dashboard FeeStructure), fee-config,
 *    admission schedule, admission requirements, courses, faculty, news
 *  - Site data files: ALL_COURSES (coursesData), faculty pages
 * Understands Urdu, Roman Urdu and English, common misspellings,
 * multi-part questions and follow-ups with conversation context.
 * Also answers general questions from built-in knowledge (Pakistan and
 * world, science, maths, computer, health basics, study advice, word
 * meanings and translations) and says sorry plainly, with the contact
 * number, when it truly does not know or live data is needed.
 * Jab bot ke paas pakka jawab na ho to sawal server ke /api/chat route
 * se Google Gemini (free tier) ko jata hai; key sirf server par hai.
 * AI na mile to yehi sorry wala jawab aata hai, chat kabhi nahi rukti.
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
  // Roll number slip ke ek se zyada records mile hon to un ke roll numbers,
  // taake user number ya walid ka naam bata kar apna record chun sakay.
  slipChoices?: string[];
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
  'Mutawassitah': ['mutawassitah', 'mutawassita', 'mutawasta', 'متوسطہ', 'متوسطة'],
  'Sanawiya Aamma Awal': ['sanawiya aamma awal', 'sanvia amma awal', 'aamma awal', 'amma awal', 'ثانویہ عامہ اول', 'عامہ اول'],
  'Sanawiya Aamma Dom': ['sanawiya aamma dom', 'aamma dom', 'amma dom', 'ثانویہ عامہ دوم', 'عامہ دوم'],
  'Sanawiya Khasa Awal': ['sanawiya khasa awal', 'khasa awal', 'ثانویہ خاصہ اول', 'خاصہ اول'],
  'Sanawiya Khasa Dom': ['sanawiya khasa dom', 'khasa dom', 'ثانویہ خاصہ دوم', 'خاصہ دوم'],
  'Aliya Awal': ['aliya awal', 'aaliya awal', 'عالیہ اول'],
  'Aliya Dom': ['aliya dom', 'aaliya dom', 'عالیہ دوم'],
  'Alamiya Awal': ['alamiya awal', 'almia awal', 'aalamiya awal', 'almiya awal', 'عالمیہ اول'],
  'Alamiya Dom': ['alamiya dom', 'almia dom', 'almiya dom', 'almia part 2', 'alamiya part 2', 'dora e hadees', 'dora hadees', 'عالمیہ دوم', 'دورہ حدیث'],
  'Amma Khasusi': ['amma khasusi', 'aamma khasusi', 'عامہ خصوصی'],
  'Khasa Khasusi': ['khasa khasusi', 'خاصہ خصوصی'],
  'Almiya Khasusi Part One': ['almiya khasusi part one', 'almia khasusi 1', 'khasusi part one', 'khasusi part 1', 'almiya khasusi awal', 'عالمیہ خصوصی سال اول', 'عالمیہ خصوصی اول', 'خصوصی عالمیہ سال اول', 'خصوصی الشہادۃ العالمیۃ سال اول'],
  'Almiya Khasusi Part Two': ['almiya khasusi part two', 'almia khasusi 2', 'khasusi part two', 'khasusi part 2', 'almiya khasusi dom', 'عالمیہ خصوصی سال دوم', 'عالمیہ خصوصی دوم', 'خصوصی عالمیہ سال دوم', 'خصوصی الشہادۃ العالمیۃ سال دوم'],
  'Hifz-ul-Quran': ['hifz', 'hafiz', 'hifz ul quran', 'حفظ', 'حفظ القرآن', 'حفظ قرآن'],
  "Tajweed-o-Qira'at": ['tajweed', 'tajwid', 'qirat', 'qiraat', 'qira\'at', 'تجوید', 'قراءت', 'تجوید و قراءت', 'تجوید وقراءت'],
  'Takhassus Awal': ['takhassus awal', 'takhasus awal', 'takhassus 1', 'تخصص اول', 'تخصص فی الفقہ سال اول', 'تخصص فی الفقہ اول', 'تخصص فی الحدیث سال اول'],
  'Takhassus Dom': ['takhassus dom', 'takhasus dom', 'takhassus 2', 'تخصص دوم', 'تخصص فی الفقہ سال دوم', 'تخصص فی الفقہ دوم', 'تخصص فی الحدیث سال دوم'],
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

const QUICK = ['Roll Number Slip', 'Fees', 'Admission', 'Courses', 'Teachers', 'Hostel', 'Location', 'Contact'];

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
type FeeLang = 'roman' | 'urdu';
// Har class ka Urdu naam, taake Urdu sawal ka jawab Urdu mein hi aaye.
const CLASS_URDU: Record<string, string> = {
  'Mutawassitah': 'متوسطہ',
  'Sanawiya Aamma Awal': 'ثانویہ عامہ اول',
  'Sanawiya Aamma Dom': 'ثانویہ عامہ دوم',
  'Sanawiya Khasa Awal': 'ثانویہ خاصہ اول',
  'Sanawiya Khasa Dom': 'ثانویہ خاصہ دوم',
  'Aliya Awal': 'عالیہ اول',
  'Aliya Dom': 'عالیہ دوم',
  'Alamiya Awal': 'عالمیہ اول',
  'Alamiya Dom': 'عالمیہ دوم',
  'Amma Khasusi': 'عامہ خصوصی',
  'Khasa Khasusi': 'خاصہ خصوصی',
  'Almiya Khasusi Part One': 'عالمیہ خصوصی سال اول',
  'Almiya Khasusi Part Two': 'عالمیہ خصوصی سال دوم',
  'Hifz-ul-Quran': 'حفظ القرآن',
  "Tajweed-o-Qira'at": 'تجوید و قراءت',
  'Takhassus Awal': 'تخصص اول',
  'Takhassus Dom': 'تخصص دوم',
};
const feeLangOf = (raw: string): FeeLang => (/[؀-ۿ]/.test(raw) ? 'urdu' : 'roman');
const classLabel = (cls: string, lang: FeeLang) =>
  lang === 'urdu' ? (CLASS_URDU[cls] || cls) : cls;
function sectionLabel(sectionType: string | undefined, lang: FeeLang): string {
  const t = (sectionType || '').toLowerCase();
  if (t.includes('talibat')) return lang === 'urdu' ? 'طالبات سیکشن' : 'Talibat Section';
  if (t.includes('tulba')) return lang === 'urdu' ? 'طلبہ سیکشن' : 'Tulba Section';
  return (sectionType || '').replace(/\s+/g, ' ').trim();
}
// Fees ke tamam adad ek saath, taake list mein koi fees chhup na jaye.
function feeBits(f: FeeStructure, lang: FeeLang): string[] {
  const ur = lang === 'urdu';
  const bits: string[] = [];
  const add = (roman: string, urdu: string, v?: number) => {
    const amount = rs(v);
    if (amount) bits.push(`${ur ? urdu : roman} ${ur ? amount.replace('Rs ', '') + ' روپے' : amount}`);
  };
  add('admission', 'داخلہ فیس', f.admissionFee);
  add('registration', 'رجسٹریشن فیس', f.registrationFee);
  add('phase 1', 'پہلی قسط', f.phase1Fee);
  add('phase 2', 'دوسری قسط', f.phase2Fee);
  add('phase 3', 'تیسری قسط', f.phase3Fee);
  add('monthly', 'ماہانہ فیس', f.monthlyFee);
  add('annual charges', 'سالانہ چارجز', f.annualCharges ?? f.annualFee);
  add('exam', 'امتحانی فیس', f.examFee);
  return bits;
}
function feeBlock(f: FeeStructure, mode: FeeMode = 'all', lang: FeeLang = 'roman'): string {
  const ur = lang === 'urdu';
  const parts: string[] = [];
  const add = (roman: string, urdu: string, v?: number) => {
    const amount = rs(v);
    if (amount) parts.push(`• ${ur ? urdu : roman}: ${ur ? amount.replace('Rs ', '') + ' روپے' : amount}`);
  };
  if (mode === 'all' || mode === 'admission') { add('Admission fee', 'داخلہ فیس', f.admissionFee); add('Registration fee', 'رجسٹریشن فیس', f.registrationFee); }
  if (mode === 'all' || mode === 'phase') { add('Phase 1 fee', 'پہلی قسط', f.phase1Fee); add('Phase 2 fee', 'دوسری قسط', f.phase2Fee); add('Phase 3 fee', 'تیسری قسط', f.phase3Fee); }
  if (mode === 'all' || mode === 'monthly') add('Monthly fee', 'ماہانہ فیس', f.monthlyFee);
  if (mode === 'all') { add('Annual charges', 'سالانہ چارجز', f.annualCharges ?? f.annualFee); add('Exam fee', 'امتحانی فیس', f.examFee); }
  const sec = sectionLabel(f.sectionType, lang);
  const empty = mode === 'monthly'
    ? (ur ? 'اس کلاس کی ماہانہ فیس ایڈمن ڈیش بورڈ میں درج نہیں ہے۔' : 'Is class ki monthly fee admin dashboard mein darj nahi hai.')
    : (ur ? 'فیس کی تفصیل ایڈمن ڈیش بورڈ میں ابھی درج نہیں ہے۔' : 'Fee ki tafseel admin dashboard mein abhi darj nahi hai.');
  return `**${classLabel(f.classProgram, lang)}${sec ? ` (${sec})` : ''}**\n${parts.length ? parts.join('\n') : empty}`;
}

function classFees(data: BotData, cls: string, section?: string, mode: FeeMode = 'all', lang: FeeLang = 'roman'): string {
  const ur = lang === 'urdu';
  const head = ur ? '**جامعہ شیرِ ربانی، مانانوالہ — فیس**\n' : '**Jamia Sher-e-Rabbani, Mananwala — Fees**\n';
  let rows = data.fees.filter((f) => f.classProgram?.toLowerCase() === cls.toLowerCase());
  if (section) {
    const filtered = rows.filter((f) => (f.sectionType || '').toLowerCase().includes(section));
    if (filtered.length) rows = filtered;
  }
  const special = data.schedule?.specialFees?.[cls];
  if (rows.length) {
    // Dono sections ki fees ek jaisi hon to ek hi block, dohra jawab nahi.
    const sig = (f: FeeStructure) => feeBits(f, 'roman').join('|');
    const sameAll = rows.length > 1 && rows.every((f) => sig(f) === sig(rows[0]));
    let out = sameAll
      ? feeBlock({ ...rows[0], sectionType: '' }, mode, lang) +
        (ur ? '\nطلبہ اور طالبات دونوں سیکشنز کی فیس ایک جیسی ہے۔' : '\nTulba aur Talibat dono sections ki fees ek jaisi hai.')
      : rows.map((f) => feeBlock(f, mode, lang)).join('\n\n');
    if (special && mode !== 'monthly') {
      out += ur
        ? `\n\n**خصوصی داخلہ فیس**\n• نارمل: ${rs(special.normal)?.replace('Rs ', '') || ''} روپے` +
          (special.urgent ? `\n• ارجنٹ: ${rs(special.urgent)?.replace('Rs ', '')} روپے` : '')
        : `\n\n**Khusoosi admission fee**\n• Normal: ${rs(special.normal) || ''}` +
          (special.urgent ? `\n• Urgent: ${rs(special.urgent)}` : '');
    }
    out += ur
      ? '\n\nیہ فیس ایڈمن ڈیش بورڈ کے موجودہ ڈیٹا سے ہے اور آسان اقساط میں ہے۔ جو فیس اوپر درج نہیں، وہ ڈیش بورڈ میں درج نہیں ہے۔'
      : '\n\nYe fees admin dashboard ke current data se hain, asaan aqsaat mein hai. Jo fees upar nahi likhi, wo dashboard mein mojood nahi hai.';
    return head + out;
  }
  if (special && mode !== 'monthly') {
    return head + (ur
      ? `**${classLabel(cls, lang)}**\n• داخلہ فیس (نارمل): ${rs(special.normal)?.replace('Rs ', '') || ''} روپے` +
        (special.urgent ? `\n• داخلہ فیس (ارجنٹ): ${rs(special.urgent)?.replace('Rs ', '')} روپے` : '')
      : `**${cls}**\n• Admission fee (normal): ${rs(special.normal) || ''}` +
        (special.urgent ? `\n• Admission fee (urgent): ${rs(special.urgent)}` : ''));
  }
  if (!data.fees.length) return ur
    ? 'جامعہ شیرِ ربانی کی فیس کا ڈیٹا ابھی لوڈ ہو رہا ہے، چند سیکنڈ بعد دوبارہ پوچھیں۔'
    : 'Jamia Sher-e-Rabbani ki fees ka data abhi load ho raha hai, chand second baad dobara poochain.';
  return ur
    ? `جامعہ شیرِ ربانی میں ${classLabel(cls, lang)} کی فیس ایڈمن ڈیش بورڈ میں ابھی درج نہیں ملی۔ ${CONTACT_LINE}`
    : `Jamia Sher-e-Rabbani mein ${cls} ki fees admin dashboard mein abhi darj nahi mili. ${CONTACT_LINE}`;
}

function generalFees(data: BotData, wantAllList: boolean, lang: FeeLang = 'roman'): string {
  const ur = lang === 'urdu';
  const head = data.feeConfig?.admissionFee || data.feeConfig?.registrationFee
    ? (ur
      ? `**جامعہ شیرِ ربانی، مانانوالہ — فیس**\nسیشن ${data.feeConfig.session || ''} کی عام داخلہ فیس ${rs(data.feeConfig.admissionFee)?.replace('Rs ', '') || ''} روپے` +
        (data.feeConfig.registrationFee ? ` اور رجسٹریشن فیس ${rs(data.feeConfig.registrationFee)?.replace('Rs ', '')} روپے ہے۔` : ' ہے۔')
      : `**Jamia Sher-e-Rabbani, Mananwala — Fees**\nSession ${data.feeConfig.session || ''} ki aam admission fee ${rs(data.feeConfig.admissionFee) || ''}` +
        (data.feeConfig.registrationFee ? ` aur registration fee ${rs(data.feeConfig.registrationFee)} hai.` : ' hai.'))
    : (ur
      ? '**جامعہ شیرِ ربانی، مانانوالہ — فیس**\nفیس ہر کلاس کی الگ ہے اور ایڈمن ڈیش بورڈ کے موجودہ ڈیٹا سے آتی ہے۔'
      : '**Jamia Sher-e-Rabbani, Mananwala — Fees**\nFees har class ki alag hai aur admin dashboard ke current data se aati hai.');
  // Aam fees poochay to saari classes ki list wazeh de do, sirf sawal wapas nahi.
  if (data.fees.length) {
    const byClass = new Map<string, FeeStructure[]>();
    for (const f of data.fees) {
      const list = byClass.get(f.classProgram) || [];
      list.push(f);
      byClass.set(f.classProgram, list);
    }
    const lines: string[] = [];
    for (const cls of CLASSES) {
      const rows = byClass.get(cls);
      if (!rows?.length) continue;
      const sig = (f: FeeStructure) => feeBits(f, 'roman').join('|');
      if (rows.length > 1 && rows.every((f) => sig(f) === sig(rows[0]))) {
        lines.push(`• **${classLabel(cls, lang)}** (${ur ? 'طلبہ و طالبات' : 'Tulba + Talibat'}): ${feeBits(rows[0], lang).join(', ') || (ur ? 'ڈیش بورڈ میں درج نہیں' : 'dashboard mein darj nahi')}`);
      } else {
        for (const f of rows) {
          lines.push(`• **${classLabel(cls, lang)}** (${sectionLabel(f.sectionType, lang)}): ${feeBits(f, lang).join(', ') || (ur ? 'ڈیش بورڈ میں درج نہیں' : 'dashboard mein darj nahi')}`);
        }
      }
    }
    // Dashboard mein koi class CLASSES se bahar ho to wo bhi list mein aaye.
    for (const [cls, rows] of byClass) {
      if (CLASSES.includes(cls)) continue;
      for (const f of rows) {
        lines.push(`• **${classLabel(cls, lang)}** (${sectionLabel(f.sectionType, lang)}): ${feeBits(f, lang).join(', ') || (ur ? 'ڈیش بورڈ میں درج نہیں' : 'dashboard mein darj nahi')}`);
      }
    }
    return head + (ur ? '\n\n**تمام کلاسز کی فیس**\n' : '\n\n**Tamam classes ki fees**\n') + lines.join('\n') +
      (ur
        ? '\n\nیہ فیس ایڈمن ڈیش بورڈ کے موجودہ ڈیٹا سے ہے اور آسان اقساط میں ہے۔ کسی ایک کلاس کی مکمل تفصیل کے لیے کلاس کا نام لکھ دیں، مثلاً ”عالمیہ دوم کی فیس“۔'
        : '\n\nYe fees admin dashboard ke current data se hain, asaan aqsaat mein hai. Kisi ek class ki mukammal tafseel ke liye class ka naam likh dein, maslan "Alamiya Dom ki fees".');
  }
  if (!wantAllList) {
    return head + (ur
      ? '\n\nفیس کا ڈیٹا ابھی لوڈ ہو رہا ہے، چند سیکنڈ بعد دوبارہ پوچھیں۔'
      : '\n\nFees ka data abhi load ho raha hai, chand second baad dobara poochain.');
  }
  return head + (ur
    ? '\n\nفیس کا ڈیٹا ابھی لوڈ ہو رہا ہے، چند سیکنڈ بعد دوبارہ پوچھیں۔'
    : '\n\nFees ka data abhi load ho raha hai, chand second baad dobara poochain.');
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
type ConvoReply = { text: string; chips: string[]; strong?: boolean; needsAi?: boolean };
function conversationAnswer(raw: string, q: string, ctx: Ctx): ConvoReply | null {
  const urdu = /[؀-ۿ]/.test(raw);
  const hindi = /[ऀ-ॿ]/.test(raw);
  // English pehchan exact alfaaz se, warna "thak" lafz "thank" se mil jata hai.
  const englishWords = new Set(['hello', 'hi', 'hey', 'how', 'what', 'who', 'thanks', 'thank', 'bye', 'please', 'good', 'help', 'weather', 'joke', 'you', 'are']);
  const english = !urdu && !hindi && q.split(' ').some((t) => englishWords.has(t));
  const say = (roman: string, ur?: string, en?: string, hi?: string) =>
    urdu && ur ? ur : hindi && hi ? hi : english && en ? en : roman;
  const nameBit = ctx.userName ? ` ${ctx.userName}` : '';
  const reply = (text: string, chips: string[] = QUICK, strong = false, needsAi = false): ConvoReply =>
    ({ text, chips, strong, needsAi });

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

  // Percent, square aur pahara (table).
  const pct = raw.match(/(\d+(?:\.\d+)?)\s*(?:ka|ki|of)\s*(\d+(?:\.\d+)?)\s*(percent|%|feesad)/i) ||
    raw.match(/(\d+(?:\.\d+)?)\s*(percent|%)\s*(?:of|ka)\s*(\d+(?:\.\d+)?)/i);
  if (pct) {
    const isSecond = /percent|%/.test(pct[2]) && pct[0].indexOf(pct[2]) < pct[0].indexOf(pct[3] || '');
    const base = parseFloat(isSecond ? pct[3] : pct[1]);
    const rate = parseFloat(isSecond ? pct[1] : pct[2]);
    const ans = (base * rate) / 100;
    return reply(`${base} ka ${rate} percent = **${Number.isInteger(ans) ? ans : ans.toFixed(2)}**`, QUICK, true);
  }
  const sq = raw.match(/(\d+(?:\.\d+)?)\s*(?:ka square|ka murabba|square|²)/i);
  if (sq) {
    const n = parseFloat(sq[1]);
    return reply(`${n} ka square = **${n * n}**`, QUICK, true);
  }
  const table = raw.match(/(\d{1,2})\s*(?:ka pahara|ka table|ki table|times table)/i);
  if (table) {
    const n = parseInt(table[1], 10);
    const lines = Array.from({ length: 10 }, (_, i) => `${n} × ${i + 1} = ${n * (i + 1)}`);
    return reply(`**${n} ka pahara**\n` + lines.join('\n'), QUICK, true);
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
  if (has(q, ['bore ho', 'boring', 'بور ہو', 'बोर हो']) ||
      (has(q, ['dil nahi lag']) && !has(q, ['parhai', 'padhai', 'پڑھائی', 'पढ़ाई']))) {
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

  // Tareef aur dil ki baat share karna: bot sune, jawab insaanon jaisa de.
  if (has(q, ['acha laga', 'achha laga', 'bohat achay', 'bohat ache', 'bahut ache', 'zabardast bot', 'shabash',
      'aap achay hain', 'aap ache hain', 'dil khush', 'बहुत अच्छे', 'अच्छा लगा', 'بہت اچھے', 'اچھا لگا'])) {
    return reply(say(`Bohat shukriya${nameBit}, aap ki ye baat sun kar dil khush ho gaya. Main yahin hoon, jab dil kare baat karein ya kuch poochain.`,
      'بہت شکریہ، آپ کی یہ بات سن کر دل خوش ہو گیا۔ میں یہیں ہوں، جب دل کرے بات کریں یا کچھ پوچھیں۔',
      'Thank you so much, that made my day. I am right here whenever you want to talk or ask something.',
      'बहुत शुक्रिया, आपकी यह बात सुनकर दिल खुश हो गया। मैं यहीं हूँ, जब दिल करे बात करें या कुछ पूछें।'));
  }
  if (has(q, ['dil udaas', 'udaas hai', 'akela hoon', 'akeli hoon', 'akela mehsoos', 'ghar mein tension',
      'ghar ki tension', 'dil nahi lagta', 'parhai mein dil', 'padhai mein dil', 'mushkil lagta hai',
      'दिल उदास', 'अकेला हूँ', 'دل اداس', 'اکیلا ہوں'])) {
    return reply(say('Main sun raha hoon, aap akelay nahi hain. Allah dil ko sukoon ata farmaye. ' +
      'Parhai mein dil na lage to chhota sa hadaf rakhein, roz thoda thoda, aur namaz aur dua se dil ko taqwiyat dein. ' +
      'Agar Jamia mein dakhle ya course ke baare mein mashwara chahiye to bata dein, rehnumai kar dunga.',
      'میں سن رہا ہوں، آپ اکیلے نہیں ہیں۔ اللہ دل کو سکون عطا فرمائے۔ اگر جامعہ میں داخلے یا کورس کے بارے میں مشورہ چاہیے تو بتا دیں۔',
      'I am listening, you are not alone. May Allah grant your heart peace. If you would like advice about admission or a course at the Jamia, tell me and I will guide you.',
      'मैं सुन रहा हूँ, आप अकेले नहीं हैं। अल्लाह दिल को सुकून अता फरमाए। अगर जामिया में दाखिले या कोर्स के बारे में मशवरा चाहिए तो बता दें।'), QUICK, false, true);
  }
  if (has(q, ['mashwara dein', 'mashwara do', 'mashwara chahiye', 'salah dein', 'advice', 'مشورہ دیں', 'مشورہ دو', 'मशवरा दें', 'सलाह दें'])) {
    return reply(say('Ji zaroor, mashwara hazir hai. Bas ye bata dein ke baat kis baare mein hai: dakhla, course ka intikhab, parhai, ya koi aur baat? ' +
      'Apni taleem aur umar bhi bata dein to mashwara aap ke hisaab se dunga.',
      'جی ضرور، مشورہ حاضر ہے۔ بس یہ بتا دیں کہ بات کس بارے میں ہے: داخلہ، کورس کا انتخاب، پڑھائی، یا کوئی اور بات؟',
      'Of course, I am happy to advise. Just tell me what it is about: admission, choosing a course, studies, or something else? Share your education and age too, so my advice fits you.',
      'जी ज़रूर, मशवरा हाज़िर है। बस यह बता दें कि बात किस बारे में है: दाखिला, कोर्स का चुनाव, पढ़ाई, या कोई और बात?'), QUICK, false, true);
  }
  if (has(q, ['deen seekhna', 'ilm seekhna', 'quran seekhna', 'seekhna chahta hoon', 'seekhna chahti hoon',
      'parhna chahta hoon', 'padhna chahta hoon', 'دین سیکھنا', 'علم سیکھنا', 'दीन सीखना', 'इल्म सीखना'])) {
    return reply(say('MashaAllah, ye bohat achi niyyat hai. Jamia mein Hifz, Tajweed, Dars-e-Nizami, Arabic aur khusoosi courses hain. ' +
      'Aap apni taleem aur umar bata dein, main aap ke liye munasib course ka mashwara dunga. Maslan BA pass ke liye Almiya Khasusi, ' +
      'college students ke liye shaam ka khusoosi Dars-e-Nizami.',
      'ماشاءاللہ، یہ بہت اچھی نیت ہے۔ جامعہ میں حفظ، تجوید، درسِ نظامی، عربی اور خصوصی کورسز ہیں۔ آپ اپنی تعلیم اور عمر بتا دیں، میں مناسب کورس کا مشورہ دوں گا۔',
      'MashaAllah, that is a beautiful intention. The Jamia offers Hifz, Tajweed, Dars-e-Nizami, Arabic and special courses. Tell me your education and age, and I will suggest a suitable course.',
      'माशाअल्लाह, यह बहुत अच्छी नियत है। जामिया में हिफ़्ज़, तजवीद, दरस-ए-निज़ामी, अरबी और ख़ुसूसी कोर्स हैं। आप अपनी तालीम और उम्र बता दें, मैं मुनासिब कोर्स का मशवरा दूँगा।'),
      ['Courses', 'Admission', 'Fees', 'Contact']);
  }
  // Ulta sawal, gaali ya behes: tameez se mana karo, topic par wapas lao.
  if (has(q, ['bakwas', 'bewaqoof', 'pagal ho', 'siyasi behes', 'mazhabi behes', 'firqa', 'बकवास', 'بکواس'])) {
    return reply(say('Maazrat, main behes ya sakht alfaaz ke liye nahi hoon. Main Jamia ki maloomat aur achi guftagu ke liye hazir hoon. Farmayein, kya janna hai?',
      'معذرت، میں بحث یا سخت الفاظ کے لیے نہیں ہوں۔ میں جامعہ کی معلومات اور اچھی گفتگو کے لیے حاضر ہوں۔',
      'Sorry, I am not here for arguments or harsh words. I am here for Jamia information and good conversation. What would you like to know?',
      'माफ़ कीजिए, मैं बहस या सख्त अल्फ़ाज़ के लिए नहीं हूँ। मैं जामिया की जानकारी और अच्छी बातचीत के लिए हाज़िर हूँ।'), QUICK, true);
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

// Mashwara: user ki surat-e-haal dekh kar munasib course ki rehnumai.
// Sirf website ke courses aur un ki asal muddat, koi waada ya nayi baat nahi.
function guidanceAnswer(q: string): string | null {
  const romanNames: Record<number, string> = {
    1: 'Hifz-ul-Quran', 2: 'Dars-e-Nizami', 3: 'Tajweed-o-Qiraat', 4: 'Arabic Language',
    5: 'Takhassus (Mufti course)', 6: 'Khasusi Dars-e-Nizami', 7: 'Almiya Khasusi',
  };
  const courseLine = (id: number) => {
    const c = ALL_COURSES.find((x) => x.id === id);
    return c ? `**${romanNames[id]}** (${c.title}, muddat ${c.duration})` : '';
  };
  const ageMatch = q.match(/(\d{1,2})\s*(saal|sal|years|سال)/);
  const age = ageMatch ? parseInt(ageMatch[1], 10) : null;
  if (has(q, ['ba pass', 'b a pass', 'graduate hoon', 'graduation', 'degree hai', 'بی اے پاس', 'बीए पास'])) {
    return '**Mashwara**\nAap BA pass hain, aap ke liye ' + courseLine(7) +
      ' khaas taur par hai, kam waqt mein Almiya ki sanad ka rasta. Admission aur fees ke liye poochain, tafseel bata deta hoon.';
  }
  if (has(q, ['college student', 'university student', 'college mein', 'university mein', 'mulazim', 'mulazmat', 'job karta', 'job karti', 'naukri karta', 'کالج', 'ملازم', 'कॉलेज', 'नौकरी करता'])) {
    return '**Mashwara**\nCollege, university ya mulazmat ke saath parhne walon ke liye ' + courseLine(6) +
      ' hai, is ki classes shaam ke auqat aur weekend par hoti hain taake aap ki parhai ya mulazmat mutasir na ho.';
  }
  if (has(q, ['beta', 'beti', 'bacha', 'bachi', 'bachay', 'bachon', 'بیٹا', 'بیٹی', 'بچہ', 'बेटा', 'बेटी', 'बच्चा']) ||
      (age !== null && age <= 14)) {
    return '**Mashwara**\nBachon ke liye aam taur par ' + courseLine(1) +
      ' se shuruaat behtar rehti hai, saath ' + courseLine(3) +
      ' se tilawat durust hoti hai. Admission ki umar mukhtalif shobon mein 5 se 80 saal darj hai. ' +
      'Bache ki umar aur pehle ki taleem bata dein to aur wazeh rehnumai kar dunga.';
  }
  if (has(q, ['mufti banna', 'mufti ban-na', 'ifta karna', 'مفتی بننا', 'मुफ्ती बनना'])) {
    return '**Mashwara**\nMufti banne ka rasta ' + courseLine(2) + ' mukammal karne ke baad ' + courseLine(5) +
      ' se hota hai. Pehle Alamiya tak parhna hoga, phir Takhassus mein dakhla milega.';
  }
  if (has(q, ['aalim banna', 'alim banna', 'aalam banna', 'عالم بننا', 'आलिम बनना'])) {
    return '**Mashwara**\nAalim banne ke liye ' + courseLine(2) +
      ' hai, jis ki sanad HEC se MA Arabic / Islamiat ke masawi hai. Is ke marhalay aur mazameen poochain to tafseel bata deta hoon.';
  }
  if (has(q, ['arabic seekhna', 'arbi seekhna', 'arabic language', 'عربی سیکھنا', 'अरबी सीखना'])) {
    return '**Mashwara**\nArabic seekhne ke liye ' + courseLine(4) + ' munasib rahega.';
  }
  if (has(q, ['konsa course', 'kaunsa course', 'konsa behtar', 'kya parhoon', 'kya padhoon',
      'mere liye behtar', 'mere liye theek', 'suggest', 'recommend', 'کونسا کورس', 'मेरे लिए', 'कौनसा कोर्स'])) {
    return '**Mashwara**\nSahi mashware ke liye do cheezein bata dein: aap ki taleem kya hai aur umar kitni hai?\n' +
      '• BA pass hain to Almiya Khasusi\n• College student ya mulazim hain to shaam ka khusoosi Dars-e-Nizami\n' +
      '• Bache ke liye Hifz se shuruaat\n• Aalim banne ke liye mukammal Dars-e-Nizami';
  }
  return null;
}

// Do courses ka farq: dono ki muddat aur mukhtasar taaruf, website data se.
function compareAnswer(ids: number[]): string {
  const lines = ['**Dono courses ka farq**'];
  for (const id of ids.slice(0, 2)) {
    const c = ALL_COURSES.find((x) => x.id === id);
    if (!c) continue;
    const overview = clean(c.overview).split(/(?<=[۔.])\s+/).slice(0, 1).join(' ');
    lines.push(`• **${c.title}**, muddat ${c.duration}, level ${c.level}\n  ${overview}`);
  }
  lines.push('Kis course ki fees ya admission ki tafseel chahiye, naam likh dein.');
  return lines.join('\n');
}

function findAllCourses(q: string): number[] {
  const found: { id: number; pos: number }[] = [];
  for (const c of ALL_COURSES) {
    for (const n of COURSE_KEYS[c.id] || []) {
      const nn = n.replace(/-/g, ' ');
      const i = q.indexOf(nn);
      if (i >= 0) { found.push({ id: c.id, pos: i }); break; }
    }
  }
  return found.sort((a, b) => a.pos - b.pos).map((f) => f.id);
}

// Kul fees: admin dashboard ke adad jod kar, andaza nahi.
function totalFees(data: BotData, cls: string, section?: string, lang: FeeLang = 'roman'): string {
  let rows = data.fees.filter((f) => f.classProgram?.toLowerCase() === cls.toLowerCase());
  if (section) {
    const filtered = rows.filter((f) => (f.sectionType || '').toLowerCase().includes(section));
    if (filtered.length) rows = filtered;
  }
  if (!rows.length) return classFees(data, cls, section, 'all', lang);
  const lines = [lang === 'urdu' ? `**جامعہ شیرِ ربانی، مانانوالہ — ${classLabel(cls, lang)} کی کل فیس، سب ملا کر**` : `**Jamia Sher-e-Rabbani, Mananwala — ${cls} ki kul fees, sab mila kar**`];
  for (const f of rows) {
    const bits: [string, number | undefined][] = [
      ['Admission', f.admissionFee], ['Registration', f.registrationFee],
      ['Phase 1', f.phase1Fee], ['Phase 2', f.phase2Fee], ['Phase 3', f.phase3Fee],
      ['Annual charges', f.annualCharges ?? f.annualFee], ['Exam', f.examFee],
    ];
    const present = bits.filter(([, v]) => typeof v === 'number' && v > 0) as [string, number][];
    const total = present.reduce((sum, [, v]) => sum + v, 0);
    const sec = sectionLabel(f.sectionType, lang);
    lines.push(`• **${classLabel(cls, lang)}${sec ? ` (${sec})` : ''}**: ${present.map(([l, v]) => `${l} ${rs(v)}`).join(' + ')} = **${lang === 'urdu' ? 'کل' : 'Total'} ${rs(total)}**` +
      (f.monthlyFee ? (lang === 'urdu' ? `\n  ماہانہ فیس الگ ہے: ${rs(f.monthlyFee)?.replace('Rs ', '')} روپے ہر مہینہ` : `\n  Monthly fee alag hai: ${rs(f.monthlyFee)} har mahina`) : ''));
  }
  lines.push(lang === 'urdu' ? 'یہ اعداد ایڈمن ڈیش بورڈ کے موجودہ ڈیٹا سے ہیں اور آسان اقساط میں دیے جا سکتے ہیں۔' : 'Ye adad admin dashboard ke current data se hain aur asaan aqsaat mein diye ja sakte hain.');
  return lines.join('\n');
}

/**
 * General knowledge ki teh: Jamia se bahar ke aam sawal.
 * Bina API key ke bot ke andar tayar maloomat hai: Pakistan aur duniya,
 * science, tareekh, Islami bunyadi maloomat, computer, sehat ki aam
 * baatein, parhai aur rozmarra zindagi ke mashwaray, alfaaz ke matlab
 * aur tarjuma, unit tabdeeli. Jo live maloomat chahiye (khabrain, score,
 * qeematein) ya jo waqai darj nahi, wahan bot saaf sorry kehta hai,
 * andaza nahi lagata.
 */
const CAPITALS: Record<string, string> = {
  pakistan: 'Islamabad', india: 'New Delhi', bharat: 'New Delhi', china: 'Beijing',
  'saudi arabia': 'Riyadh', saudia: 'Riyadh', uae: 'Abu Dhabi', dubai: 'Abu Dhabi (UAE ka darul hukumat)',
  uk: 'London', england: 'London', america: 'Washington D.C.', usa: 'Washington D.C.',
  turkey: 'Ankara', turkiye: 'Ankara', iran: 'Tehran', afghanistan: 'Kabul',
  bangladesh: 'Dhaka', nepal: 'Kathmandu', 'sri lanka': 'Colombo', japan: 'Tokyo',
  russia: 'Moscow', france: 'Paris', germany: 'Berlin', italy: 'Rome', spain: 'Madrid',
  canada: 'Ottawa', australia: 'Canberra', egypt: 'Cairo', misr: 'Cairo', iraq: 'Baghdad',
  qatar: 'Doha', kuwait: 'Kuwait City', oman: 'Muscat', malaysia: 'Kuala Lumpur',
  indonesia: 'Jakarta', thailand: 'Bangkok', korea: 'Seoul',
};
const MEANINGS: Record<string, string> = {
  ilm: 'Ilm ka matlab hai janna, maloomat aur samajh.', sabr: 'Sabr ka matlab hai mushkil mein bardasht aur isteqamat.',
  shukr: 'Shukr ka matlab hai neemat par Allah ka ehsaan manna.', taqwa: 'Taqwa ka matlab hai Allah ka khauf aur gunaahon se bachna.',
  ikhlas: 'Ikhlas ka matlab hai amal sirf Allah ki raza ke liye karna.', adab: 'Adab ka matlab hai tameez aur ehtaram.',
  mohabbat: 'Mohabbat ka matlab hai pyar aur lagao.', sukoon: 'Sukoon ka matlab hai chain aur itminan.',
  kamyabi: 'Kamyabi ka matlab hai maqsad hasil karna.', mehnat: 'Mehnat ka matlab hai lagan se kaam karna.',
  waqt: 'Waqt ka matlab hai samay, guzarta hua lamha.', zindagi: 'Zindagi ka matlab hai jeena, hayat.',
  dost: 'Dost wo hai jo mushkil mein saath de.', ustad: 'Ustad wo hai jo ilm sikhaye.',
  kitab: 'Kitab ilm ka khazana hoti hai, parhne ki cheez.', school: 'School taleem ki jagah hai.',
  computer: 'Computer ek electronic machine hai jo data par kaam karti hai, hisaab, likhai, internet sab.',
  internet: 'Internet duniya bhar ke computers ka jaal hai jis se maloomat aur rabta hota hai.',
  ai: 'AI yani Artificial Intelligence, computer ki wo salahiyat jis se wo insaanon ki tarah seekh aur jawab de sakta hai.',
  mobile: 'Mobile phone rabte, internet aur apps ke liye istemal hota hai.',
  sehat: 'Sehat ka matlab hai tandurusti, jism aur zehen ka theek hona.',
};
const TRANSLATIONS: Record<string, string> = {
  pani: 'Water', khana: 'Food', kitab: 'Book', ghar: 'Home / House', dost: 'Friend',
  ustad: 'Teacher', talib: 'Student', mohabbat: 'Love', waqt: 'Time', din: 'Day',
  raat: 'Night', subah: 'Morning', shaam: 'Evening', paisa: 'Money', kaam: 'Work',
  parhai: 'Study', school: 'School', madrasa: 'Seminary / Madrasa', masjid: 'Mosque',
  bazaar: 'Market', sheher: 'City', gaon: 'Village', mulk: 'Country', zindagi: 'Life',
  khushi: 'Happiness', sukoon: 'Peace', mehnat: 'Hard work', kamyabi: 'Success',
  sehat: 'Health', doctor: 'Doctor', bacha: 'Child', larka: 'Boy', larki: 'Girl',
  maa: 'Mother', baap: 'Father', bhai: 'Brother', behen: 'Sister',
};

function generalAnswer(raw: string, q: string): string | null {
  const g = (words: string[]) => has(q, words);

  // Live maloomat: khabrain, score, qeematein, mausam. Andaza nahi.
  if (g(['cricket score', 'match ka score', 'live score', 'aaj ki khabar', 'breaking news',
      'dollar ka rate', 'dollar rate', 'sona ka rate', 'gold rate', 'petrol ki qeemat', 'share market'])) {
    return '**Maazrat**\nSorry, ye live maloomat hai jo mere paas nahi aati, is liye main andaza nahi laga sakta. ' +
      'Taza maloomat ke liye koi news website ya app dekh lein. Aam maloomat ya Jamia ke baare mein kuch poochna ho to main hazir hoon.';
  }

  // Darul hukumat.
  if (g(['darul hukumat', 'dar ul hukumat', 'capital of', 'capital kya', 'capital hai', 'rajdhani'])) {
    for (const [country, capital] of Object.entries(CAPITALS)) {
      if (q.includes(country)) return `**${country.replace(/\b\w/g, (c) => c.toUpperCase())} ka darul hukumat** ${capital} hai.`;
    }
    return 'Kis mulk ka darul hukumat pooch rahe hain? Mulk ka naam likh dein, maslan "Pakistan ka darul hukumat kya hai?"';
  }

  // Pakistan ki aam maloomat.
  if (g(['pakistan kab bana', 'pakistan ki azadi', 'azadi kab mili', '14 august', 'یوم آزادی', 'पाकिस्तान कब बना'])) {
    return '**Pakistan** 14 August 1947 ko azad hua. Bani-e-Pakistan Quaid-e-Azam Muhammad Ali Jinnah hain.';
  }
  if (g(['quaid e azam', 'muhammad ali jinnah', 'bani e pakistan', 'قائد اعظم', 'क़ायद-ए-आज़म'])) {
    return '**Quaid-e-Azam Muhammad Ali Jinnah** Pakistan ke bani aur pehle Governor General thay. Un ka mashhoor usool hai: Iman, Ittehad, Tanzeem.';
  }
  if (g(['allama iqbal', 'shair e mashriq', 'علامہ اقبال', 'अल्लामा इक़बाल'])) {
    return '**Allama Muhammad Iqbal** Pakistan ke qaumi shair aur mufakkir hain. Unhon ne 1930 ke Allahabad khutbe mein alag Muslim riyasat ka tasawwur pesh kiya tha.';
  }
  if (g(['pakistan ke soobay', 'pakistan ke province', 'kitne soobay', 'صوبے', 'प्रांत'])) {
    return '**Pakistan ke soobay** chaar hain: Punjab, Sindh, Khyber Pakhtunkhwa aur Balochistan. Is ke ilawa Gilgit-Baltistan, Azad Kashmir aur Islamabad Capital Territory hain.';
  }
  if (g(['pakistan ki currency', 'pakistan ka sikka', 'currency kya hai'])) {
    return 'Pakistan ki currency **Pakistani Rupee (PKR)** hai.';
  }
  if (g(['qaumi zaban', 'national language', 'قومی زبان', 'राष्ट्रीय भाषा'])) {
    return 'Pakistan ki qaumi zaban **Urdu** hai, aur English bhi sarkari kaam mein istemal hoti hai.';
  }
  if (g(['sab se bara sheher', 'largest city'])) {
    return q.includes('pakistan') || !g(['duniya', 'world'])
      ? 'Pakistan ka sab se bara sheher **Karachi** hai.'
      : 'Duniya ke bare shehron mein Tokyo, Delhi aur Shanghai shamil hain, aabadi ke hisaab se tartib badalti rehti hai.';
  }
  if (g(['sab se bara mulk', 'largest country'])) return 'Duniya ka sab se bara mulk raqbe ke hisaab se **Russia** hai.';
  if (g(['sab se uncha pahar', 'sab se unchi choti', 'mount everest', 'everest'])) {
    return 'Duniya ki sab se unchi choti **Mount Everest** hai, takreeban 8,849 meter unchi, Himalaya mein Nepal aur China ki sarhad par.';
  }
  if (g(['sab se bara samandar', 'largest ocean'])) return 'Duniya ka sab se bara samandar **Pacific Ocean (Behr-ul-Kahil)** hai.';
  if (g(['kitne barazam', 'continents', 'barazam kitne'])) {
    return 'Duniya mein **7 barazam** hain: Asia, Africa, Europe, North America, South America, Australia aur Antarctica.';
  }

  // Science ki bunyadi maloomat.
  if (g(['pani ka formula', 'water formula', 'h2o'])) return 'Pani ka chemical formula **H2O** hai, do hydrogen aur ek oxygen.';
  if (g(['zameen gol', 'earth shape', 'zameen ki shakal'])) return 'Zameen gol hai, halki si chapti hui gend ki tarah, aur Suraj ke gird ghoomti hai.';
  if (g(['suraj', 'sun kya hai']) && g(['kya hai', 'kitna bara', 'door'])) {
    return '**Suraj** ek sitara hai, Zameen se takreeban 15 crore kilometer door. Is ki roshni Zameen tak takreeban 8 minute mein pohanchti hai.';
  }
  if (g(['chand', 'moon']) && g(['kya hai', 'kyun chamakta', 'roshni'])) {
    return '**Chand** Zameen ka qudrati satellite hai. Is ki apni roshni nahi hoti, Suraj ki roshni aks ho kar hum tak aati hai.';
  }
  if (g(['gravity', 'kashish e saql', 'کشش ثقل', 'गुरुत्वाकर्षण'])) {
    return '**Gravity (kashish-e-saql)** wo quwwat hai jo cheezon ko Zameen ki taraf kheenchti hai, is liye har cheez neeche girti hai.';
  }
  if (g(['photosynthesis', 'ziyai taleef', 'ضیائی تالیف'])) {
    return '**Photosynthesis** mein poday Suraj ki roshni, pani aur hawa se apni khurak banate hain aur oxygen kharij karte hain.';
  }
  if (g(['kitni haddiyan', 'bones kitni', 'haddiyan kitni'])) return 'Baligh insaan ke jism mein **206 haddiyan** hoti hain.';
  if (g(['dil ka kaam', 'heart ka kaam', 'dil kya karta'])) {
    return '**Dil** jism mein khoon pump karta hai, har hisse tak oxygen aur ghiza pohanchata hai.';
  }
  if (g(['pani ubalta', 'boiling point', 'ubalne ka darja'])) return 'Pani aam dabao par **100 degree Celsius** par ubalta hai aur 0 degree par jamta hai.';
  if (g(['roshni ki raftaar', 'speed of light'])) return 'Roshni ki raftaar takreeban **3 lakh kilometer fi second** hai.';
  if (g(['kitne sayyaray', 'planets kitne', 'sayyaron ke naam', 'solar system', 'nizam e shamsi'])) {
    return '**Nizam-e-Shamsi** mein 8 sayyaray hain: Mercury (Utarid), Venus (Zuhra), Earth (Zameen), Mars (Mareekh), Jupiter (Mushtari), Saturn (Zuhal), Uranus aur Neptune.';
  }
  if (g(['oxygen', 'hawa mein kya'])) {
    return 'Hawa mein sab se zyada **Nitrogen** (takreeban 78%) aur phir **Oxygen** (takreeban 21%) hoti hai, jo saans ke liye zaroori hai.';
  }

  // Islami bunyadi maloomat, ehtaram ke saath.
  if (g(['islam ke arkan', 'arkan e islam', 'pillars of islam', 'ارکان اسلام', 'इस्लाम के अरकान'])) {
    return '**Islam ke paanch arkan** hain: 1. Kalma-e-Shahadat, 2. Namaz, 3. Roza, 4. Zakat, 5. Hajj (istitaat ho to).';
  }
  if (g(['namaz kitni', 'kitni namazein', 'farz namaz'])) {
    return 'Rozana **paanch farz namazein** hain: Fajr, Zuhr, Asr, Maghrib aur Isha.';
  }
  if (g(['quran mein kitni surah', 'kitni suratein', 'surah kitni', 'قرآن میں کتنی سورتیں', 'क़ुरआन में कितनी सूरह'])) {
    return 'Quran-e-Majeed mein **114 suratein** aur 30 paaray hain.';
  }
  if (g(['pehli surah', 'first surah'])) return 'Quran ki pehli surah **Surah Al-Fatiha** hai.';
  if (g(['ramadan', 'ramzan']) && g(['kya hai', 'kyun', 'mahina'])) {
    return '**Ramadan** Islami saal ka nawan mahina hai, jis mein Musalman roze rakhte hain, tarawih parhte hain aur ibadat mein izafa karte hain.';
  }

  // Computer aur technology.
  if (g(['cpu kya hai', 'cpu ka matlab'])) return '**CPU** computer ka dimagh hai, tamam hisaab aur hidayat par amal karta hai.';
  if (g(['ram kya hai', 'ram ka matlab'])) return '**RAM** computer ki arzi yaad-dasht hai, jitni zyada ho, utne zyada kaam ek saath asani se chalte hain.';
  if (g(['programming kya hai', 'coding kya hai', 'programmer'])) {
    return '**Programming** computer ko hidayat dene ka hunar hai, mukhtalif zabanon mein jaise Python, JavaScript aur C++. Isi se apps aur websites banti hain.';
  }
  if (g(['website kaise banti', 'website banana'])) {
    return 'Website aam taur par HTML, CSS aur JavaScript se banti hai, aur React ya Next.js jaise tools se tez aur khoobsurat ho jati hai. Jamia ki website bhi isi tarah bani hai.';
  }
  if (g(['ai kya hai', 'artificial intelligence kya', 'chatgpt kya hai'])) {
    return '**AI (Artificial Intelligence)** computer ki wo salahiyat hai jis se wo seekh kar sawalon ke jawab, likhai aur tasaveer bana sakta hai. Main bhi ek chhota sa AI assistant hoon, lekin main sirf Jamia ki website ke data aur apni tayar maloomat se jawab deta hoon.';
  }

  // Sehat ki aam maloomat, ilaaj ka mashwara nahi.
  if (g(['pani kitna peena', 'kitna pani', 'پانی کتنا', 'कितना पानी'])) {
    return 'Aam taur par rozana **6 se 8 glass pani** peena munasib samjha jata hai, garmi aur mehnat mein zyada. Ye aam maloomat hai, khaas halat mein doctor se poochain.';
  }
  if (g(['neend kitni', 'kitni neend', 'sleep kitni'])) {
    return 'Baligh insaan ko rozana **7 se 9 ghante** ki neend munasib hai, bachon ko is se zyada.';
  }
  if (g(['exercise', 'warzish', 'ورزش', 'व्यायाम'])) {
    return 'Rozana **30 minute ki paidal chal** ya halki warzish sehat ke liye bohat mufeed hai. Aahista shuru karein aur baqaidgi rakhein.';
  }
  if (g(['bukhar hai', 'bukhar ho gaya', 'tabiyat kharab', 'بخار ہے', 'बुखार है'])) {
    return 'Allah aap ko shifa ata farmaye. Bukhar mein araam karein, pani zyada piyen, aur bukhar tez ho ya do din se zyada rahe to **doctor ko zaroor dikhayein**. Main ilaaj nahi bata sakta, ye aam ehtiyat hai.';
  }

  // Parhai aur rozmarra mashwaray.
  if (g(['parhai kaise karoon', 'padhai kaise', 'exam ki tayari', 'imtihan ki tayari', 'study tips', 'پڑھائی کیسے', 'पढ़ाई कैसे'])) {
    return '**Parhai ke asaan usool**\n• Roz ka chhota hadaf rakhein, ek din mein sab nahi\n• 25 minute parhai, 5 minute waqfa\n• Likha kar yaad karein, sirf parhna kafi nahi\n• Mushkil cheez subah ke waqt parhein\n• Mobile door rakh kar parhein\nAllah aap ko kamyabi ata farmaye.';
  }
  if (g(['cv kaise', 'resume kaise', 'cv banana'])) {
    return '**CV ke bunyadi usool**: naam aur rabta saaf likhein, taleem, hunar aur tajurba tartib se, ek safha kafi hai. Jhoot kabhi na likhein, jo aata hai wahi likhein.';
  }
  if (g(['interview tips', 'interview ki tayari', 'interview kaise'])) {
    return '**Interview ke mashwaray**: waqt par pohanchain, saaf libas pehnein, sawal gaur se sun kar mukhtasar aur sach jawab dein, aur apne hunar ki misaal dein.';
  }
  if (g(['paisay kaise bachayein', 'bachat kaise', 'saving tips'])) {
    return '**Bachat ka asaan tareeqa**: aamdani ka chhota hissa pehle alag rakhein, ghair zaroori kharcha likh kar kam karein, aur qarz se bachein.';
  }
  if (g(['angrezi kaise seekhoon', 'english kaise seekh', 'english seekhna'])) {
    return '**English seekhne ka tareeqa**: roz 10 naye alfaaz yaad karein, chhote jumlay bolne ki mashq karein, English sunain aur ghalti se na darain. Baqaidgi hi asal chaabi hai.';
  }

  // Alfaaz ke matlab aur tarjuma.
  const meaningMatch = q.match(/^([a-z؀-ۿऀ-ॿ ]{2,30}?)\s+(ka matlab|ke matlab|means|meaning)/);
  if (meaningMatch) {
    const word = meaningMatch[1].trim().split(' ').pop() || '';
    if (MEANINGS[word]) return `**${word}**: ${MEANINGS[word]}`;
    return `Maazrat, sorry, "${word}" ka matlab mere tayar alfaaz mein darj nahi hai. Koi aur lafz poochain, maslan "ilm ka matlab" ya "sabr ka matlab".`;
  }
  const transMatch = q.match(/^([a-z]{2,20})\s+(ko english|in english|english mein)/);
  if (transMatch) {
    const word = transMatch[1].trim();
    if (TRANSLATIONS[word]) return `**${word}** ko English mein **${TRANSLATIONS[word]}** kehte hain.`;
    return `Maazrat, sorry, "${word}" ka tarjuma mere tayar alfaaz mein darj nahi hai. Maslan "pani ko english mein kya kehte hain" pooch kar dekhein.`;
  }

  // Unit tabdeeli.
  const conv = raw.match(/(\d+(?:\.\d+)?)\s*(km|kilometer|mile|miles|kg|kilo|pound|pounds|celsius|fahrenheit|feet|foot|inch|kanal|marla|acre)\b/i);
  if (conv && g(['kitne', 'kitna', 'mein', 'convert', 'barabar', 'कितने', 'کتنے'])) {
    const n = parseFloat(conv[1]); const unit = conv[2].toLowerCase();
    const show = (v: number) => (Number.isInteger(v) ? String(v) : v.toFixed(2));
    if (unit === 'km' || unit === 'kilometer') return `${n} kilometer = takreeban **${show(n * 0.621)} mile**.`;
    if (unit === 'mile' || unit === 'miles') return `${n} mile = takreeban **${show(n * 1.609)} kilometer**.`;
    if (unit === 'kg' || unit === 'kilo') return `${n} kilogram = takreeban **${show(n * 2.205)} pound**.`;
    if (unit === 'pound' || unit === 'pounds') return `${n} pound = takreeban **${show(n / 2.205)} kilogram**.`;
    if (unit === 'celsius') return `${n} degree Celsius = **${show(n * 9 / 5 + 32)} degree Fahrenheit**.`;
    if (unit === 'fahrenheit') return `${n} degree Fahrenheit = **${show((n - 32) * 5 / 9)} degree Celsius**.`;
    if (unit === 'feet' || unit === 'foot') return `${n} feet = **${show(n * 12)} inch**, takreeban ${show(n * 0.305)} meter.`;
    if (unit === 'inch') return `${n} inch = takreeban **${show(n * 2.54)} centimeter**.`;
    if (unit === 'kanal') return `${n} kanal = **${show(n * 20)} marla**.`;
    if (unit === 'marla') return `${n} marla = **${show(n / 20)} kanal**.`;
    if (unit === 'acre') return `${n} acre = **${show(n * 8)} kanal** = ${show(n * 160)} marla.`;
  }

  // Umar ka hisaab paidaish ke saal se.
  const born = q.match(/(?:paidaish|born|paida)\D{0,12}(\d{4})/) || q.match(/(\d{4})\s*(mein paida|me paida)/);
  if (born) {
    const year = parseInt(born[1], 10);
    const nowYear = new Date().getFullYear();
    if (year > 1900 && year <= nowYear) {
      return `Agar paidaish ${year} ki hai to is saal aap ki umar takreeban **${nowYear - year} saal** hogi, sahi umar paidaish ke mahine par munhasir hai.`;
    }
  }

  return null;
}


// ---------------------------------------------------------------------------
// Roll Number Slips: Wafaq Gazette 2027 ke 221 records bot ke paas bhi hain.
// User naam (Urdu ya Roman) ya roll number bata kar apna record le sakta hai.
// 22 Dec 2026: 189 slips ready hain (109 talba, 80 talibaat;
// Aaliya/Aamma/Almiya Awwal o Dom aur Qadeem Fuzala ke 8, slipUrl maujood
// hai, download link jawab mein aa jata hai). Baqi 32 slips Wafaq portal
// par roki hui hain, un ke liye yehi sach bataya
// jata hai, koi jhooti date nahi di jati.
// Ye jawab hamesha local data se banta hai, AI ko kabhi nahi jata, taake
// koi ghalat record na ban sakay.
// ---------------------------------------------------------------------------
const SLIPS_LINK = 'https://jamiashererabbani.com/roll-number-slips';
const wafaqGazetteAllYears: WafaqCandidate[] = [...wafaqGazette2027, ...wafaqGazette2026];
const ready2026 = wafaqGazette2026.filter((x) => x.slipUrl).length;
const withheld2026 = wafaqGazette2026.length - ready2026;
const ready2027 = wafaqGazette2027.filter((x) => x.slipUrl).length;
const withheld2027 = wafaqGazette2027.length - ready2027;
// Sawal mein saal likha ho to jawab sirf usi saal ka, warna dono saal ka.
function slipYearOf(q: string): '2026' | '2027' | null {
  const y26 = q.includes('2026') || q.includes('۲۰۲۶');
  const y27 = q.includes('2027') || q.includes('۲۰۲۷');
  if (y26 && !y27) return '2026';
  if (y27 && !y26) return '2027';
  return null;
}
function slipYearLine(year: '2026' | '2027', lang: SlipLang): string {
  if (year === '2026') return lang === 'urdu'
    ? `2026 میں کل ${wafaqGazette2026.length} طلبہ و طالبات ہیں، ${ready2026} سلپس تیار ہیں اور ${withheld2026} سلپس وفاق المدارس الاسلامیہ الرضویہ کے پورٹل سے ابھی جاری نہیں ہوئیں کیونکہ پورٹل پر سلپ بناتے وقت خرابی آ رہی ہے، تصویر والی وجہ نہیں ہے۔ جیسے ہی پورٹل سے سلپ جاری ہوگی یہیں شامل کر دی جائے گی، ان شاء اللہ۔ کسی مسئلے کی صورت میں ڈاکٹر فاروق علی ربانی سے واٹس ایپ پر رابطہ کریں: 03144081516`
    : lang === 'english'
    ? `In 2026 there are ${wafaqGazette2026.length} students, ${ready2026} slips are ready and ${withheld2026} slips have not been issued yet from the Wafaq ul Madaris Al Islamiya Al Rizviya portal because the portal shows an error while generating them; it is not a photo issue. Each slip will be added here as soon as the portal issues it, in shaa Allah. For any issue contact Dr Farooq Ali Rabbani on WhatsApp: 03144081516`
    : `2026 mein kul ${wafaqGazette2026.length} talba o talibaat hain, ${ready2026} slips ready hain aur ${withheld2026} slips Wafaq ul Madaris Al Islamiya Al Rizviya portal se abhi jaari nahi hui kyun ke portal par slip banate waqt kharabi aa rahi hai, tasveer wali wajah nahi hai. Jaise hi portal se slip jaari hogi yahin shamil kar di jayegi, in shaa Allah. Kisi maslay ki surat mein Dr Farooq Ali Rabbani se WhatsApp par rabta karein: 03144081516`;
  return lang === 'urdu'
    ? `2027 میں کل ${wafaqGazette2027.length} طلبہ و طالبات ہیں، ${ready2027} سلپس تیار ہیں اور ${withheld2027} سلپس روکی ہوئی ہیں کیونکہ ان کی تصویر وفاق المدارس الاسلامیہ الرضویہ کے ریکارڈ میں موجود نہیں ہے۔ تصویر کا اندراج مکمل ہوتے ہی سلپ جاری کر دی جائے گی۔ جن کی سلپ روکی ہوئی ہے وہ اپنی تصویر ڈاکٹر فاروق علی ربانی کو واٹس ایپ پر شیئر کر دیں: 03144081516`
    : lang === 'english'
    ? `In 2027 there are ${wafaqGazette2027.length} students, ${ready2027} slips are ready and ${withheld2027} slips are withheld because those students’ photos are not in the Wafaq ul Madaris Al Islamiya Al Rizviya record. Each slip will be issued once the photo entry is complete. Students whose slip is withheld should share their photo with Dr Farooq Ali Rabbani on WhatsApp: 03144081516`
    : `2027 mein kul ${wafaqGazette2027.length} talba o talibaat hain, ${ready2027} slips ready hain aur ${withheld2027} slips withheld hain kyun ke un ki tasveer Wafaq ul Madaris Al Islamiya Al Rizviya ke record mein maujood nahi hai. Tasveer ka indraj mukammal hotay hi slip jaari kar di jayegi. Jin ki slip roki hui hai woh apni tasveer Dr Farooq Ali Rabbani ko WhatsApp par share kar dein: 03144081516`;
}
function slipYearsText(year: '2026' | '2027' | null, lang: SlipLang): string {
  return year ? slipYearLine(year, lang) : slipYearLine('2026', lang) + '\n' + slipYearLine('2027', lang);
}
const SLIP_CHIPS = ['Roll Number Slip', 'Fees', 'Admission', 'Contact'];

// Urdu naam ki mukhtalif likhai ek jaisi kar do: ي/ی, ك/ک, ه/ہ, ة/ۃ, ى/ی,
// hamza wali shaklein, tatweel aur airaab hata kar.
function normUrdu(s: string): string {
  return norm(s)
    .replace(/ي/g, 'ی').replace(/ك/g, 'ک').replace(/ه/g, 'ہ')
    .replace(/ة/g, 'ۃ').replace(/ى/g, 'ی').replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ی').replace(/أ|إ|آ/g, 'ا').replace(/ـ/g, '')
    .replace(/ٰ/g, '').replace(/\s+/g, ' ').trim();
}

// Roman naam ko Urdu naam se milane ke liye aam naamoon ki fehrist.
// Sirf wohi tokens jo gazette ke naamoon mein aate hain.
const ROMAN_NAME_TOKENS: Record<string, string[]> = {
  muhammad: ['محمد'], mohammad: ['محمد'], mohammed: ['محمد'], md: ['محمد'],
  ali: ['علی'], ahmad: ['احمد'], ahmed: ['احمد'], usman: ['عثمان'], osman: ['عثمان'],
  hafiz: ['حافظ'], hussain: ['حسین'], husain: ['حسین'], shah: ['شاہ'],
  abdullah: ['عبداللہ'], khan: ['خان'], shahzad: ['شہزاد'], shehzad: ['شہزاد'],
  ashraf: ['اشرف'], hassan: ['حسن'], hasan: ['حسن'], syed: ['سید'], sayed: ['سید'],
  siddique: ['صدیق'], siddiq: ['صدیق'], zain: ['زین'], javed: ['جاوید'], javaid: ['جاوید'],
  khalil: ['خلیل'], haider: ['حیدر'], hyder: ['حیدر'], allah: ['اللہ'],
  iqbal: ['اقبال'], nawaz: ['نواز'], aamir: ['عامر'], amir: ['عامر'],
  ejaz: ['اعجاز'], ijaz: ['اعجاز'], hamid: ['حامد'], shoaib: ['شعیب'], shuaib: ['شعیب'],
  ramzan: ['رمضان'], ramadan: ['رمضان'], haseeb: ['حسیب'], hasib: ['حسیب'],
  abidin: ['العابدین'], zulfiqar: ['ذوالفقار'], atif: ['عاطف'], ahtisham: ['احتشام'],
  ehtisham: ['احتشام'], bilal: ['بلال'], rehman: ['رحمان'], rahman: ['رحمان'],
  bashir: ['بشیر'], raza: ['رضا'], mubashir: ['مبشر'], mubashar: ['مبشر'],
  qasim: ['قاسم'], maqsood: ['مقصود'], nisar: ['نثار'], azhar: ['اظہر'],
  naeem: ['نعیم'], riaz: ['ریاض'], sajjad: ['سجاد'], aqeel: ['عقیل'], aqil: ['عقیل'],
  ghulam: ['غلام'], aslam: ['اسلم'], mudassar: ['مدثر'], mudassir: ['مدثر'],
  asim: ['عاصم'], shakir: ['شاکر'], awais: ['اویس'], owais: ['اویس'],
  abu: ['ابو'], bakar: ['بکر'], bakr: ['بکر'], zaman: ['الزمان'], bin: ['بن'],
  islam: ['اسلام'], nafees: ['نفیس'], talha: ['طلحہ'], saleem: ['سلیم'], salim: ['سلیم'],
  noman: ['نعمان'], numan: ['نعمان'], mujahid: ['مجاہد'], zaka: ['ذکاء'],
  umair: ['عمیر'], saif: ['سیف'], asad: ['اسد'], ahsan: ['احسن'], akhtar: ['اختر'],
  arman: ['ارمان'], faiz: ['فیض'], hanzala: ['حنظلہ'], kamran: ['کامران'],
  abrar: ['ابرار'], farooqi: ['فاروقی'], muneeb: ['منیب'], ismat: ['عصمت'],
  mubeen: ['مبین'], hammad: ['حماد'], tanveer: ['تنویر'], shakaib: ['شکیب'],
  shakeeb: ['شکیب'], usama: ['اسامہ'], sajid: ['ساجد'], iftikhar: ['افتخار'],
  naveed: ['نوید'], haroon: ['ہارون'], walid: ['ولید'], rashid: ['رشید'],
  raashid: ['راشد'], zia: ['ضیاء'], mustafa: ['المصطفٰی'], mohsin: ['محسن'],
  babar: ['بابر'], shabbir: ['شبیر'], muzamil: ['مزمل'], muzammil: ['مزمل'],
  zafar: ['ظفر'], basit: ['باسط'], fareed: ['فرید'], farid: ['فرید'],
  umar: ['عمر'], omer: ['عمر'], farooq: ['فاروق'], waqas: ['وقاص'],
  saeed: ['سعید'], sarfraz: ['سرفراز'], mukhtar: ['مختار'], saroor: ['سرور'],
  sarwar: ['سرور'], salah: ['صلاح'], deen: ['الدین'], din: ['الدین'],
  rabbani: ['ربانی'], chand: ['چاند'], rana: ['رانا'], sadiq: ['صادق'],
  hanif: ['حنیف'], zahid: ['زاہد'], jameel: ['جمیل'], jamil: ['جمیل'],
  ghazanfar: ['غضنفر'], tehseen: ['تحسین'], tahseen: ['تحسین'],
  inayat: ['عنایت'], tauqeer: ['توقیر'], awaisi: ['اویسی'], owaisi: ['اویسی'],
  zakaria: ['زکریا'], murtaza: ['مرتضٰی'], malik: ['مالک'], nabeel: ['نبیل'],
  hasnian: ['حسنین'], hasnain: ['حسنین'], zaib: ['زیب'], hamza: ['حمزہ'],
  faisal: ['فیصل'], muneer: ['منیر'], munir: ['منیر'], sabir: ['صابر'],
  fida: ['فدا'], akif: ['عاکف'], adeel: ['عدیل'], akram: ['اکرم'],
  ishaq: ['اسحاق'], aziz: ['عزیز'], rizwan: ['رضوان'], arsalan: ['ارسلان'],
  arslan: ['ارسلان'], younas: ['یونس'], younus: ['یونس'], sikandar: ['سکندر'],
  sultan: ['سلطان'], fayyaz: ['فیاض'], yasir: ['یاسر'], safdar: ['صفدر'],
  shahbaz: ['شہباز'], anwar: ['انور'], mustansar: ['مستنصر'], afzal: ['افضل'],
  butt: ['بٹ'], tahir: ['طاہر'], raees: ['رئیس'], gulzar: ['گلزار'],
  shahid: ['شاہد'], mujtaba: ['مجتبٰی'], abubakar: ['ابوبکر', 'ابو'], abdulghafoor: ['عبدالغفور'],
  abdul: ['عبد'], ghafoor: ['الغفور'],
  rafique: ['رفیق'], rafiq: ['رفیق'], yousuf: ['یوسف'], yusuf: ['یوسف'],
  irfan: ['عرفان'], ilyas: ['الیاس'], asghar: ['اصغر'], baig: ['بیگ'], beg: ['بیگ'],
  mushtaq: ['مشتاق'], imran: ['عمران'], chaudhry: ['چوہدری'], choudhry: ['چوہدری'],
  ghaffar: ['الغفار'], habib: ['حبیب'], mansha: ['منشا'], yaseen: ['یٰسین'], yasin: ['یٰسین'],
  mazhar: ['مظہر'], irshad: ['ارشاد'], shafique: ['شفیق'], shafiq: ['شفیق'],
  latif: ['لطیف'], rafi: ['رفیع'], anwarul: ['انوار'], haq: ['الحق'],
};

const SLIP_STOPWORDS = new Set([
  'roll', 'number', 'no', 'num', 'slip', 'slips', 'mera', 'meri', 'mere', 'mujhe',
  'mujhy', 'apna', 'apni', 'record', 'gazette', 'wafaq', 'chahiye', 'chahye',
  'batao', 'bata', 'batain', 'bataen', 'dikhao', 'dikha', 'de', 'do', 'den',
  'please', 'plz', 'hai', 'hain', 'ka', 'ki', 'ke', 'ko', 'se', 'sy', 'par',
  'my', 'me', 'the', 'of', 'for', 'is', 'what', 'find', 'search', 'check',
  'naam', 'name', 'student', 'talib', 'ilm', 'class', 'jamia', 'sher', 'rabbani',
  'mananwala', 'kab', 'kabh', 'aayegi', 'ayegi', 'aayengi', 'ayengi', 'issue',
  'jaari', 'jari', 'download', 'kab', 'when', 'will', 'come', 'coming', 'soon',
  'رول', 'نمبر', 'سلپ', 'میرا', 'میری', 'مجھے', 'اپنا', 'ریکارڈ', 'چاہیے',
  'بتاؤ', 'بتا', 'بتائیں', 'دکھاؤ', 'دے', 'دو', 'دیں', 'ہے', 'ہیں', 'کا',
  'کی', 'کے', 'کو', 'سے', 'پر', 'نام', 'طالب', 'علم', 'کلاس', 'جامعہ',
  'شیر', 'ربانی', 'مانانوالہ', 'کب', 'آئے', 'گی', 'جاری', 'وفاق', 'گیزٹ',
  'wala', 'wali', 'walay', 'bhai', 'janab', 'sahib', 'sahab', 'give', 'show', 'tell', 'bataiye', 'batayein', 'walid', 'father', 'والد',
  'kab', 'kahan', 'kaise', 'kesy', 'kese', 'kitne', 'kitni', 'kitna', 'fee', 'fees', 'print', 'download',
  'mobile', 'kambal', 'chaddar', 'chadar', 'qayaam', 'qayam', 'muft', 'free', 'imtihan', 'exam', 'exams',
  'january', 'jan', 'bhool', 'gaya', 'gayi', 'nahi', 'mil', 'raha', 'rahi', 'spelling', 'ghalat', 'galat',
  'when', 'where', 'how', 'many', 'much', 'students', 'total', 'board', 'wafaq', 'madaris', 'islamiya', 'rizviya',
  'کب', 'کہاں', 'کیسے', 'کتنے', 'کتنی', 'فیس', 'پرنٹ', 'موبائل', 'کمبل', 'چادر', 'قیام', 'مفت', 'امتحان',
  'rol', 'nmbr', 'sleap', 'slipps', 'gazat', 'gazzette', 'mein', 'le', 'ja', 'sakta', 'sakti', 'sakte',
  'hun', 'hoon', 'hoga', 'hogi', 'karna', 'karoon', 'karun', 'milegi', 'milengi', 'aayega',
  'ڈاؤن', 'لوڈ', 'ہوگی', 'ہوگا', 'ملے', 'گی', 'سکتا', 'سکتی', 'میں', 'لے', 'جا', 'ہوں', 'کروں', 'کرنا',
  'کریں', 'کرے', 'گا', 'چاہتا', 'چاہتی', 'طریقہ', 'بتا', 'دیں',
  'بھول', 'گیا', 'نہیں', 'مل', 'رہا', 'غلط', 'جنوری', 'طلبہ', 'کل', 'بورڈ', 'مدارس', 'اسلامیہ', 'رضویہ',
]);


type SlipLang = 'urdu' | 'roman' | 'english';
function slipLangOf(raw: string, q: string): SlipLang {
  if (/[؀-ۿ]/.test(raw)) return 'urdu';
  const english = ['when', 'where', 'how', 'what', 'please', 'students', 'total', 'forgot', 'lost', 'print', 'bring', 'allowed', 'free', 'stay', 'blanket', 'board', 'name', 'many', 'much', 'fee'];
  const roman = ['hai', 'hain', 'karna', 'karoon', 'le', 'ja', 'sakte', 'kab', 'kahan', 'kaise', 'kesy', 'mera', 'meri', 'mujhe', 'mujhy', 'chahiye', 'batao', 'bata', 'kitne', 'kitni', 'nahi', 'aayegi', 'ayegi', 'bhool', 'gaya', 'imtihan', 'kambal', 'qayaam', 'muft', 'walid', 'naam'];
  const tokens = q.split(' ');
  const e = english.filter((w) => tokens.includes(w)).length;
  const r = roman.filter((w) => tokens.includes(w)).length;
  return e > r && e >= 1 ? 'english' : 'roman';
}
const BOARD_FULL = 'Wafaq ul Madaris Al Islamiya Al Rizviya';
const BOARD_FULL_URDU = 'وفاق المدارس الاسلامیہ الرضویہ';

function slipRecordText(c: WafaqCandidate, lang: SlipLang = 'roman'): string {
  if (lang === 'urdu') {
    const slipLine = c.slipUrl
      ? `• **رول نمبر سلپ ڈاؤن لوڈ:** ${c.slipUrl}`
      : '• **رول نمبر سلپ:** یہ سلپ ابھی روکی ہوئی ہے کیونکہ تصویر وفاق المدارس الاسلامیہ الرضویہ کے ریکارڈ میں موجود نہیں ہے۔ رول نمبر اوپر درج ہے اور ویب سائٹ پر بھی موجود ہے۔ تصویر کا اندراج مکمل ہوتے ہی سلپ جاری کر دی جائے گی، ان شاء اللہ۔ اپنی تصویر ڈاکٹر فاروق علی ربانی کو واٹس ایپ پر شیئر کر دیں: 03144081516';
    return (
      '**جامعہ شیرِ ربانی، مانانوالہ — رول نمبر سلپ ریکارڈ**\n' +
      `• **نام:** ${c.candidateName}\n• **والد کا نام:** ${c.fatherName}\n• **کلاس:** ${c.program}\n` +
      `• **رول نمبر:** ${c.rollNumber}\n• **سیشن:** ${c.academicSession}\n• **الحاق نمبر:** ${c.affiliationNumber}\n` +
      `• **بورڈ:** ${BOARD_FULL_URDU}\n` + slipLine + '\n' +
      `ویب سائٹ پر کلاس، طلبہ یا طالبات اور نام منتخب کر کے سلپ یہاں سے ڈاؤن لوڈ کریں: ${SLIPS_LINK}\n` +
      'اگر یہ آپ کا ریکارڈ نہیں ہے تو پورا نام والد کے نام کے ساتھ، یا رول نمبر لکھ دیں۔'
    );
  }
  const en = lang === 'english';
  const slipLine = c.slipUrl
    ? `• **${en ? 'Roll number slip download' : 'Roll number slip download'}:** ${c.slipUrl}`
    : en
      ? (c.withheldReason === 'generation'
          ? '• **Roll number slip:** this slip has not been issued yet from the Wafaq ul Madaris Al Islamiya Al Rizviya portal; the portal shows an error while generating it. The roll number above is also shown on the website. It will be added here as soon as the portal issues it, in shaa Allah. For any issue contact Dr Farooq Ali Rabbani on WhatsApp: 03144081516'
          : '• **Roll number slip:** this slip is currently withheld because the photo is not in the Wafaq ul Madaris Al Islamiya Al Rizviya record. The roll number above is also shown on the website. The slip will be issued once the photo entry is complete, in shaa Allah. Please share your photo with Dr Farooq Ali Rabbani on WhatsApp: 03144081516')
      : (c.withheldReason === 'generation'
          ? '• **Roll number slip:** ye slip Wafaq ul Madaris Al Islamiya Al Rizviya portal se abhi jaari nahi hui, portal par slip banate waqt kharabi aa rahi hai. Roll number oopar darj hai aur website par bhi maujood hai. Jaise hi portal se slip jaari hogi, yahin shamil kar di jayegi, in shaa Allah. Kisi bhi maslay ki surat mein Dr Farooq Ali Rabbani se WhatsApp par rabta karein: 03144081516'
          : '• **Roll number slip:** ye slip abhi roki hui hai kyun ke tasveer Wafaq ul Madaris Al Islamiya Al Rizviya ke record mein maujood nahi hai. Roll number oopar darj hai aur website par bhi maujood hai. Tasveer ka indraj mukammal hotay hi slip jaari kar di jayegi, in shaa Allah. Apni tasveer Dr Farooq Ali Rabbani ko WhatsApp par share kar dein: 03144081516');
  return (
    `**${en ? 'Jamia Sher-e-Rabbani, Mananwala — Roll Number Slip Record' : 'جامعہ شیرِ ربانی، مانانوالہ — Roll Number Slip Record'}**\n` +
    `• **${en ? 'Name' : 'Naam'}:** ${c.candidateName}\n` +
    `• **${en ? "Father's name" : 'Walid ka naam'}:** ${c.fatherName}\n` +
    `• **Class:** ${c.program}\n• **Roll Number:** ${c.rollNumber}\n` +
    `• **Session:** ${c.academicSession}\n• **${en ? 'Affiliation Number' : 'Ilhaaq Number'}:** ${c.affiliationNumber}\n` +
    `• **Board:** ${BOARD_FULL}\n` + slipLine + '\n' +
    (en ? `On the website, select year, then class, then Tulba or Talabat, then your name to download your slip here: ${SLIPS_LINK}\nIf this is not your record, write your full name with your father's name, or your roll number.`
        : `Website par saal, phir class, phir Tulba ya Talabat, phir naam select kar ke slip yahan se download karein: ${SLIPS_LINK}\nAgar ye aap ka record nahi hai to pura naam walid ke naam ke saath, ya roll number likh dein.`)
  );
}

function slipInfoText(lang: SlipLang = 'roman', year: '2026' | '2027' | null = null): string {
  if (year) {
    const steps = lang === 'urdu' ? 'سلپ ڈاؤن لوڈ کرنے کا طریقہ: پہلے سال ' + year + ' منتخب کریں، پھر کلاس منتخب کریں، پھر طلبہ یا طالبات منتخب کریں، اس کے بعد نام منتخب کریں اور سلپ ڈاؤن لوڈ کریں۔'
      : lang === 'english' ? 'To download your slip: first select year ' + year + ', then select your class, then select Tulba or Talabat, then select your name and download the slip.'
      : 'Slip download karne ka tareeqa: pehle saal ' + year + ' select karein, phir class select karein, phir Tulba ya Talabat select karein, phir naam select karein aur slip download karein.';
    const head = lang === 'english' ? '**Jamia Sher-e-Rabbani, Mananwala — Roll Number Slips ' + year + '**' : '**جامعہ شیرِ ربانی، مانانوالہ — Roll Number Slips ' + year + '**';
    return head + '\n' + slipYearLine(year, lang) + '\n' + steps + '\n' + SLIPS_LINK;
  }
  const baseClassOf = (program: string) => program.replace(' طالبات', '').replace('خصوصی الشہادۃ العالمیۃ سال دوم', 'خصوصی عالمیہ دوم').replace('خصوصی الشہادۃ العالمیۃ سال اول', 'خصوصی عالمیہ اول'); const classes = new Set(wafaqGazette2027.map((c) => baseClassOf(c.program))).size;
  if (lang === 'urdu') return (
    '**جامعہ شیرِ ربانی، مانانوالہ — رول نمبر سلپس**\n' +
    `${BOARD_FULL_URDU} کے سالانہ امتحان 2027 کے لیے جامعہ شیرِ ربانی کے ${wafaqGazette2027.length} طلبہ کا ریکارڈ (${classes} کلاسیں) ویب سائٹ پر درج ہے۔\n` +
    '189 سلپس تیار ہیں، 109 طلبہ اور 80 طالبات، اور یہیں سے ڈاؤن لوڈ ہو سکتی ہیں۔ باقی 32 سلپس روکی ہوئی ہیں کیونکہ ان طلبہ و طالبات کی تصویر وفاق المدارس الاسلامیہ الرضویہ کے ریکارڈ میں موجود نہیں ہے، تصویر کا اندراج مکمل ہوتے ہی سلپ جاری کر دی جائے گی۔ تمام 221 طلبہ و طالبات کے رول نمبر ویب سائٹ پر موجود ہیں۔ جن کی سلپ روکی ہوئی ہے وہ اپنی تصویر ڈاکٹر فاروق علی ربانی کو واٹس ایپ پر شیئر کر دیں: 03144081516\n' +
    `سالانہ امتحان 2026 کے ${wafaqGazette2026.length} طلبہ و طالبات کا ریکارڈ بھی ویب سائٹ پر درج ہے، ${ready2026} سلپس تیار ہیں اور ${withheld2026} سلپس وفاق المدارس الاسلامیہ الرضویہ کے پورٹل سے ابھی جاری نہیں ہوئیں، پورٹل پر سلپ بناتے وقت خرابی آ رہی ہے۔\n` +
    'سلپ ڈاؤن لوڈ کرنے کا طریقہ: پہلے سال منتخب کریں، پھر کلاس منتخب کریں، پھر طلبہ یا طالبات منتخب کریں، اس کے بعد نام منتخب کریں اور سلپ ڈاؤن لوڈ کریں۔ اپنا ریکارڈ یہیں سے بھی لینے کے لیے پورا نام اردو میں یا رول نمبر لکھ دیں، مثلاً "ابو بکر صدیق" یا "1-6010183"، میں نام، والد کا نام، کلاس اور رول نمبر بتا دوں گا۔\n' +
    `ویب سائٹ پر سلپ یہاں سے ڈاؤن لوڈ کریں: ${SLIPS_LINK}`
  );
  if (lang === 'english') return (
    '**Jamia Sher-e-Rabbani, Mananwala — Roll Number Slips**\n' +
    `Records of ${wafaqGazette2027.length} Jamia Sher-e-Rabbani students (${classes} classes) for the ${BOARD_FULL} annual examination 2027 are on the website.\n` +
    '189 slips are ready, 109 male and 80 female, and can be downloaded here. 32 slips are withheld because those students’ photos are not in the Wafaq ul Madaris Al Islamiya Al Rizviya record; each slip will be issued once the photo entry is complete. Roll numbers of all 221 students are shown on the website. Students whose slip is withheld should share their photo with Dr Farooq Ali Rabbani on WhatsApp: 03144081516\n' +
    `Records of ${wafaqGazette2026.length} students for the annual examination 2026 are also on the website, ${ready2026} slips are ready and ${withheld2026} slips have not been issued yet from the Wafaq ul Madaris Al Islamiya Al Rizviya portal because the portal shows an error while generating them.\n` +
    'To download your slip: first select your year, then select your class, then select Tulba or Talabat, then select your name and download the slip. You can also write your full name or roll number here, for example "1-6010183", and I will tell you the name, father name, class and roll number.\n' +
    `Download your slip on the website here: ${SLIPS_LINK}`
  );
  return (
    '**جامعہ شیرِ ربانی، مانانوالہ — Roll Number Slips**\n' +
    `${BOARD_FULL} saalana imtihan 2027 ke liye Jamia Sher-e-Rabbani ke ${wafaqGazette2027.length} talba ka record (${classes} classes) website par darj hai.\n` +
    '189 slips ready hain, 109 talba aur 80 talibaat, aur yahin se download ho sakti hain. Baqi 32 slips withheld (roki hui) hain kyun ke un talba o talibaat ki tasveer Wafaq ul Madaris Al Islamiya Al Rizviya ke record mein maujood nahi hai, tasveer ka indraj mukammal hotay hi slip jaari kar di jayegi. Tamam 221 talba o talibaat ke roll number website par maujood hain. Jin ki slip roki hui hai woh apni tasveer Dr Farooq Ali Rabbani ko WhatsApp par share kar dein: 03144081516\n' +
    `Saalana imtihan 2026 ke ${wafaqGazette2026.length} talba o talibaat ka record bhi website par darj hai, ${ready2026} slips ready hain aur ${withheld2026} slips Wafaq ul Madaris Al Islamiya Al Rizviya portal se abhi jaari nahi hui, portal par slip banate waqt kharabi aa rahi hai.\n` +
    'Slip download karne ka tareeqa: pehle saal select karein, phir class select karein, phir Tulba ya Talabat select karein, phir naam select karein aur slip download karein. Apna record yahin se lene ke liye mujhe apna **pura naam** ya **roll number** likh dein, maslan "ابو بکر صدیق" ya "1-6010183", main naam, walid ka naam, class aur roll number bata dunga.\n' +
    `Website par slip yahan se download karein: ${SLIPS_LINK}`
  );
}

// Slips se mutalliq har aam sawal ka jawab, usi zubaan mein jis mein sawal hai.
// Sach yehi hai: slips abhi jaari nahi hui, koi jhooti date nahi.
function slipFaqText(q: string, lang: SlipLang): string | null {
  const topics: string[] = [];
  const add = (key: string, words: string[]) => { if (has(q, words)) topics.push(key); };
  add('when', ['kab aayegi', 'kab ayegi', 'kab aayengi', 'kab ayengi', 'kab milegi', 'kab milengi', 'kab jaari', 'kab jari', 'when will', 'when are', 'issue kab', 'آئے گی', 'کب آئے', 'کب جاری', 'کب ملے']);
  add('where', ['kahan se download', 'kahan se milegi', 'download kahan', 'download kaise', 'download kesy', 'kaise download', 'kesy download', 'download karoon', 'download karun', 'download karna', 'where can i download', 'how to download', 'کہاں سے ڈاؤن لوڈ', 'ڈاؤن لوڈ کیسے', 'ڈاؤن لوڈ کہاں', 'کیسے ڈاؤن لوڈ', 'ڈاؤن لوڈ کروں', 'ڈاؤن لوڈ کریں', 'ڈاؤن لوڈ کرنا', 'کہاں سے ملے گی', 'کیسے ملے گی']);
  // Download sawal lafzon ke order par munhasir nahi: "کیسے ڈاؤن لوڈ کروں"
  // aur "ڈاؤن لوڈ کیسے کروں" dono ek hi aam sawal hain, naam search nahi.
  if (!topics.includes('where')
    && has(q, ['download', 'ڈاؤن لوڈ'])
    && has(q, ['kaise', 'kesy', 'kese', 'kahan', 'karoon', 'karun', 'karna', 'how', 'where',
      'کیسے', 'کہاں', 'کروں', 'کریں', 'کرنا', 'کدھر'])) {
    topics.push('where');
  }
  add('why', ['kyun roki', 'kyon roki', 'kyun withheld', 'withheld kyun', 'slip kyun nahi', 'slips kyun nahi', 'wajah kia hai', 'wajah kya hai', 'why withheld', 'why is my slip', 'why are slips', 'why is the slip', 'کیوں روکی', 'سلپ کیوں', 'وجہ کیا', 'کیوں نہیں ملی']);
  if (!topics.includes('why')
    && has(q, ['kyun', 'kyon', 'why', 'کیوں', 'wajah', 'وجہ', 'reason'])
    && has(q, ['roki', 'withheld', 'nahi mili', 'nahi aya', 'nahi aayi', 'روکی', 'نہیں ملی', 'wajah', 'وجہ', 'reason'])) {
    topics.push('why');
  }
  add('print', ['print', 'پرنٹ']);
  add('bring', ['saath lana', 'sath lana', 'saath le kar', 'exam din', 'imtihan ke din', 'bring', 'ساتھ لانا', 'ساتھ لے کر', 'امتحان کے دن']);
  add('notfound', ['nahi mil raha', 'nahi mil rahi', 'naam nahi', 'record nahi', 'not found', 'name is not', 'نہیں مل رہا', 'نام نہیں', 'ریکارڈ نہیں']);
  add('spelling', ['spelling', 'ghalat naam', 'galat naam', 'naam ghalat', 'correction', 'theek karwana', 'durust', 'غلط نام', 'نام غلط', 'درست']);
  add('forgot', ['bhool gaya', 'bhool gayi', 'yaad nahi', 'forgot', 'lost my roll', 'بھول گیا', 'یاد نہیں']);
  add('fee', ['slip ki fee', 'slip fee',  'kitne paise', 'kitnay paisay', 'charges', 'سلپ کی فیس', 'فیس کتنی', 'کتنے پیسے']);
  add('mobile', ['mobile', 'موبائل']);
  add('blanket', ['kambal', 'chaddar', 'chadar', 'blanket', 'کمبل', 'چادر']);
  add('stay', ['qayaam', 'qayam', 'muft qayaam', 'rehaish', 'khana', 'taam', 'stay', 'accommodation', 'قیام', 'رہائش', 'کھانا', 'طعام']);
  add('examdate', ['imtihan kab', 'exam kab', 'papers kab', 'paper kab', '2 january', 'january se', 'امتحان کب', 'پیپر کب', '2 جنوری', 'جنوری سے']);
  add('board', ['board ka naam', 'board name', 'wafaq ka pura', 'poora naam', 'pura naam board', 'بورڈ کا نام', 'وفاق کا پورا', 'پورا نام']);
  add('counts', ['kitni slips', 'kitne slips', 'kitni ready', 'kitne ready', 'total slips', 'how many slips', 'کتنی سلپس', 'کتنی تیار', 'kitne students', 'kitne talba', 'total students', 'kul talba', 'class wise', 'class mein kitne', 'har class', 'how many students', 'کتنے طلبہ', 'کل طلبہ', 'کلاس میں کتنے', 'ہر کلاس']);
  add('without', ['slip ke baghair', 'baghair slip', 'without slip', 'slip na ho', 'سلپ کے بغیر', 'بغیر سلپ']);
  add('lost', ['slip gum', 'gum ho gayi', 'kho gayi', 'lost my slip', 'duplicate', 'گم ہو گئی', 'کھو گئی']);
  const year = slipYearOf(q);
  if (!topics.length) return null;
  const anySlip = wafaqGazette2027.some((c) => c.slipUrl);
  const L = (urdu: string, roman: string, english: string) =>
    lang === 'urdu' ? urdu : lang === 'english' ? english : roman;
  const out: string[] = [];
  for (const t of topics) {
    if (t === 'when') out.push(slipYearsText(year, lang) + '\n' + L('اپنا نام یا رول نمبر لکھیں تو ڈاؤن لوڈ لنک دے دوں گا۔ تمام طلبہ و طالبات کے رول نمبر ویب سائٹ پر موجود ہیں۔', 'Apna naam ya roll number likhein to download link de dunga. Tamam talba o talibaat ke roll number website par maujood hain.', 'Write your name or roll number and I will give the download link. Roll numbers of all students are shown on the website.'));
    if (t === 'where') out.push(L(
      `سلپ یہاں سے ملے گی: ${SLIPS_LINK} — پہلے سال${year ? ' ' + year : ''} منتخب کریں، پھر کلاس منتخب کریں، پھر طلبہ یا طالبات منتخب کریں، اس کے بعد نام منتخب کریں اور ڈاؤن لوڈ بٹن دبائیں۔`,
      `Slip yahan se milegi: ${SLIPS_LINK} — pehle saal${year ? ' ' + year : ''} select karein, phir class select karein, phir Tulba ya Talabat select karein, phir naam select karein aur download button dabayein.`,
      `Get your slip here: ${SLIPS_LINK} — first select year${year ? ' ' + year : ''}, then select your class, then select Tulba or Talabat, then select your name and press the download button.`) + '\n' + slipYearsText(year, lang));
    if (t === 'why') out.push(slipYearsText(year, lang) + '\n' + L('سلپ کے لیے پہلے سال منتخب کریں، پھر کلاس منتخب کریں، پھر طلبہ یا طالبات منتخب کریں، اس کے بعد نام منتخب کریں اور ڈاؤن لوڈ بٹن دبائیں: ' + SLIPS_LINK, 'Slip ke liye pehle saal select karein, phir class select karein, phir Tulba ya Talabat select karein, phir naam select karein aur download button dabayein: ' + SLIPS_LINK, 'To get a slip, first select your year, then select your class, then select Tulba or Talabat, then select your name and press the download button: ' + SLIPS_LINK));
    if (t === 'print') out.push(L(
      'سلپ ڈاؤن لوڈ کر کے پرنٹ نکال لیں اور امتحان کے دن ساتھ لے کر آئیں۔',
      'Slip download kar ke print nikal lein aur imtihan ke din saath le kar aayein.',
      'Download the slip, print it, and bring it on the examination day.'));
    if (t === 'bring') out.push(L(
      'جی ہاں، رول نمبر سلپ پرنٹ کر کے امتحان کے دن اپنے ساتھ لے کر آئیں۔',
      'Ji haan, roll number slip print kar ke imtihan ke din apne saath le kar aayein.',
      'Yes, print your roll number slip and bring it with you on the examination day.'));
    if (t === 'notfound') out.push(L(
      'اگر نام نہیں مل رہا تو نام اردو میں پورا لکھیں، والد کے نام کے ساتھ لکھیں، یا رول نمبر لکھ دیں۔ پھر بھی نہ ملے تو جامعہ سے رابطہ کریں، ہو سکتا ہے نام کی لکھائی مختلف ہو۔ ' + CONTACT_LINE,
      'Agar naam nahi mil raha to naam Urdu mein pura likhein, walid ke naam ke saath likhein, ya roll number likh dein. Phir bhi na mile to Jamia se rabta karein, ho sakta hai naam ki likhai mukhtalif ho. ' + CONTACT_LINE,
      'If your name is not found, write your full name in Urdu, add your father name, or write your roll number. If still not found, contact Jamia; the spelling may differ. ' + CONTACT_LINE));
    if (t === 'spelling') out.push(L(
      'نام کی غلطی یا لکھائی کی درستی کے لیے جامعہ شیرِ ربانی سے رابطہ کریں، میں ریکارڈ خود تبدیل نہیں کر سکتا۔ ' + CONTACT_LINE,
      'Naam ki ghalti ya spelling ki durusti ke liye Jamia Sher-e-Rabbani se rabta karein, main record khud tabdeel nahi kar sakta. ' + CONTACT_LINE,
      'For a name correction, please contact Jamia Sher-e-Rabbani; I cannot change the record myself. ' + CONTACT_LINE));
    if (t === 'forgot') out.push(L(
      'کوئی بات نہیں، اپنا پورا نام اردو میں لکھ دیں، والد کا نام بھی لکھ دیں تو میں آپ کا رول نمبر بتا دوں گا۔',
      'Koi baat nahi, apna pura naam Urdu mein likh dein, walid ka naam bhi likh dein to main aap ka roll number bata dunga.',
      'No problem, write your full name in Urdu with your father name and I will tell you your roll number.'));
    if (t === 'fee') out.push(L(
      'رول نمبر سلپ کی کوئی فیس نہیں ہے۔',
      'Roll number slip ki koi fee nahi hai.',
      'There is no fee for the roll number slip.'));
    if (t === 'mobile') out.push(L(
      'امتحانی مرکز میں موبائل کی اجازت بالکل بھی نہیں ہے، موبائل ساتھ نہ لائیں۔',
      'Imtihani markaz mein mobile ki ijazat bilkul bhi nahi hai, mobile saath na layein.',
      'Mobile phones are not allowed at all in the examination centre. Do not bring a mobile.'));
    if (t === 'blanket') out.push(L(
      'سردی زیادہ ہے، اس لیے تمام طلبہ اپنا کمبل اور چادر ساتھ لے کر آئیں۔',
      'Sardi zyada hai, is liye tamam talba apna kambal aur chaddar saath le kar aayein.',
      'It is very cold, so all students should bring their own blanket and chadar.'));
    if (t === 'stay') out.push(L(
      'امتحان کے لیے دور دراز علاقوں سے آنے والے طلبہ کا قیام جامعہ میں مکمل طور پر مفت ہے۔ طعام کے لیے واجبات ادا کرنے ہوں گے، ان کی رقم کے لیے جامعہ سے رابطہ کریں۔ ' + CONTACT_LINE,
      'Imtihan ke liye door daraz ilaqon se aane wale talba ka qayaam Jamia mein mukammal tor par muft hai. Taam ke liye wajibaat ada karne honge, un ki raqam ke liye Jamia se rabta karein. ' + CONTACT_LINE,
      'Stay at Jamia is completely free for students coming from far areas for the examination. Food dues have to be paid; contact Jamia for the amount. ' + CONTACT_LINE));
    if (t === 'examdate') out.push(L(
      'جامعہ شیرِ ربانی، مانانوالہ میں 2 جنوری سے امتحانات شروع ہو رہے ہیں۔',
      'Jamia Sher-e-Rabbani, Mananwala mein 2 January se imtihanat shuru ho rahe hain.',
      'Examinations at Jamia Sher-e-Rabbani, Mananwala start from 2 January.'));
    if (t === 'board') out.push(L(
      `بورڈ کا پورا نام ${BOARD_FULL_URDU} ہے۔`,
      `Board ka poora naam ${BOARD_FULL} hai.`,
      `The board full name is ${BOARD_FULL}.`));
    if (t === 'counts') {
      const byClass = new Map<string, number>();
      for (const c of wafaqGazette2027) byClass.set(c.program, (byClass.get(c.program) || 0) + 1);
      const lines = [...byClass.entries()].map(([k, v]) => `• ${k}: ${v}`);
      out.push(L(
        `2027 میں کل ${wafaqGazette2027.length} طلبہ ہیں، ${byClass.size} کلاسوں میں، ${ready2027} سلپس تیار اور ${withheld2027} روکی ہوئی ہیں۔ 2026 میں کل ${wafaqGazette2026.length} طلبہ و طالبات ہیں، ${ready2026} سلپس تیار اور ${withheld2026} ابھی جاری نہیں ہوئیں۔\n` + lines.join('\n'),
        `2027 mein kul ${wafaqGazette2027.length} talba hain, ${byClass.size} classes mein, ${ready2027} slips ready aur ${withheld2027} withheld hain. 2026 mein kul ${wafaqGazette2026.length} talba o talibaat hain, ${ready2026} slips ready aur ${withheld2026} abhi jaari nahi hui.\n` + lines.join('\n'),
        `In 2027 there are ${wafaqGazette2027.length} students in ${byClass.size} classes, ${ready2027} slips ready and ${withheld2027} withheld. In 2026 there are ${wafaqGazette2026.length} students, ${ready2026} slips ready and ${withheld2026} not issued yet.\n` + lines.join('\n')));
    }
    if (t === 'without') out.push(L(
      'سلپ کے بغیر امتحان کے بارے میں میں اندازہ نہیں لگا سکتا، جامعہ سے رابطہ کر کے تصدیق کر لیں۔ ' + CONTACT_LINE,
      'Slip ke baghair imtihan ke baray mein main andaza nahi laga sakta, Jamia se rabta kar ke tasdeeq kar lein. ' + CONTACT_LINE,
      'I cannot guess about sitting the exam without a slip; please confirm with Jamia. ' + CONTACT_LINE));
    if (t === 'lost') out.push(L(
      'سلپ گم ہو جائے تو اسی ویب سائٹ سے دوبارہ ڈاؤن لوڈ کر کے پرنٹ نکال سکتے ہیں: ' + SLIPS_LINK,
      'Slip gum ho jaye to isi website se dobara download kar ke print nikal sakte hain: ' + SLIPS_LINK,
      'If you lose your slip, you can download and print it again from this website: ' + SLIPS_LINK));
  }
  const head = L('**جامعہ شیرِ ربانی، مانانوالہ — رول نمبر سلپس**',
    '**جامعہ شیرِ ربانی، مانانوالہ — Roll Number Slips**',
    '**Jamia Sher-e-Rabbani, Mananwala — Roll Number Slips**');
  return head + '\n' + out.join('\n');
}

// Naam ke tokens: Urdu seedha, Roman mapping se. Jo token pehchana na jaye
// wo chor diya jata hai, lekin kam az kam ek pehchana token lazmi hai.
function slipNameTokens(q: string): { urdu: string[]; known: boolean; unknown: boolean } {
  const rawTokens = q.split(' ').filter((t) => t && !SLIP_STOPWORDS.has(t) && !/^\d+$/.test(t));
  const urdu: string[] = [];
  let unknown = false;
  for (const t of rawTokens) {
    if (/[؀-ۿ]/.test(t)) urdu.push(normUrdu(t));
    else if (ROMAN_NAME_TOKENS[t]) urdu.push(...ROMAN_NAME_TOKENS[t].map(normUrdu));
    // Na-pehchana Roman lafz naam ka hissa ho sakta hai. Usay chor kar
    // aadhe naam par record dena ghalat record de sakta hai, is liye
    // aisi surat mein record nahi diya jata, spelling check karne ko kaha jata hai.
    else unknown = true;
  }
  return { urdu, known: urdu.length > 0, unknown };
}

function findSlipCandidates(q: string): WafaqCandidate[] {
  // Pehle roll number: "1-8010237", "8010237" ya Urdu hindson mein.
  const digitsOnly = q.replace(/[^0-9]/g, '');
  const rollLike = q.match(/\d[\d\s-]{5,}\d/);
  if (rollLike && digitsOnly.length >= 7) {
    const byRoll = wafaqGazetteAllYears.filter((c) => {
      const cd = c.rollNumber.replace(/[^0-9]/g, '');
      return cd === digitsOnly || cd.endsWith(digitsOnly) || digitsOnly.endsWith(cd);
    });
    if (byRoll.length) return byRoll;
  }
  const { urdu, known, unknown } = slipNameTokens(q);
  if (!known || unknown) return [];
  // Pura naam exact mil jaye to sirf wohi record, milta julta doosra nahi.
  const exact = wafaqGazetteAllYears.filter(
    (c) => normUrdu(c.candidateName).replace(/ /g, '') === urdu.join(''));
  if (exact.length) return exact;
  // Har pehchana token naam, walid ke naam ya class mein hona chahiye,
  // tabhi record milega. Is se ghalat record kabhi nahi aata.
  return wafaqGazetteAllYears.filter((c) => {
    const hay = normUrdu(`${c.candidateName} ${c.fatherName} ${c.program}`);
    const hayTokens = hay.split(' ');
    return urdu.every((t) => hayTokens.includes(t) || hay.includes(t));
  });
}

function slipAnswer(raw: string, q: string, ctx: Ctx): { text: string; chips: string[] } | null {
  const lang = slipLangOf(raw, q);
  const slipWords = ['roll number slip', 'roll slip', 'roll number', 'roll no', 'slip', 'slips',
    'gazette', 'mera record', 'apna record', 'my record', 'رول نمبر', 'سلپ', 'گیزٹ', 'میرا ریکارڈ',
    'rol number', 'roll nmbr', 'rol nmbr', 'sleap', 'slipps', 'gazat', 'gazzette', 'رول سلپ'];
  const examWords = ['imtihan', 'exam', 'papers', 'kambal', 'chaddar', 'qayaam', 'mobile', 'امتحان', 'کمبل', 'چادر', 'قیام', 'موبائل'];
  const faq = slipFaqText(q, lang);
  const inSlipTopic = ctx.topic === 'roll-number-slip';
  const fatherSearch = has(q, ['walid', 'father', 'والد']) && slipNameTokens(q).known;
  const wantsSlip = has(q, slipWords) || fatherSearch || (faq !== null && (has(q, examWords) || inSlipTopic));
  const rollLike = /\d[\d\s-]{5,}\d/.test(q) && q.replace(/[^0-9]/g, '').length >= 7;

  // Pichli list se intikhab: user ne number, walid ka naam ya class bata di.
  if (ctx.slipChoices && ctx.slipChoices.length && !wantsSlip && !rollLike) {
    const choices = ctx.slipChoices
      .map((r) => wafaqGazetteAllYears.find((c) => c.rollNumber === r))
      .filter((c): c is WafaqCandidate => !!c);
    const numMatch = q.match(/^\s*(\d{1,2})\s*$/);
    if (numMatch) {
      const pick = choices[parseInt(numMatch[1], 10) - 1];
      if (pick) { ctx.slipChoices = undefined; return { text: slipRecordText(pick, lang), chips: SLIP_CHIPS }; }
    }
    const { urdu, known } = slipNameTokens(q);
    if (known) {
      const narrowed = choices.filter((c) => {
        const father = normUrdu(c.fatherName);
        const prog = normUrdu(c.program);
        return urdu.every((t) => father.includes(t) || prog.includes(t) || normUrdu(c.candidateName).includes(t));
      });
      if (narrowed.length === 1) {
        ctx.slipChoices = undefined;
        return { text: slipRecordText(narrowed[0], lang), chips: SLIP_CHIPS };
      }
    }
    // Intikhab samajh na aaye to purani list bhool kar aam jawab par jao.
    if (!/^\s*\d{1,2}\s*$/.test(q)) ctx.slipChoices = undefined;
  }

  if (!wantsSlip && !rollLike) {
    // Bina slip kahe sirf pura naam likha ho aur wo gazette mein exact
    // mil jaye to wohi record de do. Aadha naam ya aam sawal yahan nahi aata.
    const { urdu, known } = slipNameTokens(q);
    if (known && urdu.length >= 2) {
      const exact = wafaqGazetteAllYears.filter(
        (c) => normUrdu(c.candidateName) === urdu.join(' '));
      if (exact.length === 1) return { text: slipRecordText(exact[0], lang), chips: SLIP_CHIPS };
    }
    return null;
  }

  let found = findSlipCandidates(q);
  if (fatherSearch) {
    const { urdu } = slipNameTokens(q);
    const byFather = wafaqGazetteAllYears.filter((c) => urdu.every((t) => normUrdu(c.fatherName).includes(t)));
    if (byFather.length) found = byFather;
  }
  if (found.length === 1) {
    ctx.slipChoices = undefined;
    return { text: slipRecordText(found[0], lang) + (faq ? '\n\n' + faq : ''), chips: SLIP_CHIPS };
  }
  if (found.length > 1) {
    const shown = found.slice(0, 10);
    ctx.slipChoices = shown.map((c) => c.rollNumber);
    const lines = shown.map((c, i) =>
      `${i + 1}. **${c.candidateName}** — walid: ${c.fatherName}, class: ${c.program}, roll number: ${c.rollNumber}, session: ${c.academicSession}`);
    return {
      text:
        '**جامعہ شیرِ ربانی، مانانوالہ — Roll Number Slip Record**\n' +
        `Is naam se ${found.length} records mile hain. Apna wala konsa hai? ` +
        'Number likh dein, ya walid ka naam bata dein:\n' +
        lines.join('\n') +
        (found.length > shown.length
          ? `\nMazeed ${found.length - shown.length} records bhi hain, pura naam ya roll number likhne se exact record mil jayega.`
          : '') +
        `\n2027 mein 189 slips ready hain (109 talba, 80 talibaat), baqi 32 slips withheld hain kyun ke un ki tasveer Wafaq ul Madaris Al Islamiya Al Rizviya ke record mein maujood nahi hai, tamam 221 ke roll number website par maujood hain. 2026 mein ${ready2026} slips ready hain aur ${withheld2026} slips portal se abhi jaari nahi hui.\n` +
        `Website par saal, class, Tulba/Talabat aur naam select kar ke slip download karein: ${SLIPS_LINK}` + (faq ? '\n\n' + faq : ''),
      chips: SLIP_CHIPS,
    };
  }

  // Naam ya roll number diya tha lekin record nahi mila: saaf kaho.
  // Lekin aam slips sawal (kab, kahan se download, mobile) pehle hai:
  // agar sawal ke lafz kisi record ke naam mein hain hi nahi to ye naam
  // search nahi hai, sirf FAQ jawab do, no-record wala jawab nahi.
  const { urdu: nameUrdu, known, unknown } = slipNameTokens(q);
  const nameInRecords = nameUrdu.some((t) =>
    wafaqGazetteAllYears.some((c) =>
      normUrdu(`${c.candidateName} ${c.fatherName}`).split(' ').includes(t)));
  const explicitName = has(q, ['mera naam', 'my name', 'میرا نام']);
  if (faq && !rollLike && !fatherSearch && !explicitName && !nameInRecords) {
    return { text: faq, chips: SLIP_CHIPS };
  }
  if (known || unknown || rollLike) {
    const nf = lang === 'urdu'
      ? '**جامعہ شیرِ ربانی، مانانوالہ — رول نمبر سلپ**\nمعذرت، اس نام یا رول نمبر سے جامعہ شیرِ ربانی کے ریکارڈ میں کوئی ریکارڈ نہیں ملا۔ نام اردو میں پورا لکھیں، والد کے نام کے ساتھ لکھیں، یا رول نمبر لکھ دیں، مثلاً "1-6010183"۔\n' +
        `ویب سائٹ پر کلاس، طلبہ یا طالبات اور نام منتخب کر کے بھی سلپ ڈاؤن لوڈ کر سکتے ہیں: ${SLIPS_LINK}\n` + CONTACT_LINE
      : lang === 'english'
      ? '**Jamia Sher-e-Rabbani, Mananwala — Roll Number Slip**\nSorry, no record was found with this name or roll number. Write your full name in Urdu, add your father name, or write your roll number, for example "1-6010183".\n' +
        `Download your slip on the website here: ${SLIPS_LINK}\n` + CONTACT_LINE
      : '**جامعہ شیرِ ربانی، مانانوالہ — Roll Number Slip**\n' +
        'Maazrat, is naam ya roll number se Jamia Sher-e-Rabbani ke record mein koi record nahi mila. ' +
        'Naam Urdu mein pura likhein, walid ke naam ke saath likhein, ya roll number likh dein, maslan "1-6010183".\n' +
        `Website par class, Tulba/Talabat aur naam select kar ke bhi slip download kar sakte hain: ${SLIPS_LINK}\n` + CONTACT_LINE;
    return { text: nf + (faq ? '\n\n' + faq : ''), chips: SLIP_CHIPS };
  }

  // Sirf slip ki maloomat poochi, naam nahi diya.
  return { text: faq || slipInfoText(lang, slipYearOf(q)), chips: SLIP_CHIPS };
}

function answerInner(raw: string, data: BotData, ctx: Ctx): { text: string; chips: string[]; needsAi?: boolean } {
  const q = norm(raw);
  // Roll number slip / apna record: jawab hamesha gazette data se, AI ko nahi.
  const slip = slipAnswer(raw, q, ctx);
  if (slip) {
    ctx.topic = 'roll-number-slip';
    return { text: slip.text, chips: slip.chips, needsAi: false };
  }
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

  const feeWords = ['fee', 'fees', 'fess', 'feez', 'charges', 'charge', 'kharcha', 'kharch', 'cost', 'price', 'qeemat', 'paisay', 'paise', 'paisa', 'rakam', 'kitni lagat', 'lagat kitni', 'kul lagat', 'kitne paisay', 'فیس', 'پیسے', 'رقم', 'اخراجات', 'لاگت', 'داخلہ فیس', 'ماہانہ فیس', 'رجسٹریشن فیس', 'फीस', 'शुल्क', 'पैसे'];
  const admissionWords = ['admission', 'admisson', 'admision', 'dakhla', 'dakhila', 'dakhlay', 'bharti', 'bhartee', 'apply', 'enroll', 'داخلہ', 'بھرتی', 'दाखिला', 'प्रवेश', 'एडमिशन'];
  const docsWords = ['document', 'documents', 'kagaz', 'kaghaz', 'kagazat', 'requirements', 'requirement', 'kya chahiye', 'kya kya chahiye', 'darkaar', 'دستاویز', 'کاغذات', 'दस्तावेज़', 'कागजात'];
  const teacherWords = ['teacher', 'teachers', 'teachr', 'ustad', 'ustaad', 'ustaz', 'faculty', 'professor', 'asatiza', 'asataza', 'shikshak', 'adhyapak', 'parhane wale', 'parhanay walay', 'استاد', 'اساتذہ', 'ٹیچر', 'शिक्षक', 'अध्यापक'];
  const femaleWords = ['female', 'talibat', 'banat', 'ladies', 'ustani', 'muallima', 'khawateen', 'mahila', 'بنات', 'طالبات', 'معلمہ', 'महिला'];
  const hostelWords = ['hostel', 'hostle', 'rehaish', 'rehais', 'rehne', 'rehna', 'qayaam', 'thaharna', 'chhatravas', 'ہاسٹل', 'رہائش', 'رہنے', 'छात्रावास', 'हॉस्टल'];
  const courseWords = ['course', 'courses', 'shoba', 'shobay', 'program', 'programs', 'کورس', 'شعبہ', 'पाठ्यक्रम'];
  const contentWords = ['parhaya', 'padhaya', 'subject', 'subjects', 'mazameen', 'syllabus', 'nisaab', 'مضامین', 'نصاب', 'विषय', 'पढ़ाया'];
  const locationWords = ['location', 'locaton', 'address', 'pata', 'map', 'maps', 'rasta batao', 'rasta dikhao',
    'kis jaga', 'kis jagah', 'jaga par', 'jagah par', 'jaga hai', 'jagah hai', 'kidhar', 'kahan par', 'kahan hai',
    'jamia kahan', 'madrasa kahan', 'where is', 'place', 'muqam', 'ilaqa', 'sheher', 'city',
    'پتہ', 'جگہ', 'کہاں', 'کدھر', 'مقام', 'شہر', 'علاقہ', 'पता', 'जगह', 'कहाँ', 'किधर', 'स्थान', 'शहर'];
  const contactWords = ['contact', 'rabta', 'rabte', 'phone', 'number', 'mobile', 'cell', 'whatsapp', 'email', 'call', 'رابطہ', 'نمبر', 'موبائل', 'संपर्क', 'नंबर'];
  const timingWords = ['timing', 'timings', 'timming', 'auqat', 'auqaat', 'waqt', 'khulta', 'band hota', 'class kab', 'classes kab', 'اوقات', 'وقت', 'समय'];
  const countWords = ['kitni', 'kitna', 'kitne', 'kitnay', 'tadaad', 'how many', 'کتنی', 'کتنا', 'کتنے', 'कितनी', 'कितने', 'संख्या'];
  const listWords = ['list', 'kon kon', 'kaun kaun', 'tamam', 'sab ki', 'sab ke', 'all', 'کون کون', 'تمام', 'سب کی', 'ہر کلاس', 'सभी क्लास', 'कौन कौन', 'सभी'];

  const wantsHostel = has(q, hostelWords);
  const wantsFood = has(q, ['khana', 'taam', 'mess', 'کھانا', 'खाना']);
  const wantsAdmission = has(q, admissionWords);
  const wantsDocs = has(q, docsWords);
  const wantsFemale = has(q, femaleWords);
  const wantsTeacher = has(q, teacherWords) || !!namedTeacher || has(q, ['principal', 'prinsapal', 'پرنسپل', 'प्रधानाचार्य']);
  const wantsCourseList = has(q, courseWords) && !courseId;
  const wantsContent = has(q, contentWords);
  let wantsLocation = has(q, locationWords) ||
    (has(q, ['kahan', 'کہاں', 'कहाँ']) && has(q, ['jamia', 'جامعہ', 'waqay', 'located', 'situated', 'madrasa']));
  const wantsContact = has(q, contactWords);
  const wantsTiming = has(q, timingWords);
  const wantsCount = has(q, countWords);
  const wantsList = has(q, listWords);
  const wantsWhen = has(q, ['kab', 'when', 'date', 'tareekh', 'last date', 'کب', 'तारीख', 'कब']);
  const wantsHow = has(q, ['kaise', 'kese', 'tareeqa', 'process', 'procedure', 'steps', 'کیسے', 'طریقہ', 'कैसे', 'तरीका']);
  const wantsAbout = has(q, ['about', 'taaruf', 'history', 'tareekh e jamia', 'founder', 'bani', 'kab bana', 'affiliation', 'ilhaaq', 'hec', 'wafaq', 'تعارف', 'تاریخ', 'بانی', 'इतिहास']) &&
    !has(q, ['pakistan', 'duniya', 'world', 'india', 'bharat']);
  const wantsDonation = has(q, ['donation', 'donate', 'zakat', 'sadqa', 'sadaqah', 'atiya', 'atiyaat', 'عطیہ', 'زکوٰۃ', 'صدقہ', 'दान', 'ज़कात']);
  const wantsResult = has(q, ['result', 'roll number', 'roll slip', 'marks', 'نتیجہ', 'رزلٹ', 'परिणाम']);
  const wantsNews = has(q, ['news', 'event', 'events', 'khabar', 'khabrain', 'announcement', 'خبر', 'تقریب', 'समाचार']);
  // "mufti" ko "muft" nahi samajhna, is liye muft sirf jumlay ke saath.
  const wantsFree = has(q, ['muft hai', 'muft taleem', 'muft mein', 'bilkul muft', 'free', 'wazifa', 'scholarship', 'mustahiq', 'discount', 'riayat', 'مفت', 'وظیفہ', 'मुफ्त', 'छात्रवृत्ति']);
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
  // "Total kitni bane gi?" pichli class ki kul fees hai, naya sawal nahi.
  if (!wantsFee && has(q, ['total', 'kul fees', 'sab mila kar', 'sab mila ke']) && (cls || ctx.cls)) wantsFee = true;

  // Tamam classes ki fees: ye naya sawal hai, pichli class par atka nahi
  // rehna. "Tamam/saari/sab/all classes" wazeh ho to poori list aayegi.
  // "Sab ki fees" jaisi aam baat tab tamam classes hai jab is sawal mein
  // kisi ek class ka naam na ho; naam ho to sirf usi class ki fees.
  // Pehchan alfaaz ki tarteeb par nahi rakhi: "tamam classes ki fees",
  // "classes ki tamam fees", "tamam classon ki fees", "fees tamam classes
  // ki" sab ek hi sawal hai. Sirf jumla-ba-jumla list par bharosa karne se
  // koi nayi tarteeb ya spelling reh jati thi aur bot pichli class ki fees
  // dohra deta tha, is liye ab all-word aur class-word alag alag dekhe
  // jate hain, chahe darmiyan mein kitne hi alfaaz hon.
  const allWords = ['tamam', 'tamaam', 'saari', 'sari', 'sab', 'all', 'every', 'each',
    'har', 'kul', 'poori', 'puri', 'mukammal', 'complete',
    'تمام', 'ساری', 'سب', 'ہر', 'کل', 'پوری', 'مکمل'];
  const classWords = ['classes', 'class', 'classon', 'classoun', 'clases', 'classess',
    'klaas', 'classain', 'کلاسز', 'کلاسوں', 'کلاس', 'جماعتوں', 'جماعتیں'];
  const hasAllWord = words.some((w) => allWords.includes(w));
  const hasClassWord = words.some((w) => classWords.includes(w));
  const wantsAllClassesStrong = (hasAllWord && hasClassWord) || has(q, [
    'fees of all', 'fee of all', 'poori list', 'puri list', 'mukammal list',
    'complete list', 'fees ki list', 'fee list', 'fees list',
    'پوری لسٹ', 'مکمل لسٹ', 'فیس کی لسٹ',
  ]);
  // "Sab ki fees" jaisi baat baghair class lafz ke bhi tamam classes hai,
  // lekin is sawal mein ek class ka naam ho to sirf usi ki fees aayegi.
  // "Sab mila kar / total" pichli class ki kul fees hai, tamam list nahi.
  const weakAllWords = ['tamam', 'tamaam', 'saari', 'sari', 'sab', 'all',
    'تمام', 'ساری', 'سب'];
  const wantsAllClassesWeak = words.some((w) => weakAllWords.includes(w)) &&
    has(q, feeWords) &&
    !has(q, ['sab mila', 'total', 'kul fees', 'سب ملا', 'کل فیس']);
  const wantsAllFees = wantsAllClassesStrong || (wantsAllClassesWeak && !cls);
  if (wantsAllFees && (wantsFee || ctx.topic === 'fees' || ctx.topic === 'fees-total')) wantsFee = true;

  const effCls = wantsAllFees ? undefined
    : cls || ((followUp || wantsFee) && (wantsFee || wantsAdmission) && !courseId ? ctx.cls : undefined);
  const effCourse = wantsAllFees ? undefined
    : courseId || (followUp && (wantsContent || wantsTiming || wantsFee) ? ctx.courseId : undefined);
  const effSection = section || (followUp ? ctx.section : undefined);

  let anyIntent = wantsFee || wantsAdmission || wantsDocs || wantsTeacher || wantsHostel || wantsFood ||
    wantsCourseList || !!courseId || wantsContent || wantsLocation || wantsContact || wantsTiming ||
    wantsAbout || wantsDonation || wantsResult || wantsNews || wantsFree || wantsLibrary || wantsDegree;
  // Aam andaaz ka location sawal: "kahan hai?", "ye kidhar hai", "jaga batao".
  // Koi aur irada na ho to ye Jamia ki location hi hai, sorry nahi aana chahiye.
  if (!wantsLocation && !anyIntent &&
      has(q, ['kahan', 'kidhar', 'jaga', 'jagah', 'کہاں', 'کدھر', 'جگہ', 'कहाँ', 'किधर', 'जगह'])) {
    wantsLocation = true;
    anyIntent = true;
  }

  // Normal guftagu pehle pehchano. Jamia ka sawal saath ho to data wala
  // jawab chalega, sirf salaam/shukriya ka chhota sa jawab aage jud jayega.
  const convo = conversationAnswer(raw, q, ctx);
  if (convo && (convo.strong || !anyIntent)) {
    return { text: convo.text, chips: convo.chips, needsAi: convo.needsAi };
  }
  const friendlyPrefix = greeting
    ? 'Wa Alaikum Assalam! '
    : thanks
      ? 'Wa iyyakum! '
      : '';

  // Wo cheezein jo website par darj hi nahi: saaf sorry, ghalat jawab nahi,
  // aur saath rabta number taake user asal maloomat le sakay.
  const unknownTopics: [string[], string][] = [
    [['transport', 'bus', 'van', 'pick and drop', 'ٹرانسپورٹ', 'ट्रांसपोर्ट'], 'Transport ki sahoolat aur us ki fees'],
    [['uniform', 'dress code', 'یونیفارم', 'यूनिफॉर्म'], 'Uniform'],
    [['chutti', 'chuttiyan', 'holiday', 'holidays', 'چھٹی', 'छुट्टी'], 'Chuttiyon ki tareekhein'],
    [['exam kab', 'imtihan kab', 'paper kab', 'امتحان کب', 'परीक्षा कब'], 'Imtihan ki tareekhein'],
    [['canteen', 'parking', 'wifi', 'wi fi', 'playground', 'sports', 'کینٹین', 'कैंटीन'], 'Ye sahoolat'],
  ];
  let unknownHit: string | null = null;
  for (const [wordsList, label] of unknownTopics) {
    if (has(q, wordsList)) { unknownHit = label; break; }
  }
  if (unknownHit) {
    push('unknown-topic', 0,
      `**Maazrat**\nSorry, ${unknownHit} ki maloomat website par darj nahi hai, is liye main andaza laga kar ghalat baat nahi keh sakta.\n` +
      CONTACT_LINE + '\nIs number par rabta kar ke asal maloomat le lein.');
    nextChips = ['Fees', 'Admission', 'Courses', 'Contact'];
  }

  // Mashwara / course ka intikhab: fees ya tareekh wala sawal ho to wo pehle.
  const guidance = !wantsFee && !wantsDocs ? guidanceAnswer(q) : null;
  if (guidance) {
    push('guidance', posOf(q, ['konsa', 'mere liye', 'mashwara', 'behtar', 'ba pass', 'college', 'beta', 'beti']),
      guidance);
    nextChips = ['Admission', 'Fees', 'Courses', 'Contact'];
  }

  // Do courses ka farq poocha jaye to dono ka jawab, ek ka nahi.
  const allCourseIds = findAllCourses(q);
  const wantsCompare = allCourseIds.length >= 2 &&
    has(q, ['farq', 'difference', 'compare', 'behtar konsa', 'فرق', 'फर्क', 'अंतर']);
  if (wantsCompare && !wantsFee) {
    push('compare', 0, compareAnswer(allCourseIds));
    nextChips = ['Fees', 'Admission', 'Courses'];
  }

  // Muddat ka follow-up: "uski muddat kitni hai?" par fees nahi, muddat.
  if (wantsDurationQ && !wantsFee) {
    if (effCourse) {
      push('duration', posOf(q, ['muddat', 'duration']), courseAnswer(effCourse, q));
    } else if (ctx.cls) {
      const dn = ALL_COURSES.find((x) => x.id === 2);
      push('duration', posOf(q, ['muddat', 'duration']),
        `**${ctx.cls} ki muddat**\nYe Dars-e-Nizami ka ek marhala hai. Poora Dars-e-Nizami course ${dn ? dn.duration : ''} ka hai, ` +
        'har marhala aam taur par 2 saal ka hota hai.');
    }
  }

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
  const wantsTotal = has(q, ['total', 'kul fees', 'sab mila kar', 'sab mila ke', 'mukammal kharcha', 'کل فیس', 'سب ملا کر', 'कुल फीस']);
    const feeLang = feeLangOf(raw);
  if (wantsFee && !(unknownHit && !effCls && !effCourse)) {
    const mode: FeeMode = has(q, ['monthly', 'mahana', 'mahina', 'ماہانہ', 'मासिक']) ? 'monthly'
      : has(q, ['phase', 'qist', 'aqsaat', 'installment', 'قسط', 'اقساط', 'किस्त']) ? 'phase'
      : has(q, ['admission fee', 'dakhla fee', 'داخلہ فیس']) ? 'admission' : 'all';
    if (wantsAllFees) {
      // Tamam classes: poori list, pichli class ki fees nahi dohrayegi.
      push('fees', posOf(q, feeWords), generalFees(data, true, feeLang));
    } else if (wantsTotal && effCls) {
      push('fees-total', posOf(q, feeWords), totalFees(data, effCls, effSection, feeLang));
    } else if (wantsHostel && !cls && !courseId) {
      push('hostel-fee', posOf(q, hostelWords), feeLang === 'urdu'
        ? '**جامعہ شیرِ ربانی، مانانوالہ — ہاسٹل کی فیس**\nہاسٹل کی الگ فیس ویب سائٹ یا ایڈمن ڈیش بورڈ میں درج نہیں ہے، اس لیے میں اندازہ نہیں لگا سکتا۔ کلاس کی فیس الگ ہے، کلاس کا نام بتا دیں تو وہ بتا دیتا ہوں۔\n' + CONTACT_LINE
        : '**Jamia Sher-e-Rabbani, Mananwala — Hostel ki fees**\nHostel ki alag fees website ya admin dashboard mein darj nahi hai, is liye main andaza nahi laga sakta. ' +
          'Class ki fees alag hai, class ka naam bata dein to wo bata deta hoon.\n' + CONTACT_LINE);
    } else if (effCls) {
      push('fees', posOf(q, feeWords), classFees(data, effCls, effSection, mode, feeLang));
    } else if (effCourse === 1) {
      push('fees', posOf(q, feeWords), classFees(data, 'Hifz-ul-Quran', effSection, mode, feeLang));
    } else if (effCourse === 3) {
      push('fees', posOf(q, feeWords), classFees(data, "Tajweed-o-Qira'at", effSection, mode, feeLang));
    } else if (effCourse === 5) {
      push('fees', posOf(q, feeWords),
        classFees(data, 'Takhassus Awal', effSection, mode, feeLang) + '\n\n' + classFees(data, 'Takhassus Dom', effSection, mode, feeLang));
    } else if (effCourse === 7) {
      push('fees', posOf(q, feeWords),
        classFees(data, 'Almiya Khasusi Part One', effSection, mode, feeLang) + '\n\n' + classFees(data, 'Almiya Khasusi Part Two', effSection, mode, feeLang));
    } else if (effCourse) {
      push('fees', posOf(q, feeWords), feeLang === 'urdu'
        ? 'جامعہ شیرِ ربانی میں اس کورس کی فیس کلاس کے حساب سے ہے۔ اپنی کلاس کا نام بتا دیں، مثلاً ”عالمیہ اول“ یا ”ثانویہ خاصہ دوم“، تو درست فیس بتا دیتا ہوں۔'
        : 'Jamia Sher-e-Rabbani mein is course ki fees class ke hisaab se hai. Apni class ka naam bata dein, maslan "Alamiya Awal" ya "Sanawiya Khasa Dom", to exact fees bata deta hoon.');
    } else {
      push('fees', posOf(q, feeWords), generalFees(data, wantsList || has(q, ['tamam classes', 'sab classes', 'har class', 'تمام کلاسز', 'سب کلاسز']), feeLang));
    }
    nextChips = ['Admission', 'Hostel', 'Courses', 'Contact'];
  }

  // Admission: kab poocha to tareekhein, tareeqa poocha to marhalay, aam sawal par mukhtasar.
  if (wantsAdmission) {
    if (has(q, ['lena hai', 'karwana hai', 'karna hai', 'apply karna', 'dakhla chahiye', 'admission chahiye', 'داخلہ لینا', 'दाखिला लेना'])) {
      push('admission-take', posOf(q, admissionWords), admissionWhen(data) + '\n\n' + ADMISSION_STEPS);
    } else if (wantsHow && !wantsWhen) {
      push('admission-how', posOf(q, admissionWords), ADMISSION_STEPS);
    } else if (wantsWhen || wantsDocs || wantsFee || parts.length) {
      push('admission-when', posOf(q, admissionWords), admissionWhen(data));
    } else {
      push('admission', posOf(q, admissionWords),
        admissionWhen(data) + '\n\nDocuments ya admission ke tareeqay ke baare mein poochna ho to bata dein.');
    }
    nextChips = ['Fees', 'Documents', 'Courses', 'Location'];
  }
  // Umar bata kar admission poocha jaye to umar ki shart saaf batao.
  const ageAsk = q.match(/umar\s*(\d{1,2})|(\d{1,2})\s*saal/);
  if (ageAsk && wantsAdmission) {
    const age = parseInt(ageAsk[1] || ageAsk[2], 10);
    push('age', posOf(q, ['umar']),
      `**Umar ki shart**\nAdmission ki umar mukhtalif shobon aur darjon ke liye 5 se 80 saal darj hai. ` +
      (age >= 5 && age <= 80
        ? `Aap ki umar ${age} saal is hadd ke andar hai, admission ke liye darkhwast de sakte hain.`
        : `Aap ki umar ${age} saal is hadd se bahar hai, tasdeeq ke liye rabta karein. ${CONTACT_LINE}`));
  }
  if (wantsDocs) {
    push('docs', posOf(q, docsWords), docsAnswer(data));
    nextChips = ['Admission', 'Fees', 'Contact'];
  }

  // Courses: content poocha to sirf mazameen, fees/admission ke saath course detail nahi thoonsna.
  if (!wantsFee && !wantsTeacher && !wantsCompare && !guidance && !wantsDurationQ) {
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
  if (wantsTiming && !wantsAdmission && !unknownHit) {
    push('timing', posOf(q, timingWords),
      '**Auqat**\nKhasoosi Dars-e-Nizami (college o university talba aur mulazmeen ke liye) ki classes shaam ke auqat aur weekend par hoti hain. ' +
      'Baqi classes aur daftar ke exact auqat website par darj nahi hain.\n' + CONTACT_LINE);
  }
  if (wantsAbout) { push('about', posOf(q, ['about', 'taaruf', 'history', 'founder', 'bani']), ABOUT); nextChips = ['Courses', 'Teachers', 'Admission', 'Location']; }
  if (wantsDonation) { push('donation', posOf(q, ['donation', 'zakat', 'sadqa', 'atiya']), DONATIONS); }
  if (wantsResult) {
    push('result', posOf(q, ['result', 'roll']),
      '**Result aur roll number slip**\nResult website ke Records aur Wafaq Results page par dekha ja sakta hai. ' +
      'Jamia Sher-e-Rabbani ke Wafaq ul Madaris Al Islamiya Al Rizviya Gazette 2026 aur 2027 ki slip download karne ke liye pehle saal select karein, phir class select karein, phir Tulba ya Talabat select karein, phir naam select karein aur slip download karein: ' + SLIPS_LINK + ' ' +
      `2027 mein 189 slips ready hain (109 talba, 80 talibaat) aur download ho sakti hain, baqi 32 slips withheld (roki hui) hain kyun ke un ki tasveer Wafaq ul Madaris Al Islamiya Al Rizviya ke record mein maujood nahi hai, tamam 221 ke roll number website par maujood hain. 2026 mein ${ready2026} slips ready hain aur ${withheld2026} slips portal se abhi jaari nahi hui. Mujhe apna naam ya roll number likh dein to main yahin record aur download link bata deta hoon.`);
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
  }
  if (wantsContact) {
    push('contact', posOf(q, contactWords), CONTACT);
  }

  // Context yaad rakho taake agla follow-up sawal samajh aaye.
  // Tamam classes ki list ke baad koi ek class context mein nahi rehti.
  if (wantsAllFees) { ctx.cls = undefined; ctx.courseId = undefined; }
  else {
    if (cls) ctx.cls = cls;
    if (courseId) ctx.courseId = courseId;
  }
  if (section) ctx.section = section;
  if (parts.length) ctx.topic = parts[parts.length - 1].key;

  if (!parts.length) {
    if (cls) {
      return {
        text: `**${cls}** ke baare mein kya janna chahte hain, fees, admission ya course ki tafseel?`,
        chips: [`${cls} ki fees`, 'Admission', 'Courses'],
      };
    }
    if (followUp && ctx.cls && wantsCount && !wantsDurationQ) {
      return { text: classFees(data, ctx.cls, ctx.section, 'all', feeLangOf(raw)), chips: ['Admission', 'Hostel', 'Contact'] };
    }
    // Jamia se bahar ka aam sawal: general knowledge se jawab do.
    // Sirf wo lafz jiska matlab/tarjuma tayar list mein nahi, wo AI ko
    // jata hai; baqi pakke jawab local hi rehte hain, quota bhi bachta hai.
    const general = generalAnswer(raw, q);
    if (general) {
      return {
        text: friendlyPrefix + general,
        chips: QUICK,
        needsAi: general.includes('mere tayar alfaaz mein darj nahi') || general.includes('live maloomat hai') ||
          // Do sawal ek saath hon to local jawab sirf pehla hissa deta hai,
          // maslan darul hukumat aur pani ka formula. AI dono ka jawab dega,
          // local jawab fallback rahega.
          ((q.split('?').length > 2 || /\b(aur|and)\b/.test(q)) && words.length >= 7),
      };
    }
    // Samajh na aaye ya Jamia se bahar ka sawal ho to ghalat maloomat
    // dene ki jagah saaf sorry kaho, rehnumai karo aur rabta number do.
    // Jawab user ki apni zabaan mein.
    const urduScript = /[؀-ۿ]/.test(raw);
    const hindiScript = /[ऀ-ॿ]/.test(raw);
    const englishQ = /\b(what|who|when|where|how|which|is|are|the)\b/.test(q) && !urduScript && !hindiScript;
    const sorryText = urduScript
      ? 'معذرت، سوری، اس بارے میں میرے پاس پکی معلومات نہیں ہے، اور میں اندازہ لگا کر غلط بات نہیں کہنا چاہتا۔ ' +
        'میں جامعہ شیرِ ربانی کی فیس، داخلہ، کورسز، اساتذہ، ہاسٹل اور لوکیشن کی معلومات دے سکتا ہوں، اور عام گفتگو بھی کر سکتا ہوں۔\n' +
        'سوال دوسرے الفاظ میں لکھ دیں، یا رابطہ کر لیں: رجسٹرار 0309 7354874، وائس چانسلر 0314 4081516۔'
      : hindiScript
        ? 'माफ़ कीजिए, सॉरी, इस बारे में मेरे पास पक्की जानकारी नहीं है, और मैं अंदाज़ा लगाकर ग़लत बात नहीं कहना चाहता। ' +
          'मैं जामिया शेर-ए-रब्बानी की फीस, दाखिला, कोर्स, शिक्षक, हॉस्टल और स्थान की जानकारी दे सकता हूँ, और आम बातचीत भी कर सकता हूँ।\n' +
          'सवाल दूसरे अल्फ़ाज़ में लिख दें, या राबता कर लें: रजिस्ट्रार 0309 7354874, वाइस चांसलर 0314 4081516।'
        : englishQ
          ? 'Sorry, I do not have confirmed information about that, and I do not want to guess and mislead you. ' +
            'I can help with Jamia Sher-e-Rabbani fees, admission, courses, teachers, hostel and location, and I can chat too.\n' +
            'Please rephrase your question, or contact the Jamia: Registrar 0309 7354874, Vice Chancellor 0314 4081516.'
          : 'Maazrat, sorry, is baare mein mere paas pakki maloomat nahi hai, aur main andaza laga kar ghalat baat nahi kehna chahta. ' +
            'Main Jamia Sher-e-Rabbani ki fees, admission, courses, teachers, hostel aur location ki maloomat de sakta hoon, ' +
            'aur aam guftagu bhi kar sakta hoon.\n' +
            'Aap kis baare mein pooch rahe hain? Sawal doosre alfaaz mein likh dein, maslan "Alamiya Dom ki fees kitni hai?", ' +
            'ya rabta kar lein. ' + CONTACT_LINE;
    // Pakka jawab nahi mila: pehle AI se poocho, na mile to yehi sorry.
    return { text: sorryText, chips: QUICK, needsAi: true };
  }

  parts.sort((a, b) => a.pos - b.pos);
  // Sirf na-maloom topic wala sorry ho to pehle Gemini AI se jawab lo,
  // AI bhi na de sakay to yehi sorry aayega. Pakke jawab local hi rehte hain.
  const onlyUnknown = parts.length === 1 && parts[0].key === 'unknown-topic';
  // Jahan local jawab kamzor ya aadha ho (maloomat darj nahi, data load
  // nahi hua) wahan bhi pehle Gemini se poocho. AI ko hidayat hai ke
  // Jamia ki baat invent na kare, is liye fees waghera mehfooz rehti hain.
  // Fees ka jawab hamesha dashboard data se local hi aayega, AI ko nahi jayega,
  // warna adad badal sakte hain. Baqi kamzor jawab par Gemini ki koshish hoti hai.
  const weakLocal = parts.some((p) =>
    !['fees', 'fees-total', 'hostel-fee'].includes(p.key) &&
    (p.text.includes('darj nahi') || p.text.includes('load nahi hua')));
  return {
    text: friendlyPrefix + parts.map((p) => p.text).join('\n\n'),
    chips: nextChips,
    needsAi: onlyUnknown || weakLocal,
  };
}

export function buildAnswer(raw: string, data: BotData, ctx: Ctx): { text: string; chips: string[]; needsAi?: boolean } {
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

  const ask = async (raw: string) => {
    const text = raw.trim();
    if (!text || typing) return;
    setInput('');
    const history = msgs.slice(-8);
    setMsgs((m) => [...m, { from: 'user', text }]);
    setTyping(true);
    const local = buildAnswer(text, data, ctxRef.current);
    let reply = local.text;
    // Pakka jawab na mile to server se Gemini AI ka jawab lo. Key server
    // par hai, yahan sirf /api/chat bulaya jata hai. AI fail ho, key na
    // ho ya dair ho jaye to local sorry wala jawab hi aayega.
    if (local.needsAi) {
      try {
        const r = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: AbortSignal.timeout(20000),
          body: JSON.stringify({ message: text, history }),
        });
        if (r.ok) {
          const v = (await r.json()) as { text?: string };
          if (typeof v.text === 'string' && v.text.trim()) {
            reply = v.text.trim();
            ctxRef.current.lastBot = reply;
          } else {
            console.warn('[jamia-chat] AI route se khaali jawab aaya, local jawab dikhaya');
          }
        } else {
          console.warn(`[jamia-chat] AI route fail status=${r.status}, local jawab dikhaya`);
        }
      } catch (e) {
        console.warn('[jamia-chat] AI route call fail, local jawab dikhaya', e);
      }
    }
    window.setTimeout(() => {
      setMsgs((m) => [...m, { from: 'bot', text: reply }]);
      setChips(local.chips);
      setTyping(false);
    }, local.needsAi ? 150 : 650);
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
