export interface DrFarooqEducationItem {
  id: string;
  degreeUrdu: string;
  degreeEnglish: string;
  institutionUrdu: string;
  institutionEnglish: string;
  locationUrdu: string;
  periodUrdu: string;
  scoreUrdu: string;
  highlightUrdu: string;
  category:
    | 'یونیورسٹی ڈگری'
    | 'دینی اسناد و درسِ نظامی'
    | 'ٹیچر ایجوکیشن'
    | 'بنیادی و فنی تعلیم';
  thesisUrdu?: string;
  detailsUrdu?: string[];
}

export interface DrFarooqJourneyStage {
  step: string;
  period: string;
  badge: string;
  title: string;
  summary: string;
  highlights: string[];
}

export interface DrFarooqLeadershipRole {
  id: string;
  roleUrdu: string;
  institutionUrdu: string;
  locationUrdu: string;
  periodUrdu: string;
  status: 'موجودہ منصب' | 'سابقہ / وزٹنگ خدمت';
  isPrimaryVc?: boolean;
  summaryUrdu: string;
  pointsUrdu: string[];
}

export interface DrFarooqPublishedArticle {
  id: string;
  slug: string;
  shortLabelUrdu: string;
  shortLabelEn: string;
  title: string;
  urduTitle: string;
  authors: { name: string; affiliation: string; isPrimaryProfile?: boolean }[];
  journal: string;
  journalShort: 'CJSSR' | 'JIBAS';
  recognitionUrdu: string;
  recognitionEn: string;
  volumeIssue: string;
  publishedDateUrdu: string;
  publishedDateEn: string;
  year: '2025' | '2022';
  pages: string;
  pageCount: number;
  issn?: string;
  languageUrdu: string;
  categoryUrdu: string;
  abstractEn: string;
  abstractUrdu: string;
  keywords: string[];
  pdfPath: string;
  downloadFileName: string;
  fileSizeLabel: string;
  externalUrl?: string;
  citationApa: string;
}

export const DR_FAROOQ_PROFILE = {
  urduName: 'ڈاکٹر پیر ابو احمد فاروق علی ربانی صاحب',
  shortUrduName: 'ڈاکٹر فاروق علی',
  englishName: 'Dr. Farooq Ali (Dr. Peer Abu Ahmad Farooq Ali Rabbani)',
  fatherNameUrdu: 'مولانا الحاج صوبیدار محمد یوسف نقشبندی مجددی صاحب (چانسلر جامعہ شیرِ ربانی)',
  vcTitleUrdu: 'وائس چانسلر، پرنسپل و ڈینِ فیکلٹی آف اسلامک اسٹڈیز — جامعہ شیرِ ربانی',
  universityTitleUrdu: 'اسسٹنٹ پروفیسر شعبہ علومِ اسلامیہ، NCBA&E ڈی ایچ اے کیمپس لاہور',
  subtitleUrdu:
    'پی ایچ ڈی علومِ اسلامیہ (GCUF) • ایم فل علومِ اسلامیہ (منہاج یونیورسٹی) • ایم ایڈ و بی ایڈ (AIOU) • الشہادۃ العالمیہ (HEC ایم اے مساوی) • حافظِ قرآن و قاری',
  bioSummaryUrdu:
    'ڈاکٹر پیر ابو احمد فاروق علی ربانی صاحب جامعہ شیرِ ربانی مانانوالہ کے معزز وائس چانسلر، پرنسپل اور ڈینِ فیکلٹی آف اسلامک اسٹڈیز ہیں۔ آپ کی علمی شخصیت قدیم دینی مدارس (حفظِ قرآن، تجوید، درسِ نظامی و الشہادۃ العالمیہ) اور جدید عصری یونیورسٹی تحقیق (ایم فل، ایم ایڈ، پی ایچ ڈی اور بین الاقوامی تحقیقی مقالات) کا حسین و نادر امتزاج ہے۔',
  locationUrdu: 'مانانوالہ، ضلع شیخوپورہ و لاہور، پنجاب، پاکستان',
  phoneDisplay: '0314-4081516',
  phoneHref: 'tel:+923144081516',
  whatsappHref:
    'https://wa.me/923144081516?text=Assalamu%20Alaikum%20Dr.%20Farooq%20Ali%20Sahib%2C%20I%20would%20like%20to%20connect%20regarding%20Jamia%20Sher-e-Rabbani.',
  email: 'jamiashererabbani07@gmail.com',
  orcidId: '0000-0003-3360-2713',
  orcidUrl: 'https://orcid.org/0000-0003-3360-2713',
  vcPortrait: '/gallery/2. ڈاکٹر پیر ابو احمد فاروق علی ربانی صاحب (جدید).jpeg',
};

export const DR_FAROOQ_STATS = [
  { value: 'Ph.D.', label: 'علومِ اسلامیہ (GCUF • 3.28 CGPA)' },
  { value: 'M.Phil.', label: 'منہاج یونیورسٹی (3.56 CGPA • تھیسس 4.00)' },
  { value: '17+ سال', label: 'تدریسی، علمی و ادارہ جاتی خدمات' },
  { value: '4 مقالات', label: 'CJSSR 2025 و HEC Y-Category JIBAS' },
];

