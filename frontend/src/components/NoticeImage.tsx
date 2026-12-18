"use client";

import { useEffect, useRef, useState } from "react";
import { cachedNoticeImage, loadNoticeImage } from "@/data/jamiaNoticeImages";

// Loads a notice picture only when its card is about to enter the
// viewport, so the news page does not download all four up front.
export default function NoticeImage({ id, alt, className }: { id: string; alt: string; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [src, setSrc] = useState(() => cachedNoticeImage(id));

  useEffect(() => {
    if (src) return;
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          io.disconnect();
          loadNoticeImage(id).then(setSrc).catch(() => {});
        }
      },
      { rootMargin: "300px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [id, src]);

  return (
    <div ref={ref} className={className}>
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={alt} loading="lazy" decoding="async" className="h-full w-full object-contain" />
      ) : (
        <div className="flex h-full w-full items-center justify-center text-sm font-bold text-emerald-800">...</div>
      )}
    </div>
  );
}
