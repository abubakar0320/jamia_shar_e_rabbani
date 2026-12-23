#!/usr/bin/env python3
"""Download Wafaq 2026 slips only, reusing logged-in profile. Run: xvfb-run -a python3 scripts/download_wafaq_slips.py"""
import base64, getpass, json, re, subprocess, sys
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]
EXPECTED = {2026: 366}
from playwright.sync_api import sync_playwright

def rows_data(page):
    return page.evaluate("""() => {let t=[...document.querySelectorAll('tbody tr')]; if(!t.length)t=[...document.querySelectorAll('table tr')]; return t.map(tr=>[...tr.querySelectorAll('td,th')].map(td=>td.innerText.trim()));}""")

def is_cf(page):
    try: body = page.locator('body').inner_text(timeout=3000)
    except Exception: body = ''
    return 'Just a moment' in page.title() or 'Verify you are human' in body

def wait_cf(page, label=''):
    for i in range(36):
        if not is_cf(page): return True
        print(label, 'Cloudflare check, waiting', i, flush=True)
        for fr in page.frames:
            try:
                cb = fr.locator("input[type='checkbox']")
                if cb.count(): cb.first.click(timeout=2000)
            except Exception: pass
        page.wait_for_timeout(5000)
    return not is_cf(page)

def patch_page():
    p = ROOT / 'frontend/src/app/roll-number-slips/page.tsx'; s = p.read_text()
    if 'selectedYear' in s: return
    s = re.sub(r"import \{ wafaqGazette2027 \} from '[^']+';", "import { wafaqCandidatesAll } from '@/data/wafaqGazetteAll';", s)
    s = s.replace('const [search, setSearch] = useState(\'\');', "const [search, setSearch] = useState('');\n  const [selectedYear, setSelectedYear] = useState(2027);\n  const wafaqGazette2027 = wafaqCandidatesAll.filter((c) => c.year === selectedYear);")
    s = s.replace('}, []);', '}, [selectedYear]);')
    s = s.replace('2027ء', '{selectedYear}ء')
    year_ui = """{/* Year Selection */}
        <div className="flex flex-wrap gap-2 justify-center mb-6" dir="ltr">
          {[2026, 2027].filter((y) => wafaqCandidatesAll.some((c) => c.year === y)).map((y) => (
            <button key={y} onClick={() => { setSelectedYear(y); setSelectedClass(null); setSelectedGender(null); setSearch(''); }} className={selectedYear === y ? 'px-5 py-2 rounded-full bg-emerald-700 text-white font-bold' : 'px-5 py-2 rounded-full bg-white border border-emerald-700 text-emerald-800 font-bold'}>{y}</button>
          ))}
        </div>
        """
    s = s.replace('{/* Class Selection', year_ui + '{/* Class Selection', 1)
    p.write_text(s); print('Page patched.')