export const DR_FAROOQ_JOURNEY: DrFarooqJourneyStage[] = [
  {
    step: '۰۱',
    period: '۱۹۹۹ء – ۲۰۰۵ء',
    badge: 'بنیادی عصری تعلیم اور حفظِ قرآن',
    title: 'میٹرک سائنس، کمپیوٹر ڈپلومہ، حفظِ قرآن و تجوید اور انٹرمیڈیٹ',
    summary:
      'علمی سفر کا آغاز گورنمنٹ ہائی اسکول مانانوالہ سے میٹرک سائنس (۱۹۹۹ء) سے کیا۔ اس کے بعد دار العلوم محمدیہ غوثیہ بھیرہ شریف سے ۷ ماہ کا کمپیوٹر ڈپلومہ (D.C.P.) سرٹیفکیٹ آف آنر کے ساتھ مکمل کیا، اور دار العلوم محمدیہ غوثیہ داتا نگر بادامی باغ لاہور سے ۲۰۰۳ء تا ۲۰۰۵ء قرآنِ مجید مکمل حفظ و تجوید و قراءت کی سندِ فضیلت حاصل کی جبکہ ۲۰۰۵ء میں لاہور بورڈ سے عربی و اسلامیات میں نمایاں نمبروں کے ساتھ ایف اے مکمل کیا۔',
    highlights: [
      'میٹرک سائنس — گورنمنٹ ہائی اسکول مانانوالہ، شیخوپورہ (۱۹۹۹ء)',
      'کمپیوٹر ڈپلومہ (D.C.P.) — دار العلوم محمدیہ غوثیہ بھیرہ شریف (۲۰۰۱–۲۰۰۲ء)',
      'سندِ فضیلت حفظ القرآن و تجوید — دار العلوم محمدیہ غوثیہ لاہور (۲۰۰۳–۲۰۰۵ء)',
      'ایف اے (ہیومینیٹیز) — لاہور بورڈ (۲۰۰۵ء • عربی ۱۵۴/۲۰۰، اسلامیات ۱۳۳/۲۰۰)',
    ],
  },
  {
    step: '۰۲',
    period: '۲۰۰۶ء – ۲۰۰۹ء',
    badge: 'درسِ نظامی، الشہادۃ العالمیہ اور یونیورسٹی گریجویشن',
    title: 'فاضلِ عربی، الشہادۃ العالمیہ (HEC ایم اے مساوی) اور بی اے پنجاب یونیورسٹی',
    summary:
      '۲۰۰۶ء میں لاہور بورڈ سے فاضلِ عربی اور تنظیم المدارس اہلِ سنت پاکستان (جامعہ حنفیہ غوثیہ لاہور) سے درجۂ "الامتیاز" (Al-Mumtaz) کے ساتھ الشہادۃ العالمیہ مکمل کیا۔ ۲۰۰۷ء میں جامعہ پنجاب لاہور سے فرسٹ ڈویژن میں بی اے کیا اور اپریل ۲۰۰۹ء میں دار العلوم محمدیہ غوثیہ بھیرہ شریف سے الشہادۃ العالمیہ و علمی مقالہ (۷۰/۱۰۰) مکمل فرمایا، جسے ہائر ایجوکیشن کمیشن (HEC) اسلام آباد نے ایم اے عربی و اسلامیات کے مساوی تسلیم کیا۔',
    highlights: [
      'فاضلِ عربی — بورڈ آف انٹرمیڈیٹ اینڈ سیکنڈری ایجوکیشن لاہور (۲۰۰۶ء)',
      'الشہادۃ العالمیہ (الامتیاز ۴۵۲/۷۰۰) — تنظیم المدارس اہلِ سنت پاکستان (۲۰۰۶ء)',
      'بی اے (فرسٹ ڈویژن ۴۸۷/۸۰۰) — جامعہ پنجاب لاہور (۲۰۰۷ء)',
      'الشہادۃ العالمیہ (۴۲۳/۷۰۰) — دار العلوم محمدیہ غوثیہ بھیرہ شریف (۲۰۰۹ء) و HEC ایم اے مساوی سند (۲۰۱۰ء)',
    ],
  },
  {
    step: '۰۳',
    period: '۲۰۰۹ء – ۲۰۱۴ء',
    badge: 'سرکاری تدریس، بی ایڈ، ایم ایڈ اور ایم فل کی تکمیل',
    title: 'محکمہ تعلیم پنجاب میں مستقل تقرری، تعلیمی تربیت اور منہاج یونیورسٹی سے ایم فل',
    summary:
      '۲۴ جولائی ۲۰۰۹ء کو محکمہ تعلیم پنجاب (گورنمنٹ ہائی اسکول ولی پور بورا، ضلع ننکانہ صاحب) میں بطور مستقل مدرس خدمات کا آغاز کیا۔ اس دوران علامہ اقبال اوپن یونیورسٹی (AIOU) اسلام آباد سے بی ایڈ (۲۰۱۰ء، ٹیچنگ پریکٹس ۹۷/۱۰۰) اور ایم ایڈ (۲۰۱۲ء) مکمل کیے، نمل یونیورسٹی اسلام آباد سے انگلش لینگویج کورس کیا، اور منہاج یونیورسٹی لاہور سے 3.56 CGPA اور تھیسس میں مکمل 4.00 GPA کے ساتھ ایم فل علومِ اسلامیہ کی ڈگری حاصل کی۔',
    highlights: [
      'مستقل مدرس — گورنمنٹ ہائی اسکول ولی پور بورا، ننکانہ صاحب (جولائی ۲۰۰۹ء تا حال)',
      'بی ایڈ (۲۰۱۰ء) و ایم ایڈ (۲۰۱۲ء) — علامہ اقبال اوپن یونیورسٹی، اسلام آباد',
      'انگلش شارٹ کورس — نیشنل یونیورسٹی آف ماڈرن لینگویجز (NUML)، اسلام آباد (۲۰۱۴ء)',
      'ایم فل علومِ اسلامیہ — منہاج یونیورسٹی لاہور (CGPA 3.56 / 4.00 • تھیسس GPA 4.00)',
    ],
  },
  {
    step: '۰۴',
    period: '۲۰۱۴ء – ۲۰۲۳ء',
    badge: 'ڈاکٹریٹ (Ph.D.)، تحقیقی مقالات اور یونیورسٹی پروفیسر شپ',
    title: 'جی سی یونیورسٹی فیصل آباد سے پی ایچ ڈی اور NCBA&E لاہور میں اسسٹنٹ پروفیسر تقرری',
    summary:
      'گورنمنٹ کالج یونیورسٹی فیصل آباد (GCUF) سے سیرتِ طیبہ اور علومِ حدیث کے اہم موضوع "مستدرک حاکم کی روایاتِ سیرت (تحقیقی مطالعہ)" پر پی ایچ ڈی کا تحقیقی مقالہ مکمل کر کے ڈاکٹریٹ کی ڈگری حاصل کی (۲۰۲۰ء)۔ منہاج کالج آف مینجمنٹ اینڈ ٹیکنالوجی (MCMT) مانانوالہ میں بطور لیکچرر خدمات انجام دیں، HEC منظور شدہ جرنل JIBAS (۲۰۲۲ء) اور بعد ازاں CJSSR (۲۰۲۵ء) میں چار معیاری تحقیقی مقالات شائع کروائے، اور جولائی ۲۰۲۳ء میں NCBA&E ڈی ایچ اے کیمپس لاہور کے شعبہ علومِ اسلامیہ میں بطور اسسٹنٹ پروفیسر مقرر ہوئے۔',
    highlights: [
      'پی ایچ ڈی علومِ اسلامیہ — گورنمنٹ کالج یونیورسٹی فیصل آباد (GCUF • CGPA 3.28 / 4.00)',
      'سابق لیکچرر — منہاج کالج آف مینجمنٹ اینڈ ٹیکنالوجی (MCMT) مانانوالہ',
      'اسسٹنٹ پروفیسر شعبہ علومِ اسلامیہ — NCBA&E ڈی ایچ اے کیمپس، لاہور (جولائی ۲۰۲۳ء تا حال)',
      'بین الاقوامی و HEC Y-Category جرائد (CJSSR و JIBAS) میں ۴ تحقیقی مقالات کی اشاعت',
    ],
  },
  {
    step: '۰۵',
    period: 'موجودہ عہدہ (تا حال)',
    badge: 'جامعہ شیرِ ربانی کی سپریم علمی قیادت',
    title: 'وائس چانسلر، پرنسپل و ڈینِ فیکلٹی آف اسلامک اسٹڈیز — جامعہ شیرِ ربانی',
    summary:
      'آپ نے اپنے عظیم علمی، تحقیقی اور ۱۷ سالہ تدریسی تجربے کے ساتھ جامعہ شیرِ ربانی مانانوالہ میں بطور وائس چانسلر، پرنسپل اور ڈینِ فیکلٹی آف اسلامک اسٹڈیز کا باوقار منصب سنبھالا ہوا ہے۔ آپ کی قیادت میں جامعہ شیرِ ربانی کو وفاق المدارس الاسلامیہ الرضویہ اور وزارتِ تعلیم سے باقاعدہ الحاق و رجسٹریشن حاصل ہوئی، درسِ نظامی، حفظ، تجوید اور تخصص فی الفقہ کے شعبہ جات جدید نصابی خطوط پر استوار ہوئے اور طلبہ و طالبات کے لیے دینی و عصری علوم کا مثالی امتزاج قائم کیا گیا۔',
    highlights: [
      'جامعہ شیرِ ربانی کے جملہ تعلیمی و تحقیقی شعبہ جات کی بطور وائس چانسلر و پرنسپل قیادت',
      'وفاق المدارس الاسلامیہ الرضویہ و وزارتِ تعلیم کے معیار کے مطابق نصابی استحکام',
      'صحاحِ ستہ، علومِ قرآن و حدیث، سیرت النبی ﷺ اور تحقیقی مقالات کی براہِ راست نگرانی',
      'دینی مدارس اور عصری یونیورسٹیوں کے مابین علمی و تحقیقی پل کا قائدانہ کردار',
    ],
  },
];

