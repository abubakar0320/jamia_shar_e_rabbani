#!/usr/bin/env python3
"""Download ALL Wafaq slips 2024-2027. Password via getpass (hidden)."""
import getpass, json, re, subprocess, sys
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]
EXPECTED = {2024: 207, 2025: 212, 2026: 366, 2027: 221}
try:
    from playwright.sync_api import sync_playwright
except ImportError:
    subprocess.check_call([sys.executable, '-m', 'pip', 'install', '-q', 'playwright'])
    subprocess.check_call([sys.executable, '-m', 'playwright', 'install', '--with-deps', 'chromium'])
    from playwright.sync_api import sync_playwright

def rows_data(page):
    return page.evaluate("""() => {
      let trs=[...document.querySelectorAll('tbody tr')];
      if(!trs.length) trs=[...document.querySelectorAll('table tr')];
      if(!trs.length) trs=[...document.querySelectorAll('[role=row]')];
      return trs.map(tr=>[...tr.querySelectorAll('td,th,[role=cell],[role=gridcell]')].map(td=>td.innerText.trim()));
    }""")

def patch_page():
    p = ROOT / 'frontend/src/app/roll-number-slips/page.tsx'
    s = p.read_text()
    if 'selectedYear' in s: return
    s = re.sub(r"import \{ wafaqGazette2027 \} from '[^']+';", "import { wafaqCandidatesAll } from '@/data/wafaqGazetteAll';", s)
    s = s.replace('const [search, setSearch] = useState(\'\');', "const [search, setSearch] = useState('');\n  const [selectedYear, setSelectedYear] = useState(2027);\n  const wafaqGazette2027 = wafaqCandidatesAll.filter((c) => c.year === selectedYear);")
    s = s.replace('}, []);', '}, [selectedYear]);')
    s = s.replace('2027ء', '{selectedYear}ء')
    year_ui = """{/* Year Selection */}
        <div className="flex flex-wrap gap-2 justify-center mb-6" dir="ltr">
          {[2024, 2025, 2026, 2027].filter((y) => wafaqCandidatesAll.some((c) => c.year === y)).map((y) => (
            <button key={y} onClick={() => { setSelectedYear(y); setSelectedClass(null); setSelectedGender(null); setSearch(''); }} className={selectedYear === y ? 'px-5 py-2 rounded-full bg-emerald-700 text-white font-bold' : 'px-5 py-2 rounded-full bg-white border border-emerald-700 text-emerald-800 font-bold'}>{y}</button>
          ))}
        </div>
        """
    s = s.replace('{/* Class Selection', year_ui + '{/* Class Selection', 1)
    p.write_text(s); print('Page patched with year filter.')