def main():
    user = input('Wafaq email or username (blank if profile logged in): ').strip()
    pw = getpass.getpass('Wafaq password (hidden, blank if profile logged in): ')
    all_rows = []
    with sync_playwright() as p:
        ctx = p.chromium.launch_persistent_context('/tmp/wafaq-profile', headless=False, args=['--no-sandbox'], accept_downloads=True)
        page = ctx.pages[0] if ctx.pages else ctx.new_page()
        page.goto('https://portal.wafaq.edu.pk/gazette/list?year=2026', wait_until='domcontentloaded', timeout=120000)
        wait_cf(page, '2026')
        page.wait_for_timeout(5000)
        print('Start:', page.url, page.title(), 'rows', len(rows_data(page)))
        if page.locator("input[type='password']").count():
            if not user or not pw:
                print('PROFILE LOGIN EXPIRED - password entry needed.'); return 3
            txt = page.locator("input:not([type='password']):not([type='hidden']):not([type='checkbox'])")
            if txt.count(): txt.first.fill(user)
            page.locator("input[type='password']").first.fill(pw); pw = ''
            btn = page.locator("button[type='submit'], button:has-text('Sign in')")
            (btn.first if btn.count() else page.locator('button').last).click()
            page.wait_for_timeout(8000); wait_cf(page, 'after-login')
            page.goto('https://portal.wafaq.edu.pk/gazette/list?year=2026', wait_until='domcontentloaded', timeout=120000)
            wait_cf(page, '2026')
        if page.locator("input[type='password']").count():
            print('LOGIN FAILED'); return 1
        print('Logged in / profile session valid.')
        year, expected = 2026, 366
        for _ in range(20):
            page.wait_for_timeout(3000)
            if len(rows_data(page)) > 1: break
            if is_cf(page): wait_cf(page, '2026')
        print(year, page.url, page.title(), 'rows', len(rows_data(page)))
        try:
            body = page.locator('body').inner_text(timeout=5000)
            print('body:', ' '.join(body.split())[:400])
            (ROOT / 'scripts/debug_2026.txt').write_text(body)
        except Exception as e: print(e)
        outdir = ROOT / 'frontend/public/slips-2026'; outdir.mkdir(parents=True, exist_ok=True)
        seen, page_no = set(), 0
        while True:
            page_no += 1; page.wait_for_timeout(2000); wait_cf(page, '2026')
            data = rows_data(page); trs = page.locator('tbody tr'); new = 0
            for i, cells in enumerate(data):
                m = re.search(r'\b(\d+-\d+|\d{5,})\b', ' '.join(cells))
                if not m or m.group(1) in seen: continue
                roll = m.group(1); seen.add(roll); new += 1
                c = [x for x in cells if x]
                name = c[2] if len(c) > 2 else ''; father = c[3] if len(c) > 3 else ''
                program_raw = c[4] if len(c) > 4 else ''; status = c[6] if len(c) > 6 else ''
                gender = 'طالبات' if 'طالبات' in program_raw else 'طلبہ'
                program = re.sub(r'\s+', ' ', re.sub(r'درجہ|سال|\(طالبات\)|\(طلبہ\)', '', program_raw)).strip()
                dest = outdir / f'{roll}.pdf'
                withheld = 'تصویر' in status or 'withheld' in status.lower()
                if not (dest.exists() and dest.stat().st_size > 5000) and i < trs.count():
                    btns = trs.nth(i).locator('button'); slip_btn = btns.last if btns.count() else None
                    if slip_btn is not None and slip_btn.is_enabled() and not withheld:
                        try:
                            with ctx.expect_event('page', timeout=90000) as pop: slip_btn.click()
                            sp = pop.value; sp.wait_for_timeout(3000)
                            b64 = sp.evaluate("""async () => { const r=await fetch(location.href); const buf=await r.arrayBuffer(); let bin=''; const b=new Uint8Array(buf); for(let i=0;i<b.length;i+=8192) bin+=String.fromCharCode.apply(null,b.subarray(i,i+8192)); return btoa(bin); }""")
                            dest.write_bytes(base64.b64decode(b64)); sp.close()
                            print('downloaded', roll, dest.stat().st_size, flush=True)
                        except Exception as e: print(year, roll, 'download failed:', str(e)[:160])
                        page.wait_for_timeout(700)
                    else: withheld = True
                ok = dest.exists() and dest.stat().st_size > 5000
                all_rows.append(dict(year=year, rollNumber=roll, candidateName=name, fatherName=father, gender=gender, academicSession='1447ھ2026ء', affiliationNumber='01224', program=program, slipUrl=(f'/slips-2026/{dest.name}' if ok else None)))
            print(year, 'page', page_no, 'total', len(seen), '/', expected, flush=True)
            (ROOT / 'scripts/wafaq_2026_progress.json').write_text(json.dumps(all_rows, ensure_ascii=False, indent=1))
            if len(seen) >= expected: break
            nxt = page.locator("button:has-text('Next'), a:has-text('Next')")
            if not nxt.count() or not nxt.first.is_enabled() or new == 0: break
            nxt.first.click(); page.wait_for_timeout(4000)
        ctx.close()
    ready = sum(1 for r in all_rows if r['slipUrl'])
    print('COUNTS 2026', len(all_rows), 'READY', ready, 'WITHHELD', len(all_rows)-ready)
    if len(all_rows) != 366:
        print('Counts mismatch - NOT publishing.'); return 2
    ts = ('import { wafaqGazette2027 } from "./wafaqGazette2027";\n'
          'export type WafaqCandidate = { year: number; rollNumber: string; candidateName: string; fatherName: string; gender: string; academicSession: string; affiliationNumber: string; program: string; slipUrl: string | null };\n'
          'export const wafaqCandidatesAll: WafaqCandidate[] = [...' + json.dumps(all_rows, ensure_ascii=False, indent=1) + ', ...wafaqGazette2027.map((c) => ({ year: 2027, ...c }))];\n')
    (ROOT / 'frontend/src/data/wafaqGazetteAll.ts').write_text(ts)
    patch_page()
    subprocess.check_call(['git', 'add', 'frontend/public/slips-2026', 'frontend/src/data/wafaqGazetteAll.ts', 'frontend/src/app/roll-number-slips/page.tsx', 'scripts/download_wafaq_slips.py'], cwd=ROOT)
    subprocess.check_call(['git', 'commit', '-m', 'Add Wafaq 2026 roll number slips alongside 2027'], cwd=ROOT)
    subprocess.check_call(['git', 'push'], cwd=ROOT)
    print('PUSHED. Verify https://jamiashererabbani.com/roll-number-slips')
    return 0
if __name__ == '__main__': raise SystemExit(main())
