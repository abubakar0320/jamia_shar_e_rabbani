'use client';

import React, { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { MessageCircle, Send, X, Bot } from 'lucide-react';

/**
 * Jamia Sher-e-Rabbani AI assistant.
 * Answers from the website's own live data only:
 *  - Fees: /api/public/fee-structures (same FeeStructure records the admin
 *    dashboard manages) and /api/fee-config
 *  - Admission schedule and special fees: /api/admission-schedule
 *  - Courses: /api/courses
 * No API key, no paid service. Urdu, Roman Urdu and English questions.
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

interface FeeConfig {
  admissionFee?: number;
  registrationFee?: number;
  session?: string;
}

interface AdmissionSchedule {
  enabled?: boolean;
  academicYear?: string;
  phases?: { name: string; startDate: string; endDate: string }[];
  lateFee?: { enabled?: boolean; amountPerDay?: number };
  specialFees?: Record<string, { normal?: number; urgent?: number }>;
}

interface Course {
  title?: string;
  name?: string;
  classProgram?: string;
}

interface Msg {
  from: 'bot' | 'user';
  text: string;
}

const CONTACT =
  'Rabta: Dr. Pir Abu Ahmad Farooq Ali Rabbani Sahib 0314 4081516 (WhatsApp bhi), ' +
  'Registrar Prof. Abu Bakar Siddique Rabbani Sahib 0309 7354874, ' +
  'email jamiashererabbani07@gmail.com. ' +
  'Pata: جامعہ شیرربانی مانانوالہ (Jamia Sher-e-Rabbani), Mananwala, District Sheikhupura, Punjab, Pakistan.\n' +
  'Google Maps location: https://maps.app.goo.gl/5ECkmfSHpbL54Rtu7';

const DEPARTMENTS =
  'Jamia ke shobay ye hain:\n' +
  '1. Shoba Tehfeez-ul-Quran-ul-Kareem (Hifz)\n' +
  '2. Dars-e-Nizami (Alim o Fazil course)\n' +
  '3. Tajweed o Qirat-e-Sabaa o Ashra\n' +
  '4. Arabic Language and Literature\n' +
  '5. Takhasus fil Fiqh wal Ifta\n' +
  '6. College students ke liye khusoosi Dars-e-Nizami\n' +
  '7. BA pass ke liye 2 saal ka Almia Khusoosi (MA Arabic/Islamiat ke barabar)';

const CLASSES = [
  'Mutawassitah',
  'Sanawiya Aamma Awal',
  'Sanawiya Aamma Dom',
  'Sanawiya Khasa Awal',
  'Sanawiya Khasa Dom',
  'Aliya Awal',
  'Aliya Dom',
  'Alamiya Awal',
  'Alamiya Dom',
  'Amma Khasusi',
  'Khasa Khasusi',
  'Almiya Khasusi Part One',
  'Almiya Khasusi Part Two',
  'Hifz-ul-Quran',
  'Tajweed-o-Qira\'at',
  'Takhassus Awal',
  'Takhassus Dom',
];

const ALIASES: Record<string, string[]> = {
  'Mutawassitah': ['mutawassitah', 'mutawassita', 'متوسطہ'],
  'Sanawiya Aamma Awal': ['sanawiya aamma awal', 'sanvia amma awal', 'aamma awal', 'ثانویہ عامہ اول'],
  'Sanawiya Aamma Dom': ['sanawiya aamma dom', 'aamma dom', 'ثانویہ عامہ دوم'],
  'Sanawiya Khasa Awal': ['sanawiya khasa awal', 'khasa awal', 'ثانویہ خاصہ اول'],
  'Sanawiya Khasa Dom': ['sanawiya khasa dom', 'khasa dom', 'ثانویہ خاصہ دوم'],
  'Aliya Awal': ['aliya awal', 'aaliya awal', 'عالیہ اول'],
  'Aliya Dom': ['aliya dom', 'aaliya dom', 'عالیہ دوم'],
  'Alamiya Awal': ['alamiya awal', 'almia awal', 'aalamiya awal', 'عالمیہ اول'],
  'Alamiya Dom': ['alamiya dom', 'almia dom', 'almia part 2', 'alamiya part 2', 'عالمیہ دوم'],
  'Amma Khasusi': ['amma khasusi', 'aamma khasusi', 'عامہ خصوصی'],
  'Khasa Khasusi': ['khasa khasusi', 'خاصہ خصوصی'],
  'Almiya Khasusi Part One': ['almiya khasusi part one', 'almia khasusi 1', 'khasusi part one', 'khasusi part 1'],
  'Almiya Khasusi Part Two': ['almiya khasusi part two', 'almia khasusi 2', 'khasusi part two', 'khasusi part 2'],
  'Hifz-ul-Quran': ['hifz', 'hafiz', 'hifz-ul-quran', 'hifz ul quran', 'حفظ'],
  'Tajweed-o-Qira\'at': ['tajweed', 'qirat', 'qiraat', 'تجوید', 'قراءت'],
  'Takhassus Awal': ['takhassus awal', 'takhasus awal', 'تخصص اول'],
  'Takhassus Dom': ['takhassus dom', 'takhasus dom', 'تخصص دوم'],
};

const rs = (n?: number) =>
  typeof n === 'number' && n > 0 ? `Rs ${n.toLocaleString('en-PK')}` : null;

function feeLine(f: FeeStructure): string {
  const parts: string[] = [];
  const add = (label: string, v?: number) => {
    const s = rs(v);
    if (s) parts.push(`${label}: ${s}`);
  };
  add('Admission fee', f.admissionFee);
  add('Registration fee', f.registrationFee);
  add('Phase 1 fee', f.phase1Fee);
  add('Phase 2 fee', f.phase2Fee);
  add('Phase 3 fee', f.phase3Fee);
  add('Monthly fee', f.monthlyFee);
  add('Annual charges', f.annualCharges ?? f.annualFee);
  add('Exam fee', f.examFee);
  const section = f.sectionType ? ` (${f.sectionType})` : '';
  return `${f.classProgram}${section}\n${parts.length ? parts.join('\n') : 'Fee ki tafseel admin dashboard mein abhi darj nahi hai.'}`;
}

export default function JamiaChatbot() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [msgs, setMsgs] = useState<Msg[]>([
    {
      from: 'bot',
      text:
        'Assalam-o-Alaikum! Main Jamia Sher-e-Rabbani ka assistant hoon. ' +
        'Admission, fees, courses, timings ya rabte ke baare mein kuch bhi poochain, ' +
        'Urdu, Roman Urdu ya English mein.',
    },
  ]);
  const [fees, setFees] = useState<FeeStructure[]>([]);
  const [feeConfig, setFeeConfig] = useState<FeeConfig | null>(null);
  const [schedule, setSchedule] = useState<AdmissionSchedule | null>(null);
  const [courses, setCourses] = useState<Course[]>([]);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const load = async <T,>(url: string, set: (v: T) => void) => {
      try {
        const r = await fetch(url);
        if (r.ok) set((await r.json()) as T);
      } catch {
        /* bot still answers from built-in site information */
      }
    };
    load<FeeStructure[]>('/api/public/fee-structures', (v) =>
      setFees(Array.isArray(v) ? v : []),
    );
    load<FeeConfig>('/api/fee-config', setFeeConfig);
    load<AdmissionSchedule>('/api/admission-schedule', setSchedule);
    load<Course[]>('/api/courses', (v) => setCourses(Array.isArray(v) ? v : []));
  }, [open]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [msgs, open]);

  if (pathname?.startsWith('/admin')) return null;

  const findClass = (q: string): string | null => {
    for (const cls of CLASSES) {
      const names = [cls.toLowerCase(), ...(ALIASES[cls] || [])];
      if (names.some((n) => q.includes(n))) return cls;
    }
    return null;
  };

  const answer = (raw: string): string => {
    const q = raw.toLowerCase().trim();

    const wantsFee =
      /fee|fees|fess|charg|qeemat|kitn|فیس|چارج/.test(q);
    const cls = findClass(q);

    // Specific class fee, from admin dashboard data
    if (cls && (wantsFee || q.length < 60)) {
      const rows = fees.filter(
        (f) => f.classProgram?.toLowerCase() === cls.toLowerCase(),
      );
      const special = schedule?.specialFees?.[cls];
      if (rows.length) {
        let out = rows.map(feeLine).join('\n\n');
        if (special) {
          out += `\n\nAdmission fee (normal): ${rs(special.normal) || ''}` +
            (special.urgent ? `\nAdmission fee (urgent): ${rs(special.urgent)}` : '');
        }
        return out + '\n\nYe fees Jamia ke admin dashboard ke current data se hain.';
      }
      if (special) {
        return (
          `${cls} ki admission fee normal ${rs(special.normal) || ''}` +
          (special.urgent ? ` aur urgent ${rs(special.urgent)} hai.` : ' hai.') +
          '\n\n' + CONTACT
        );
      }
      return (
        `${cls} ki fees admin dashboard mein abhi darj nahi mili. ` +
        'Sahi fees ke liye Jamia se rabta karein.\n\n' + CONTACT
      );
    }

    // All fees
    if (wantsFee) {
      const lines: string[] = [];
      if (feeConfig) {
        lines.push(
          `Session ${feeConfig.session || ''} ki aam admission fee ${rs(feeConfig.admissionFee) || ''}` +
            (feeConfig.registrationFee
              ? ` aur registration fee ${rs(feeConfig.registrationFee)} hai.`
              : ' hai.'),
        );
      }
      if (fees.length) {
        lines.push('Har class ki fees (admin dashboard data):');
        const seen = new Set<string>();
        for (const f of fees) {
          const key = `${f.classProgram}|${f.sectionType || ''}`;
          if (seen.has(key)) continue;
          seen.add(key);
          lines.push(feeLine(f));
        }
      }
      if (schedule?.specialFees) {
        for (const [name, s] of Object.entries(schedule.specialFees)) {
          lines.push(
            `${name}: admission fee normal ${rs(s.normal) || ''}` +
              (s.urgent ? `, urgent ${rs(s.urgent)}` : ''),
          );
        }
      }
      if (!lines.length) {
        return 'Fees ki maloomat abhi load nahi hui. Thodi dair baad dobara poochain ya rabta karein.\n\n' + CONTACT;
      }
      return lines.join('\n\n');
    }

    // Admission
    if (/admission|dakhla|dakhila|apply|داخلہ|داخل/.test(q)) {
      const lines: string[] = [];
      if (schedule?.academicYear) {
        lines.push(`Admission academic year ${schedule.academicYear} ke liye hai.`);
      }
      if (schedule?.phases?.length) {
        lines.push(
          schedule.phases
            .map((p) => `${p.name}: ${p.startDate} se ${p.endDate} tak`)
            .join('\n'),
        );
      }
      if (schedule?.lateFee?.enabled && schedule.lateFee.amountPerDay) {
        lines.push(`Late fee: Rs ${schedule.lateFee.amountPerDay} rozana.`);
      }
      lines.push(
        'Online admission ke liye website ke Admissions page se form bharein. ' +
          'Kisi class ki fees poochni ho to class ka naam likh dein, maslan "Alamiya Dom ki fees".',
      );
      lines.push(CONTACT);
      return lines.join('\n\n');
    }

    // Courses
    if (/course|class|shoba|shobay|program|subjects|کورس|شعب/.test(q)) {
      const names = courses
        .map((c) => c.title || c.name || c.classProgram)
        .filter(Boolean) as string[];
      let out = DEPARTMENTS;
      out += '\n\nClasses: ' + CLASSES.join(', ') + '.';
      if (names.length) out += '\n\nWebsite par darj courses: ' + names.join(', ') + '.';
      out += '\n\nKisi class ki fees ke liye class ka naam likh kar poochain.';
      return out;
    }

    // Hostel / free
    if (/hostel|muft|free|rehais|khana|ہاسٹل|مفت/.test(q)) {
      return (
        'Website par taleem aur hostel ki sahulat ka zikr hai, aur fees ka current data ' +
        'admin dashboard mein darj hai jo main aap ko class ke naam par bata sakta hoon. ' +
        'Hostel aur khane ki tafseel ke liye Jamia se rabta karein.\n\n' + CONTACT
      );
    }

    // Contact / location
    if (/contact|rabta|phone|number|whatsapp|address|pata|kahan|location|رابطہ|پتہ/.test(q)) {
      return CONTACT;
    }

    // Timings
    if (/time|timing|waqt|auqat|khul|band|اوقات/.test(q)) {
      return (
        'Office aur admission ke auqat ki tasdeeq ke liye Jamia se rabta karein, ' +
        'taake aap ko sahi waqt mile.\n\n' + CONTACT
      );
    }

    // Result
    if (/result|roll|slip|نتیجہ/.test(q)) {
      return (
        'Result aur roll number slip website ke Records / Wafaq Results page par dekhe ja sakte hain. ' +
        'Masla ho to rabta karein.\n\n' + CONTACT
      );
    }

    if (/salam|assalam|hello|hi\b|السلام/.test(q)) {
      return 'Wa Alaikum Assalam! Admission, fees ya courses ke baare mein kya janna chahte hain?';
    }

    return (
      'Main admission, fees, courses, hostel aur rabte ke baare mein bata sakta hoon. ' +
      'Maslan poochain: "Alamiya Dom ki fees kitni hai?" ya "Admission kab hai?"\n\n' + CONTACT
    );
  };

  const send = () => {
    const text = input.trim();
    if (!text) return;
    setInput('');
    setMsgs((m) => [...m, { from: 'user', text }, { from: 'bot', text: answer(text) }]);
  };

  return (
    <div className="fixed bottom-6 left-6 z-50 print:hidden" dir="ltr">
      {open && (
        <div className="mb-3 flex h-[28rem] w-[min(22rem,calc(100vw-3rem))] flex-col overflow-hidden rounded-2xl border border-emerald-900/20 bg-white shadow-2xl">
          <div className="flex items-center justify-between bg-emerald-800 px-4 py-3 text-white">
            <div className="flex items-center gap-2">
              <Bot size={20} />
              <div className="leading-tight">
                <p className="text-sm font-bold">Jamia Assistant</p>
                <p className="text-[11px] text-emerald-100">Sawal poochain, jawab hazir hai</p>
              </div>
            </div>
            <button
              onClick={() => setOpen(false)}
              aria-label="Chat band karein"
              className="rounded-full p-1 hover:bg-emerald-700"
            >
              <X size={18} />
            </button>
          </div>
          <div className="flex-1 space-y-2 overflow-y-auto bg-emerald-50/60 p-3">
            {msgs.map((m, i) => (
              <div
                key={i}
                className={`max-w-[85%] whitespace-pre-line rounded-2xl px-3 py-2 text-sm leading-relaxed ${
                  m.from === 'user'
                    ? 'ml-auto bg-emerald-700 text-white'
                    : 'mr-auto border border-emerald-900/10 bg-white text-slate-800'
                }`}
              >
                {m.text}
              </div>
            ))}
            <div ref={bottomRef} />
          </div>
          <div className="flex items-center gap-2 border-t border-emerald-900/10 bg-white p-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && send()}
              placeholder="Apna sawal likhain..."
              className="flex-1 rounded-full border border-slate-200 px-3 py-2 text-sm text-slate-800 outline-none focus:border-emerald-600"
            />
            <button
              onClick={send}
              aria-label="Bhejain"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-700 text-white hover:bg-emerald-800"
            >
              <Send size={16} />
            </button>
          </div>
        </div>
      )}
      <button
        onClick={() => setOpen((o) => !o)}
        aria-label="Jamia Assistant se sawal poochain"
        className="flex items-center gap-2 rounded-full bg-emerald-800 px-4 py-3 text-sm font-bold text-white shadow-2xl transition-transform hover:scale-105 active:scale-95"
      >
        <MessageCircle size={20} />
        Sawal poochain
      </button>
    </div>
  );
}
