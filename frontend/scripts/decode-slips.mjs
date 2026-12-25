import fs from "node:fs";
import path from "node:path";
for (const year of ["2025", "2026", "2027"]) {
  const src = path.join(process.cwd(), "public", `slips-${year}-src`);
  const out = path.join(process.cwd(), "public", `slips-${year}`);
  if (!fs.existsSync(src)) continue;
  fs.mkdirSync(path.join(out, "preview"), { recursive: true });
  let pdfs = 0, previews = 0;
  for (const name of fs.readdirSync(src)) {
    if (!name.endsWith(".b64")) continue;
    const data = Buffer.from(fs.readFileSync(path.join(src, name), "utf8").trim(), "base64");
    if (name.startsWith("preview-")) {
      fs.writeFileSync(path.join(out, "preview", name.slice(8, -4)), data); previews++;
    } else {
      fs.writeFileSync(path.join(out, name.slice(0, -4)), data); pdfs++;
    }
  }
  console.log(`slips-${year}: decoded ${pdfs} PDFs, ${previews} previews`);
}

// Result Cards 2026: same b64 pattern, preview webp + PDF.
{
  const src = path.join(process.cwd(), "public", "result-cards-2026-src");
  const out = path.join(process.cwd(), "public", "result-cards-2026");
  if (fs.existsSync(src)) {
    fs.mkdirSync(path.join(out, "preview"), { recursive: true });
    let pdfs = 0, previews = 0;
    for (const name of fs.readdirSync(src)) {
      if (!name.endsWith(".b64")) continue;
      const data = Buffer.from(fs.readFileSync(path.join(src, name), "utf8").trim(), "base64");
      if (name.startsWith("preview-")) { fs.writeFileSync(path.join(out, "preview", name.slice(8, -4)), data); previews++; }
      else { fs.writeFileSync(path.join(out, name.slice(0, -4)), data); pdfs++; }
    }
    console.log(`result-cards-2026: decoded ${pdfs} PDFs, ${previews} previews`);
  }
}