def main():
    user = input('Wafaq affiliation / username [01224]: ').strip() or '01224'
    pw = getpass.getpass('Wafaq password (hidden, not saved): ')
    all_rows, api_log = [], []
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=False, args=['--no-sandbox'])
        page = browser.new_context(accept_downloads=True).new_page()
        page.on('response', lambda r: api_log.append(f'{r.status} {r.url}') if 'wafaq' in r.url else None)
        page.goto('https://portal.wafaq.edu.pk/', wait_until='domcontentloaded', timeout=120000)
        for _ in range(60):
            if page.locator("input[type='password']").count() or 'gazette' in page.url: break
            page.wait_for_timeout(3000)
        print('Login page:', page.url, page.title())
        if page.locator("input[type='password']").count():
            txt = page.locator("input:not([type='password']):not([type='hidden']):not([type='checkbox'])")
            if txt.count(): txt.first.fill(user)
            page.locator("input[type='password']").first.fill(pw); pw = ''
            btn = page.locator("button[type='submit'], input[type='submit'], button:has-text('Login'), button:has-text('Sign')")
            (btn.first if btn.count() else page.locator('button').last).click()
            page.wait_for_timeout(8000)
        print('After login:', page.url, page.title())
        if page.locator("input[type='password']").count():
            print('LOGIN FAILED - check password and run again.'); return 1
        print('Logged in.')
        for year, expected in EXPECTED.items():
            page.goto(f'https://portal.wafaq.edu.pk/gazette/list?year={year}', wait_until='domcontentloaded', timeout=120000)
            for _ in range(20):
                page.wait_for_timeout(3000)
                if len(rows_data(page)) > 1: break
            print(year, 'url', page.url, 'title', page.title(), 'rows', len(rows_data(page)))
            try:
                body = page.locator('body').inner_text(timeout=5000)
                print(year, 'body start:', ' '.join(body.split())[:400])
                (ROOT / 'scripts' / f'debug_{year}.txt').write_text(body)
                (ROOT / 'scripts' / f'debug_{year}.html').write_text(page.content())
            except Exception as e: print('debug dump failed', e)
            for sel in page.locator('select').all():
                try:
                    opts = [o.strip() for o in sel.locator('option').all_inner_texts()]
                    big = [o for o in opts if o in ('100', '50')]
                    if big: sel.select_option(label=big[0]); page.wait_for_timeout(4000)
                except Exception: pass
            outdir = ROOT / 'frontend' / 'public' / f'slips-{year}'
            outdir.mkdir(parents=True, exist_ok=True)
            seen, page_no = set(), 0
            while True:
                page_no += 1; page.wait_for_timeout(2000)
                data = rows_data(page)
                trs = page.locator('tbody tr')
                if not trs.count(): trs = page.locator('table tr')
                new = 0
                for i, cells in enumerate(data):
                    m = re.search(r'\b(\d+-\d+|\d{5,})\b', ' '.join(cells))
                    if not m or m.group(1) in seen: continue
                    roll = m.group(1); seen.add(roll); new += 1
                    c = [x for x in cells if x]
                    name = c[2] if len(c) > 2 else ''
                    father = c[3] if len(c) > 3 else ''
                    program_raw = c[4] if len(c) > 4 else ''
                    status = c[6] if len(c) > 6 else ''
                    gender = 'طالبات' if 'طالبات' in program_raw else 'طلبہ'
                    program = re.sub(r'\s+', ' ', re.sub(r'درجہ|سال|\(طالبات\)|\(طلبہ\)', '', program_raw)).strip()
                    dest = outdir / f'{roll}.pdf'
                    alt = list(outdir.glob(f'*-{roll}.pdf')) + list(outdir.glob(f'{roll.split("-")[-1]}.pdf'))
                    if alt and alt[0].stat().st_size > 5000: dest = alt[0]
                    withheld = 'تصویر' in status or 'withheld' in status.lower()
                    if not (dest.exists() and dest.stat().st_size > 5000) and i < trs.count():
                        btns = trs.nth(i).locator('button'); slip_btn = None
                        for j in range(btns.count()):
                            b = btns.nth(j)
                            label = (b.inner_text() + ' ' + (b.get_attribute('title') or '')).lower()
                            if any(k in label for k in ('slip', 'download')): slip_btn = b
                        if slip_btn is None and btns.count(): slip_btn = btns.last
                        if slip_btn is not None and slip_btn.is_enabled() and not withheld:
                            try:
                                with page.expect_download(timeout=30000) as dl: slip_btn.click()
                                dl.value.save_as(str(dest))
                            except Exception as e: print(year, roll, 'download failed:', str(e)[:120])
                            page.wait_for_timeout(700)
                        else: withheld = True
                    ok = dest.exists() and dest.stat().st_size > 5000
                    all_rows.append(dict(year=year, rollNumber=roll, candidateName=name, fatherName=father, gender=gender, academicSession=f'{year}ء', affiliationNumber='01224', program=program, slipUrl=(f'/slips-{year}/{dest.name}' if ok else None)))
                print(year, 'page', page_no, 'total', len(seen), '/', expected, flush=True)
                if len(seen) >= expected: break
                nxt = page.locator("button:has-text('Next'), a:has-text('Next')")
                if not nxt.count() or not nxt.first.is_enabled() or new == 0: break
                nxt.first.click(); page.wait_for_timeout(4000)
            print(year, 'collected', len(seen), 'expected', expected)
        browser.close()
    (ROOT / 'scripts' / 'debug_api_log.txt').write_text('\n'.join(api_log[-200:]))
    counts = {y: sum(1 for r in all_rows if r['year'] == y) for y in EXPECTED}
    ready = {y: sum(1 for r in all_rows if r['year'] == y and r['slipUrl']) for y in EXPECTED}
    print('COUNTS', counts); print('SLIPS READY', ready, 'WITHHELD', {y: counts[y]-ready[y] for y in EXPECTED})
    (ROOT / 'scripts' / 'wafaq_all_progress.json').write_text(json.dumps(all_rows, ensure_ascii=False, indent=1))
    if counts != EXPECTED:
        print('Counts mismatch - NOT publishing. See scripts/debug_*.txt'); return 2
    ts = ('// Auto-generated by scripts/download_wafaq_slips.py\n'
          'export type WafaqCandidate = { year: number; rollNumber: string; candidateName: string; fatherName: string; gender: string; academicSession: string; affiliationNumber: string; program: string; slipUrl: string | null };\n'
          'export const wafaqCandidatesAll: WafaqCandidate[] = ' + json.dumps(all_rows, ensure_ascii=False, indent=1) + ';\n')
    (ROOT / 'frontend/src/data/wafaqGazetteAll.ts').write_text(ts)
    patch_page()
    subprocess.check_call(['git', 'add', 'frontend/public', 'frontend/src/data/wafaqGazetteAll.ts', 'frontend/src/app/roll-number-slips/page.tsx', 'scripts/download_wafaq_slips.py'], cwd=ROOT)
    subprocess.check_call(['git', 'commit', '-m', 'Add Wafaq roll number slips 2024-2027 year-wise'], cwd=ROOT)
    subprocess.check_call(['git', 'push'], cwd=ROOT)
    print('PUSHED. Vercel will deploy. Verify https://jamiashererabbani.com/roll-number-slips')
    return 0
if __name__ == '__main__': raise SystemExit(main())
