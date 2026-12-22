"use client";
import { chunk0 } from "./pdf-chunk-0";
import { chunk1 } from "./pdf-chunk-1";
import { chunk2 } from "./pdf-chunk-2";
import { chunk3 } from "./pdf-chunk-3";
import { chunk4 } from "./pdf-chunk-4";
import { chunk5 } from "./pdf-chunk-5";
import { useEffect, useMemo, useState } from "react";
export default function Page() {
 const bytes = useMemo(() => Uint8Array.from(atob(chunk0+chunk1+chunk2+chunk3+chunk4+chunk5), (c) => c.charCodeAt(0)), []);
 const pdfUrl = useMemo(() => URL.createObjectURL(new Blob([bytes], { type: "application/pdf" })), [bytes]);
 const [paragraphs, setParagraphs] = useState<string[]>([]);
 const [failed, setFailed] = useState(false);
 useEffect(() => {
  let cancelled = false;
  (async () => {
   try {
    // @ts-ignore - loaded from CDN at runtime
    const pdfjs = await import(/* webpackIgnore: true */ "https://cdn.jsdelivr.net/npm/pdfjs-dist@4.2.67/build/pdf.mjs");
    pdfjs.GlobalWorkerOptions.workerSrc = "https://cdn.jsdelivr.net/npm/pdfjs-dist@4.2.67/build/pdf.worker.min.mjs";
    const doc = await pdfjs.getDocument({ data: bytes.slice() }).promise;
    const out: string[] = [];
    for (let p = 1; p <= doc.numPages; p++) {
     const page = await doc.getPage(p);
     const tc = await page.getTextContent();
     let line = ""; let para = ""; let lastY: number | null = null;
     const flush = () => { if (para.trim()) out.push(para.trim()); para = ""; };
     for (const item of tc.items as any[]) {
      if (!("str" in item)) continue;
      const y = item.transform ? item.transform[5] : null;
      if (lastY !== null && y !== null && Math.abs(lastY - y) > 22) { if (line.trim()) para += (para ? " " : "") + line.trim(); line = ""; flush(); }
      line += item.str;
      if (item.hasEOL) { if (line.trim()) para += (para ? " " : "") + line.trim(); line = ""; } else if (item.str && !item.str.endsWith(" ")) line += " ";
      if (y !== null) lastY = y;
     }
     if (line.trim()) para += (para ? " " : "") + line.trim();
     flush();
    }
    if (!cancelled) setParagraphs(out.filter(Boolean));
   } catch { if (!cancelled) setFailed(true); }
  })();
  return () => { cancelled = true; };
 }, [bytes]);
 const left = { direction: "ltr", textAlign: "left" } as const;
 return (
  <main dir="ltr" lang="en" style={{ ...left, maxWidth: 1100, margin: "0 auto", padding: "32px 16px", fontFamily: "Georgia, serif" }}>
   <p style={{ ...left, color: "#b91c1c", fontWeight: 700 }}>Jamia Sher-e-Rabbani Journal of Research and Technology</p>
   <p style={left}>Volume 1, Issue 1, December 2026</p>
   <h1 style={{ ...left, fontSize: 42, lineHeight: 1.15 }}>AI Got Married!</h1>
   <h2 style={left}>From a Single Model to a Multi-Agent Family</h2>
   <p style={left}><strong>Author:</strong> Abu Bakar Siddique</p>
   <p style={left}><strong>Affiliation:</strong> Department of Information Technology &amp; Computer Science, Baba Guru Nanak University, Nankana Sahib, Pakistan</p>
   <p style={left}><strong>Email:</strong> abubakr.bgnu@gmail.com</p>
   <p style={left}><a href={pdfUrl} download="AI-Got-Married-Research-Article.pdf" style={{ display: "inline-block", background: "#b91c1c", color: "white", padding: "10px 18px", borderRadius: 8, textDecoration: "none", fontWeight: 700 }}>Download PDF</a></p>
   <article dir="ltr" lang="en" style={left}>
    <h2 style={left}>Full Article</h2>
    {paragraphs.length > 0 ? paragraphs.map((text, i) => (<p key={i} dir="ltr" style={{ ...left, lineHeight: 1.8, fontSize: 18, margin: "0 0 16px" }}>{text}</p>)) : (<p style={left}>{failed ? "The full text could not be loaded here; please read it in the PDF below or download the PDF." : "Loading the full article text…"}</p>)}
   </article>
   <h2 style={left}>Article PDF</h2>
   <iframe src={pdfUrl} title="AI Got Married Research Article PDF" style={{ width: "100%", height: "85vh", border: "1px solid #ddd", borderRadius: 12 }} />
  </main>
 );
}