export const DR_FAROOQ_EDUCATION: DrFarooqEducationItem[] = [
  {
    id: 'phd-gcuf',
    degreeUrdu: 'ڈاکٹر آف فلاسفی (Ph.D.) — علومِ اسلامیہ',
    degreeEnglish: 'Doctor of Philosophy (Ph.D.) in Islamic Studies',
    institutionUrdu: 'گورنمنٹ کالج یونیورسٹی فیصل آباد (GCUF)',
    institutionEnglish: 'Government College University Faisalabad',
    locationUrdu: 'فیصل آباد، پنجاب، پاکستان',
    periodUrdu: 'سیشن ۲۰۱۴–۲۰۱۷ء (نتیجہ: ۱۰ نومبر ۲۰۲۰ء)',
    scoreUrdu: 'CGPA 3.28 / 4.00 (69.17%)',
    highlightUrdu: 'ڈاکٹریٹ کا تحقیقی مقالہ کامیابی سے منظور',
    category: 'یونیورسٹی ڈگری',
    thesisUrdu: 'مستدرک حاکم کی روایاتِ سیرت (تحقیقی مطالعہ)',
    detailsUrdu: [
      'علوم القرآن (ISL-801) و علوم الحدیث (ISL-804)',
      'اسلام اور عیسائیت کے الٰہیاتی مباحث (ISL-805 — 78.33%)',
      'تصوف اور مابعد جدیدیت (ISL-803) و تقابلی انسانی حقوق قانون (ISL-806)',
    ],
  },
  {
    id: 'mphil-mul',
    degreeUrdu: 'ماسٹر آف فلاسفی (M.Phil.) — علومِ اسلامیہ',
    degreeEnglish: 'Master of Philosophy (M.Phil.) in Islamic Studies',
    institutionUrdu: 'منہاج یونیورسٹی لاہور (MUL)',
    institutionEnglish: 'Minhaj University Lahore',
    locationUrdu: 'لاہور، پنجاب، پاکستان',
    periodUrdu: 'سیشن ۲۰۰۹–۲۰۱۱ء (اجراء: جولائی ۲۰۱۴ء)',
    scoreUrdu: 'CGPA 3.56 / 4.00 (۸۰٪، گریڈ B+)',
    highlightUrdu: 'تھیسس و وائیوا ووس: ۱۷۲ / ۲۰۰ (مکمل GPA 4.00)',
    category: 'یونیورسٹی ڈگری',
    detailsUrdu: [
      'عربی زبان و ادب: ۸۷/۱۰۰ (GPA 4.00)',
      'علوم القرآن و تفسیر القرآن: ۸۳/۱۰۰ (GPA 3.70)',
      'علوم الحدیث (۸۳/۱۰۰)، علوم الفقہ (۸۲/۱۰۰) و اصولِ تحقیق (۸۰/۱۰۰)',
    ],
  },
  {
    id: 'almia-hec',
    degreeUrdu: 'الشہادۃ العالمیہ فی العلوم العربیہ والاسلامیہ (ایم اے مساوی)',
    degreeEnglish: 'Shahadat-ul-Almia (HEC Recognized M.A. Arabic & Islamic Studies)',
    institutionUrdu:
      'تنظیم المدارس اہلِ سنت پاکستان (جامعہ حنفیہ غوثیہ لاہور) و دار العلوم محمدیہ غوثیہ بھیرہ شریف',
    institutionEnglish:
      'Tanzeem-ul-Madaris Pakistan & Dar-ul-Uloom Muhammadia Ghousia Bhera Sharif',
    locationUrdu: 'لاہور و بھیرہ شریف (ضلع سرگودھا)',
    periodUrdu: '۲۰۰۶ء (لاہور) و اپریل ۲۰۰۹ء (بھیرہ شریف)',
    scoreUrdu: 'الامتیاز ۴۵۲/۷۰۰ (تنظیم المدارس) • فرسٹ ڈویژن ۴۲۳/۷۰۰ (بھیرہ شریف)',
    highlightUrdu: 'ہائر ایجوکیشن کمیشن (HEC) سے ایم اے عربی و اسلامیات کے مساوی تصدیق شدہ (اگست ۲۰۱۰ء)',
    category: 'دینی اسناد و درسِ نظامی',
    detailsUrdu: [
      'صحاحِ ستہ (بخاری، مسلم، ترمذی، ابوداؤد، نسائی، ابنِ ماجہ) و موطا امام مالک',
      'فہم القرآن، اصولِ حدیث اور اصولِ فقہ کی مکمل تدریسی و تحقیقی تکمیل',
      'دار العلوم محمدیہ غوثیہ بھیرہ شریف میں عالمیہ علمی مقالہ (۷۰/۱۰۰)',
    ],
  },
  {
    id: 'med-aiou',
    degreeUrdu: 'ماسٹر آف ایجوکیشن (M.Ed. — ٹیچر ایجوکیشن)',
    degreeEnglish: 'Master of Education (M.Ed. — Teacher Education)',
    institutionUrdu: 'علامہ اقبال اوپن یونیورسٹی اسلام آباد (AIOU)',
    institutionEnglish: 'Allama Iqbal Open University, Islamabad',
    locationUrdu: 'اسلام آباد، پاکستان',
    periodUrdu: 'سپرنگ ۲۰۱۰ء – سپرنگ ۲۰۱۱ء (نتیجہ: ۱۴ مارچ ۲۰۱۲ء)',
    scoreUrdu: '۷۳۳ / ۱۲۰۰ (۶۱٪، گریڈ B)',
    highlightUrdu: '۳۶ کریڈٹ آورز — اسلامی نظامِ تعلیم و نصاب سازی میں تخصص',
    category: 'ٹیچر ایجوکیشن',
    detailsUrdu: [
      'اعلیٰ و ثانوی تعلیم، تعلیمی تحقیق اور تعلیمی نفسیات',
      'نصاب سازی (Curriculum Development) اور ٹیچر ایجوکیشن',
      'اسلامی نظامِ تعلیم اور درسی کتب کی تدوین',
    ],
  },
  {
    id: 'bed-aiou',
    degreeUrdu: 'بیچلر آف ایجوکیشن (B.Ed.)',
    degreeEnglish: 'Bachelor of Education (B.Ed.)',
    institutionUrdu: 'علامہ اقبال اوپن یونیورسٹی اسلام آباد (AIOU)',
    institutionEnglish: 'Allama Iqbal Open University, Islamabad',
    locationUrdu: 'اسلام آباد، پاکستان',
    periodUrdu: 'سپرنگ ۲۰۰۸ء – سپرنگ ۲۰۰۹ء (نتیجہ: ۱۰ فروری ۲۰۱۰ء)',
    scoreUrdu: '۵۷۷ / ۹۰۰ (۶۴٪، گریڈ B)',
    highlightUrdu: 'ورکشاپ اور عملی تدریس (Teaching Practice): ۹۷ / ۱۰۰',
    category: 'ٹیچر ایجوکیشن',
    detailsUrdu: [
      'تدریسِ اسلامیات اور تدریسِ اردو کے جدید اصول',
      'اسکول آرگنائزیشن، تعلیمی جائزہ اور نفسیاتِ تعلیم',
    ],
  },
  {
    id: 'ba-pu',
    degreeUrdu: 'بیچلر آف آرٹس (B.A.)',
    degreeEnglish: 'Bachelor of Arts (B.A.)',
    institutionUrdu: 'جامعہ پنجاب لاہور (University of the Punjab)',
    institutionEnglish: 'University of the Punjab, Lahore',
    locationUrdu: 'لاہور، پنجاب، پاکستان',
    periodUrdu: 'اکتوبر ۲۰۰۷ء (ڈگری اجراء: مئی ۲۰۱۰ء)',
    scoreUrdu: '۴۸۷ / ۸۰۰ (فرسٹ ڈویژن)',
    highlightUrdu: 'عربی ۱۶۷/۲۰۰ • اسلامیات ۱۲۱/۲۰۰ • فارسی ۸۵/۱۰۰',
    category: 'یونیورسٹی ڈگری',
  },
  {
    id: 'hifz-sanad',
    degreeUrdu: 'سندِ فضیلت: حفظ القرآن الکریم و تجوید و قراءت',
    degreeEnglish: 'Sanad-e-Fazilat in Hifz-ul-Quran & Tajweed-o-Qira’at',
    institutionUrdu: 'دار العلوم محمدیہ غوثیہ، داتا نگر، بادامی باغ',
    institutionEnglish: 'Dar-ul-Uloom Muhammadia Ghousia, Badami Bagh, Lahore',
    locationUrdu: 'لاہور، پنجاب، پاکستان',
    periodUrdu: '۲۰۰۳ء – ۲۰۰۵ء (اجراء: ۳۰ دسمبر ۲۰۰۸ء)',
    scoreUrdu: 'مستند حافظِ قرآن و قاری',
    highlightUrdu: 'قرآنِ مجید کا مکمل حفظ اور عملی تجوید و قراءت کی باقاعدہ سند',
    category: 'دینی اسناد و درسِ نظامی',
  },
  {
    id: 'fazil-arabic',
    degreeUrdu: 'فاضلِ عربی (لسانیاتی امتحان)',
    degreeEnglish: 'Fazil Arabic (Languages Examination)',
    institutionUrdu: 'بورڈ آف انٹرمیڈیٹ اینڈ سیکنڈری ایجوکیشن (BISE) لاہور',
    institutionEnglish: 'BISE Lahore',
    locationUrdu: 'لاہور، پنجاب، پاکستان',
    periodUrdu: 'سالانہ امتحان ۲۰۰۶ء',
    scoreUrdu: '۳۱۴ / ۶۰۰ (سیکنڈ ڈویژن)',
    highlightUrdu: 'کلاسیکی عربی ادب، نحو و صرف اور بلاغت کے چھ خصوصی پرچہ جات',
    category: 'بنیادی و فنی تعلیم',
  },
  {
    id: 'fa-matric',
    degreeUrdu: 'انٹرمیڈیٹ (F.A.) اور میٹرک (سائنس)',
    degreeEnglish: 'Intermediate (F.A. Humanities) & Matriculation (Science)',
    institutionUrdu: 'لاہور بورڈ (BISE Lahore) و گورنمنٹ ہائی اسکول مانانوالہ',
    institutionEnglish: 'BISE Lahore & Govt. High School Manawala (Sheikhupura)',
    locationUrdu: 'مانانوالہ (ضلع شیخوپورہ) و لاہور',
    periodUrdu: '۱۹۹۹ء (میٹرک) و ۲۰۰۵ء (ایف اے)',
    scoreUrdu: 'ایف اے ۶۶۸/۱۱۰۰ (گریڈ B) • میٹرک سائنس ۴۶۴/۸۵۰',
    highlightUrdu: 'ایف اے میں عربی (۱۵۴/۲۰۰) اور اسلامیات (۱۳۳/۲۰۰) میں نمایاں امتیازی نمبر',
    category: 'بنیادی و فنی تعلیم',
  },
  {
    id: 'numl-english',
    degreeUrdu: 'انگلش شارٹ سمر کورس (Level I)',
    degreeEnglish: 'English Short Summer Course (Level I)',
    institutionUrdu: 'نیشنل یونیورسٹی آف ماڈرن لینگویجز (NUML)',
    institutionEnglish: 'National University of Modern Languages (NUML), Islamabad',
    locationUrdu: 'اسلام آباد، پاکستان',
    periodUrdu: '۱۹ جون ۲۰۱۴ء – ۲۳ جولائی ۲۰۱۴ء (۵ ہفتے)',
    scoreUrdu: 'سرٹیفائیڈ (ڈائریکٹوریٹ آف اکیڈمکس، نمل)',
    highlightUrdu: 'اعلیٰ تعلیمی و تحقیقی مقاصد کے لیے خصوصی انگریزی لسانی تربیت',
    category: 'بنیادی و فنی تعلیم',
  },
  {
    id: 'computer-dcp',
    degreeUrdu: 'کمپیوٹر ڈپلومہ (D.C.P.) — سرٹیفکیٹ آف آنر',
    degreeEnglish: 'Computer Diploma (D.C.P.) — Certificate of Honour',
    institutionUrdu: 'الکرم کمپیوٹر لیب، دار العلوم محمدیہ غوثیہ، بھیرہ شریف',
    institutionEnglish: 'Al-Karam Computer Lab, Bhera Sharif',
    locationUrdu: 'بھیرہ شریف، ضلع سرگودھا',
    periodUrdu: '۱۵ ستمبر ۲۰۰۱ء – ۱۵ اپریل ۲۰۰۲ء (۷ ماہ)',
    scoreUrdu: 'سرٹیفکیٹ آف آنر (Certificate of Honour)',
    highlightUrdu: 'سافٹ ویئر ایپلی کیشنز، ہارڈویئر، ایم ایس آفس اور اردو ان پیج کمپوزنگ',
    category: 'بنیادی و فنی تعلیم',
  },
];

