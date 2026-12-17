'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Ticket } from 'lucide-react';

/**
 * Mobile-only floating shortcut to the Roll Number Slips page.
 * Sits above the WhatsApp button (bottom-right) so it never overlaps
 * WhatsApp (bottom-right) or the "Sawal poochain" chatbot (bottom-left).
 * Hidden on the slips page itself and on desktop (nav highlight covers it).
 */
export default function FloatingRollSlips() {
  const pathname = usePathname();
  if (pathname?.startsWith('/roll-number-slips')) return null;

  return (
    <Link
      href="/roll-number-slips"
      prefetch={false}
      aria-label="جامعہ شیرِ ربانی رول نمبر سلپس دیکھیں"
      dir="rtl"
      className="lg:hidden fixed bottom-24 right-4 sm:right-6 z-50 flex items-center gap-2 px-4 py-2.5 rounded-full bg-gradient-to-r from-amber-400 via-yellow-400 to-orange-400 text-slate-950 shadow-2xl ring-2 ring-amber-200/90 font-urdu font-black text-sm print:hidden active:scale-95 transition-transform animate-bounce [animation-duration:2.5s]"
    >
      <span className="relative flex h-2.5 w-2.5 shrink-0">
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-500 opacity-75" />
        <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-600" />
      </span>
      <Ticket size={18} className="shrink-0" />
      <span className="flex flex-col items-start leading-tight"><span className="text-[10px] font-bold">جامعہ شیرِ ربانی</span><span>رول نمبر سلپس</span></span>
    </Link>
  );
}
