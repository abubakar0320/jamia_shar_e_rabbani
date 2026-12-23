// Each notice picture lives in its own module so the browser only
// downloads a picture when it is actually needed, instead of loading
// all four with the first page paint.
export const noticeImageLoaders: Record<string, () => Promise<string>> = {
  "roll-number-slip": () => import("./noticeImages/rollSlip").then((m) => m.default),
  "exams-kambal": () => import("./noticeImages/examsKambal").then((m) => m.default),
  "exams-mobile": () => import("./noticeImages/examsMobile").then((m) => m.default),
  "exams-stay": () => import("./noticeImages/examsStay").then((m) => m.default),
};

const cache = new Map<string, string>();

export async function loadNoticeImage(id: string): Promise<string> {
  const hit = cache.get(id);
  if (hit) return hit;
  const loader = noticeImageLoaders[id];
  if (!loader) return "";
  const src = await loader();
  cache.set(id, src);
  return src;
}

export function cachedNoticeImage(id: string): string {
  return cache.get(id) || "";
}