export const DR_FAROOQ_LEADERSHIP: DrFarooqLeadershipRole[] = [
  {
    id: 'jamia-vc',
    roleUrdu: 'وائس چانسلر، پرنسپل و ڈینِ فیکلٹی آف اسلامک اسٹڈیز',
    institutionUrdu: 'جامعہ شیرِ ربانی، مانانوالہ',
    locationUrdu: 'مانانوالہ، ضلع شیخوپورہ، پنجاب، پاکستان',
    periodUrdu: 'موجودہ سپریم قیادت (باضابطہ سرٹیفکیٹ: جون ۲۰۲۲ء تا حال • تعلیمی قیادت ۲۰۰۸ء تا حال)',
    status: 'موجودہ منصب',
    isPrimaryVc: true,
    summaryUrdu:
      'جامعہ شیرِ ربانی مانانوالہ میں بطور وائس چانسلر، پرنسپل اور ڈینِ فیکلٹی آف اسلامک اسٹڈیز ادارے کے جملہ دینی و عصری تعلیمی شعبہ جات (درسِ نظامی، حفظ القرآن، تجوید و قراءت اور تخصص فی الفقہ) کی اعلیٰ علمی، نصابی اور انتظامی قیادت فرما رہے ہیں۔',
    pointsUrdu: [
      'وفاق المدارس الاسلامیہ الرضویہ اور وزارتِ تعلیم سے الحاق شدہ تعلیمی نظام کی سپریم نگرانی۔',
      'دینی مدارس کے کلاسیکی منہج (صحاحِ ستہ، تفسیر و فقہ) کو جدید یونیورسٹی تحقیقی معیار سے جوڑنا۔',
      'طلبہ کے علمی مقالات، فکری کردار سازی، اساتذہ کی تربیت اور دعوتی پروگرامز کی سرپرستی۔',
    ],
  },
  {
    id: 'ncbae-ap',
    roleUrdu: 'اسسٹنٹ پروفیسر، شعبہ علومِ اسلامیہ',
    institutionUrdu: 'نیشنل کالج آف بزنس ایڈمنسٹریشن اینڈ اکنامکس (NCBA&E)',
    locationUrdu: 'ڈی ایچ اے (DHA) کیمپس، لاہور',
    periodUrdu: '۱۱ جولائی ۲۰۲۳ء تا حال',
    status: 'موجودہ منصب',
    summaryUrdu:
      'NCBA&E ڈی ایچ اے کیمپس لاہور کے شعبہ علومِ اسلامیہ میں بطور اسسٹنٹ پروفیسر انڈرگریجویٹ، ایم فل اور پی ایچ ڈی اسکالرز کو تدریس اور تحقیقی مقالات کی رہنمائی فراہم کر رہے ہیں۔',
    pointsUrdu: [
      'یونیورسٹی سطح پر علومِ اسلامیہ، سیرت، اخلاقیات اور معاصر اسلامی فکر کی تدریس۔',
      'پی ایچ ڈی اسکالرز کے ساتھ مشترکہ بین الاقوامی تحقیقی مقالات کی اشاعت (CJSSR 2025)۔',
    ],
  },
  {
    id: 'ghs-teacher',
    roleUrdu: 'مستقل مدرس (محکمہ تعلیم پنجاب)',
    institutionUrdu: 'گورنمنٹ ہائی اسکول ولی پور بورا',
    locationUrdu: 'ولی پور بورا، ضلع ننکانہ صاحب',
    periodUrdu: '۲۴ جولائی ۲۰۰۹ء تا حال (۱۷+ سالہ مستقل سرکاری خدمت)',
    status: 'موجودہ منصب',
    summaryUrdu:
      'محکمہ اسکول ایجوکیشن پنجاب کے تحت ۱۷ سال سے زائد عرصے سے مسلسل سرکاری تدریسی، امتحانی اور اخلاقی تربیتی خدمات سرانجام دے رہے ہیں۔',
    pointsUrdu: [
      'ایم ایڈ اور بی ایڈ کی جدید تدریسی مہارتوں کا عملی نفاذ اور طلبہ کی ہمہ جہت رہنمائی۔',
      'سرکاری تعلیمی نظم و نسق اور تعلیمی معیار کے فروغ میں طویل و مستند تجربہ۔',
    ],
  },
  {
    id: 'mcmt-lecturer',
    roleUrdu: 'لیکچرر (کالج فیکلٹی)',
    institutionUrdu: 'منہاج کالج آف مینجمنٹ اینڈ ٹیکنالوجی (MCMT)',
    locationUrdu: 'مانانوالہ، ضلع شیخوپورہ',
    periodUrdu: 'کالج تدریسی دور (مصدقہ حوالہ: MCM/139/26)',
    status: 'سابقہ / وزٹنگ خدمت',
    summaryUrdu:
      'منہاج کالج آف مینجمنٹ اینڈ ٹیکنالوجی مانانوالہ میں بطور لیکچرر طلبہ کی تعلیمی، فکری اور اخلاقی تعمیر میں کلیدی کردار ادا کیا۔',
    pointsUrdu: [
      'کالج سطح پر اسلامیات و متعلقہ مضامین کی مؤثر تدریس اور مثبت تعلیمی ماحول کا فروغ۔',
    ],
  },
];

