"use client";
import { chunk0 } from "./pdf-chunk-0";
import { chunk1 } from "./pdf-chunk-1";
import { chunk2 } from "./pdf-chunk-2";
import { chunk3 } from "./pdf-chunk-3";
import { chunk4 } from "./pdf-chunk-4";
import { chunk5 } from "./pdf-chunk-5";
import { useMemo } from "react";
export default function Page() {
  const pdfUrl = useMemo(() => {
    const b64 = chunk0+chunk1+chunk2+chunk3+chunk4+chunk5;
    const bytes = Uint8Array.from(atob(b64), c => c.charCodeAt(0));
    return URL.createObjectURL(new Blob([bytes], { type: "application/pdf" }));
  }, []);
  return (
    <main style={{ maxWidth: 1100, margin: "0 auto", padding: "32px 16px", fontFamily: "Georgia, serif" }}>
      <p style={{ color: "#b91c1c", fontWeight: 700 }}>Jamia Sher-e-Rabbani Journal of Research and Technology</p>
      <p>Volume 1, Issue 1, December 2026</p>
      <h1 style={{ fontSize: 42, lineHeight: 1.15 }}>AI Got Married!</h1>
      <h2>From a Single Model to a Multi-Agent Family</h2>
      <p><strong>Author:</strong> Abu Bakar Siddique</p>
      <p><strong>Affiliation:</strong> Department of Information Technology &amp; Computer Science, Baba Guru Nanak University, Pakistan</p>
      <p><strong>Email:</strong> abubakr.bgnu@gmail.com</p>
      <p><a href={pdfUrl} download="AI-Got-Married-Research-Article.pdf" style={{ display: "inline-block", background: "#0b2c4a", color: "#fff", padding: "12px 20px", borderRadius: 8, textDecoration: "none" }}>Download PDF</a></p>
      <iframe src={pdfUrl} title="AI Got Married Research Article PDF" style={{ width: "100%", height: "85vh", border: "1px solid #ddd" }} />
    </main>
  );
}
