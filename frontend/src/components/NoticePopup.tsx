"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { X, ChevronLeft, ChevronRight } from "lucide-react";
import { jamiaNotices } from "@/data/jamiaNotices";
import { cachedNoticeImage, loadNoticeImage } from "@/data/jamiaNoticeImages";

export default function NoticePopup() {
  const pathname = usePathname();
  // Open from the very first render so the popup shows immediately
  // with the first paint, with no timer delay.
  const [open, setOpen] = useState(true);
  const [index, setIndex] = useState(0);
  const [imageSrc, setImageSrc] = useState(() => cachedNoticeImage(jamiaNotices[0].id));

  useEffect(() => {
    if (pathname?.startsWith("/admin")) setOpen(false);
    else if (sessionStorage.getItem("jamia-notice-popup-seen-v3")) setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") next();
      if (e.key === "ArrowRight") prev();
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, index]);


  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    const current = jamiaNotices[index];
    const cached = cachedNoticeImage(current.id);
    if (cached) setImageSrc(cached);
    else loadNoticeImage(current.id).then((src) => { if (!cancelled) setImageSrc(src); }).catch(() => {});
    const nextNotice = jamiaNotices[index + 1];
    let timerId: number | undefined;
    if (nextNotice && !cachedNoticeImage(nextNotice.id)) {
      const preload = () => { loadNoticeImage(nextNotice.id).catch(() => {}); };
      timerId = window.setTimeout(preload, 800);
    }
    return () => {
      cancelled = true;
      if (timerId !== undefined) window.clearTimeout(timerId);
    };
  }, [open, index]);

  const close = () => {
    sessionStorage.setItem("jamia-notice-popup-seen-v3", "1");
    setOpen(false);
  };
  const next = () => setIndex((i) => (i + 1) % jamiaNotices.length);
  const prev = () =>
    setIndex((i) => (i - 1 + jamiaNotices.length) % jamiaNotices.length);

  if (!open || pathname?.startsWith("/admin")) return null;
  const notice = jamiaNotices[index];

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={notice.title}
      onClick={close}
    >
      <div
        className="relative flex max-h-[96dvh] w-full max-w-[min(94vw,620px)] flex-col items-center"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={close}
          aria-label="بند کریں"
          className="absolute -top-2 right-0 z-10 flex h-12 w-12 items-center justify-center rounded-full bg-red-700 text-white shadow-xl ring-2 ring-white transition hover:bg-red-800 sm:-right-4"
        >
          <X className="h-7 w-7" strokeWidth={3} />
        </button>

        {imageSrc ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={imageSrc}
            alt={notice.title}
            fetchPriority="high"
            className="max-h-[78dvh] w-auto max-w-full rounded-2xl object-contain shadow-2xl ring-2 ring-amber-300"
          />
        ) : (
          <div className="flex min-h-[40dvh] w-full items-center justify-center rounded-2xl bg-white/95 px-4 text-center font-bold text-emerald-900 shadow-2xl ring-2 ring-amber-300" dir="rtl">
            {notice.title}
          </div>
        )}

        {notice.note ? (
          <div dir="rtl" className="mt-3 w-full rounded-2xl bg-amber-100 px-4 py-3 text-center text-base font-bold leading-8 text-amber-950 shadow-xl ring-2 ring-amber-400 sm:text-lg">
            {notice.note}
          </div>
        ) : null}

        <div className="mt-3 flex w-full items-center justify-between gap-2 rounded-2xl bg-white/95 px-3 py-2 shadow-xl" dir="rtl">
          <button
            type="button"
            onClick={prev}
            className="flex items-center gap-1 rounded-xl bg-emerald-800 px-3 py-2 text-sm font-bold text-white hover:bg-emerald-900"
          >
            <ChevronRight className="h-5 w-5" /> پچھلا
          </button>
          <div className="flex items-center gap-2" aria-label={`اعلان ${index + 1} از ${jamiaNotices.length}`}>
            {jamiaNotices.map((n, i) => (
              <button
                key={n.id}
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`اعلان ${i + 1}`}
                className={`h-3 rounded-full transition-all ${i === index ? "w-8 bg-emerald-700" : "w-3 bg-slate-300"}`}
              />
            ))}
            <span className="text-sm font-bold text-slate-700">{index + 1} / {jamiaNotices.length}</span>
          </div>
          {index < jamiaNotices.length - 1 ? (
            <button
              type="button"
              onClick={next}
              className="flex items-center gap-1 rounded-xl bg-emerald-800 px-3 py-2 text-sm font-bold text-white hover:bg-emerald-900"
            >
              اگلا <ChevronLeft className="h-5 w-5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={close}
              className="rounded-xl bg-red-700 px-4 py-2 text-sm font-bold text-white hover:bg-red-800"
            >
              بند کریں
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