export const DR_FAROOQ_ARTICLES: DrFarooqPublishedArticle[] = [
  {
    id: 'art-cjssr-june-2025',
    slug: 'ai-in-islamic-studies-cjssr-2025',
    shortLabelUrdu: 'علومِ اسلامیہ میں مصنوعی ذہانت (AI)',
    shortLabelEn: 'AI in Islamic Studies',
    title:
      'Methodological and Jurisprudential Review of the Use of Artificial Intelligence in Islamic Studies: A Perspective on Research Methodology',
    urduTitle:
      'علومِ اسلامیہ میں مصنوعی ذہانت (Artificial Intelligence) کے استعمال کا منہجی و فقہی جائزہ (تحقیقی طریقہ کار کے تناظر میں)',
    authors: [
      {
        name: 'لیاقت علی قادری (Liaqat Ali Qadri)',
        affiliation: 'Ph.D. Scholar, Islamic Studies, NCBA&E Lahore',
      },
      {
        name: 'ڈاکٹر فاروق علی (Dr. Farooq Ali)',
        affiliation: 'Assistant Professor, Dept. of Islamic Studies, NCBA&E DHA Campus, Lahore',
        isPrimaryProfile: true,
      },
    ],
    journal: 'Contemporary Journal of Social Science Review (CJSSR)',
    journalShort: 'CJSSR',
    recognitionUrdu: 'پیئر ریویوڈ بین الاقوامی تحقیقی مجلہ • ISSN مصدقہ',
    recognitionEn: 'Peer-Reviewed Journal • ISSN Verified',
    volumeIssue: 'Vol. 03, No. 02 (2025)',
    publishedDateUrdu: 'جون ۲۰۲۵ء',
    publishedDateEn: 'June 2025',
    year: '2025',
    pages: 'pp. 1–22',
    pageCount: 22,
    issn: 'ISSN (E): 3006-1466 • ISSN (P): 3006-1458',
    languageUrdu: 'اردو (انگریزی خلاصہ سمیت)',
    categoryUrdu: 'عصری فقہ و مصنوعی ذہانت',
    abstractUrdu:
      'اس تحقیقی مقالے میں اکیسویں صدی کی اہم ترین ٹیکنالوجی مصنوعی ذہانت (AI) کے علومِ اسلامیہ، قرآن و حدیث، فقہ، تفسیر اور عربی مخطوطات کی تحقیق میں استعمال کا منہجی اور فقہی جائزہ پیش کیا گیا ہے۔ تحقیق سے یہ نتیجہ اخذ کیا گیا ہے کہ مصنوعی ذہانت بذاتِ خود ایک مباح اور مفید تحقیقی معاون (Assistant) ہے، تاہم شرعی احکام، فتاویٰ اور دینی نصوص کی تعبیر میں انسانی علماء کی نگرانی اور اصل اسلامی مصادر سے تصدیق لازمی ہے۔',
    abstractEn:
      'This study critically examines the use of Artificial Intelligence in Islamic Studies from the perspectives of Islamic research methodology (Manhaj al-Bahth) and Islamic jurisprudence (Fiqh), concluding that AI is fundamentally permissible (Mubah) as a supportive research assistant under qualified scholarly supervision while requiring primary-source verification for all religious and legal outputs.',
    keywords: [
      'مصنوعی ذہانت (AI)',
      'علومِ اسلامیہ',
      'منہجِ تحقیق',
      'فقہ و اجتہاد',
      'تفسیر و حدیث',
      'علمی اخلاقیات',
    ],
    pdfPath: '/dr-farooq-articles/ai-in-islamic-studies-cjssr-june-2025.pdf',
    downloadFileName: 'Dr-Farooq-Ali-AI-in-Islamic-Studies-CJSSR-June-2025.pdf',
    fileSizeLabel: '915 KB',
    citationApa:
      'Qadri, L. A., & Ali, F. (2025). Methodological and jurisprudential review of the use of Artificial Intelligence in Islamic Studies: A perspective on research methodology. Contemporary Journal of Social Science Review (CJSSR), 3(2), 1–22.',
  },
  {
    id: 'art-cjssr-march-2025',
    slug: 'governance-justice-islamic-chinese-cjssr-2025',
    shortLabelUrdu: 'اسلامی و چینی تہذیب میں نظامِ حکمرانی و عدل',
    shortLabelEn: 'Islamic & Chinese Governance',
    title:
      'A Comparative Study of the Systems of Governance and Justice in Islamic and Chinese Civilizations: A Historical and Intellectual Perspective',
    urduTitle:
      'اسلامی اور چینی تہذیب میں نظامِ حکمرانی اور عدل کا تقابلی مطالعہ: تاریخی و فکری تناظر میں',
    authors: [
      {
        name: 'لیاقت علی قادری (Liaqat Ali Qadri)',
        affiliation: 'Ph.D. Scholar, Islamic Studies, NCBA&E Lahore',
      },
      {
        name: 'ڈاکٹر فاروق علی (Dr. Farooq Ali)',
        affiliation: 'Assistant Professor, Dept. of Islamic Studies, NCBA&E DHA Campus, Lahore',
        isPrimaryProfile: true,
      },
    ],
    journal: 'Contemporary Journal of Social Science Review (CJSSR)',
    journalShort: 'CJSSR',
    recognitionUrdu: 'پیئر ریویوڈ بین الاقوامی تحقیقی مجلہ • ISSN مصدقہ',
    recognitionEn: 'Peer-Reviewed Journal • ISSN Verified',
    volumeIssue: 'Vol. 03, No. 01 (2025)',
    publishedDateUrdu: 'مارچ ۲۰۲۵ء',
    publishedDateEn: 'March 2025',
    year: '2025',
    pages: 'pp. 1–26',
    pageCount: 26,
    issn: 'ISSN (E): 3006-1466 • ISSN (P): 3006-1458',
    languageUrdu: 'اردو (انگریزی خلاصہ سمیت)',
    categoryUrdu: 'تہذیبی تقابل و نظامِ عدل',
    abstractUrdu:
      'زیرِ نظر تحقیقی مقالہ اسلامی اور چینی تہذیب کے سیاسی، قانونی اور عدالتی نظاموں کا تاریخی و فکری تقابلی مطالعہ پیش کرتا ہے۔ اس میں اسلامی اصولِ حکمرانی—حاکمیتِ الٰہی، عدل، شوریٰ، امانت، احتساب، قضاء، مظالم اور حسبہ—کا تقابل قدیم چینی کنفیوشس فکر، Legalism اور Mandate of Heaven کے تصورات کے ساتھ کیا گیا ہے۔',
    abstractEn:
      'A comparative historical and intellectual analysis of governance and justice across Islamic civilization (Shura, Amanah, Qada, Hisbah, Mazalim) and traditional Chinese political philosophy (Confucianism, Legalism, and the Mandate of Heaven).',
    keywords: [
      'اسلامی تہذیب',
      'چینی تہذیب',
      'نظامِ حکمرانی و عدل',
      'شوریٰ و احتساب',
      'کنفیوشس فکر',
      'اسلامی سیاسی فکر',
    ],
    pdfPath: '/dr-farooq-articles/governance-and-justice-islamic-chinese-cjssr-march-2025.pdf',
    downloadFileName: 'Dr-Farooq-Ali-Governance-Justice-Islamic-Chinese-CJSSR-March-2025.pdf',
    fileSizeLabel: '980 KB',
    citationApa:
      'Qadri, L. A., & Ali, F. (2025). A comparative study of the systems of governance and justice in Islamic and Chinese civilizations: A historical and intellectual perspective. Contemporary Journal of Social Science Review (CJSSR), 3(1), 1–26.',
  },
  {
    id: 'art-jibas-dec-2022',
    slug: 'hard-work-labor-seerah-jibas-2022',
    shortLabelUrdu: 'محنت مزدوری کی اہمیت سیرتِ طیبہ ﷺ کی روشنی میں',
    shortLabelEn: 'Hard Work & Labor in Seerah',
    title: 'Importance of Hard Work and Labor in the Perspective of Seerah-e-Tayyabah',
    urduTitle: 'محنت مزدوری کی اہمیت سیرتِ طیبہ ﷺ کی روشنی میں',
    authors: [
      {
        name: 'ڈاکٹر غلام عباس (Dr. Ghulam Abbas)',
        affiliation: 'Govt. H/S Nawab Bhoti, Toba Tek Singh',
      },
      {
        name: 'ڈاکٹر تبسم رضا (Dr. Tabussam Raza)',
        affiliation: 'Visiting Lecturer, University of Okara',
      },
      {
        name: 'ڈاکٹر فاروق علی (Dr. Farooq Ali)',
        affiliation: 'Principal, Jamia Sher-e-Rabbani, Sheikhupura',
        isPrimaryProfile: true,
      },
    ],
    journal:
      'The International Journal of Islamic Business, Administration and Social Sciences (JIBAS)',
    journalShort: 'JIBAS',
    recognitionUrdu: 'ہائر ایجوکیشن کمیشن (HEC) منظور شدہ — Y کیٹیگری مجلہ',
    recognitionEn: 'HEC Approved (Y Category) Journal',
    volumeIssue: 'Vol. 02, No. 04 (Oct–Dec 2022)',
    publishedDateUrdu: 'دسمبر ۲۰۲۲ء',
    publishedDateEn: 'December 30, 2022',
    year: '2022',
    pages: 'pp. 35–52',
    pageCount: 18,
    languageUrdu: 'اردو (انگریزی خلاصہ سمیت)',
    categoryUrdu: 'سیرتِ طیبہ ﷺ و اسلامی معیشت',
    abstractUrdu:
      'اس HEC منظور شدہ تحقیقی مقالے میں قرآنِ حکیم اور سیرتِ طیبہ ﷺ کی روشنی میں محنت مزدوری کی عظمت، کسبِ حلال، مزدوروں کے حقوق اور بروقت اجرت کے نبوی اصولوں کا تحقیقی جائزہ لیا گیا ہے، اور سرمایہ دارانہ و اشتراکی معاشی نظاموں کے مقابلے میں اسلامی نظامِ محنت کی برتری واضح کی گئی ہے۔',
    abstractEn:
      'An analytical study exploring the dignity of labor, lawful livelihood, workers’ rights, and fair compensation in light of the Holy Qur’an and Seerah-e-Tayyabah (ﷺ), contrasted with capitalist and socialist economic theories.',
    keywords: [
      'سیرتِ طیبہ ﷺ',
      'عظمتِ محنت و مزدوری',
      'حقوقِ محنت کش',
      'اسلامی معیشت',
      'تجارت و کسبِ حلال',
    ],
    pdfPath: '/dr-farooq-articles/hard-work-and-labor-seerah-jibas-2022.pdf',
    downloadFileName: 'Dr-Farooq-Ali-Importance-of-Hard-Work-and-Labor-JIBAS-2022.pdf',
    fileSizeLabel: '1.14 MB',
    externalUrl: 'http://www.jibas.org/index.php/jibas/article/view/91',
    citationApa:
      'Abbas, G., Raza, T., & Ali, F. (2022). Importance of hard work and labor in the perspective of Seerah-e-Tayyabah. International Journal of Islamic Business, Administration and Social Sciences (JIBAS), 2(4), 35–52.',
  },
  {
    id: 'art-jibas-sep-2022',
    slug: 'student-rights-women-protection-seerah-jibas-2022',
    shortLabelUrdu: 'طالبِ علم کے حقوق و تحفظِ نسواں سیرت کی روشنی میں',
    shortLabelEn: 'Student & Women Protection',
    title:
      'Rights of Students Especially Women Protection in the Perspective of Seerah-e-Tayyabah',
    urduTitle: 'طالبِ علم کے حقوق بالخصوص تحفظِ نسواں / طالبات: سیرتِ طیبہ کی روشنی میں',
    authors: [
      {
        name: 'ڈاکٹر غلام عباس (Dr. Ghulam Abbas)',
        affiliation: 'Govt. H/S Nawab Bhoti, Toba Tek Singh',
      },
      {
        name: 'ڈاکٹر تبسم رضا (Dr. Tabussam Raza)',
        affiliation: 'Visiting Lecturer, University of Okara',
      },
      {
        name: 'ڈاکٹر فاروق علی (Dr. Farooq Ali)',
        affiliation: 'Principal, Jamia Sher-e-Rabbani, Sheikhupura',
        isPrimaryProfile: true,
      },
    ],
    journal:
      'The International Journal of Islamic Business, Administration and Social Sciences (JIBAS)',
    journalShort: 'JIBAS',
    recognitionUrdu: 'ہائر ایجوکیشن کمیشن (HEC) منظور شدہ — Y کیٹیگری مجلہ',
    recognitionEn: 'HEC Approved (Y Category) Journal',
    volumeIssue: 'Vol. 02, No. 03 (Jul–Sep 2022)',
    publishedDateUrdu: 'ستمبر ۲۰۲۲ء',
    publishedDateEn: 'September 30, 2022',
    year: '2022',
    pages: 'pp. 77–94',
    pageCount: 18,
    languageUrdu: 'اردو (انگریزی خلاصہ سمیت)',
    categoryUrdu: 'سیرتِ طیبہ ﷺ و تعلیمی حقوق',
    abstractUrdu:
      'اس تحقیقی مقالے میں تعلیمی اداروں میں طلبہ بالخصوص طالبات کے تعلیمی حقوق، عزت و ناموس کے تحفظ، استاد اور شاگرد کے مشفقانہ تعلق، غیر مسلم طالبات کے حقوق اور موجودہ سوشل میڈیا کے دور میں فکری و اخلاقی تربیت کے نبوی اصولوں کو مستند قرآنی و حدیثی حوالوں سے بیان کیا گیا ہے۔',
    abstractEn:
      'This paper investigates students’ educational rights—particularly the honor, safety, and protection of female students in educational institutions—grounded in Qur’anic injunctions, Seerat-un-Nabi (ﷺ), and practices of the Rightly Guided Caliphs.',
    keywords: [
      'حقوقِ طالب علم',
      'تحفظِ نسواں و طالبات',
      'سیرتِ طیبہ ﷺ',
      'تعلیمی اخلاقیات',
      'کردار سازی و سوشل میڈیا',
    ],
    pdfPath: '/dr-farooq-articles/student-rights-women-protection-seerah-jibas-2022.pdf',
    downloadFileName: 'Dr-Farooq-Ali-Student-Rights-Women-Protection-JIBAS-2022.pdf',
    fileSizeLabel: '1.17 MB',
    externalUrl: 'http://www.jibas.org/index.php/jibas/article/view/89',
    citationApa:
      'Abbas, G., Raza, T., & Ali, F. (2022). Rights of student specially women protection in the perspective of Seerah-e-Tayyabah. International Journal of Islamic Business, Administration and Social Sciences (JIBAS), 2(3), 77–94.',
  },
];
