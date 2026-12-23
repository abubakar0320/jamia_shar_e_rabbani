#!/usr/bin/env python3
"""Download ALL Wafaq roll-number slips 2024-2027 and publish year-wise.
Password is read with getpass (hidden): never in chat, never committed, never logged.
Run in Codespace:  python3 scripts/download_wafaq_slips.py
Resumable: existing PDFs are skipped. Commits+pushes only if counts match.
"""
import getpass, json, re, subprocess, sys, time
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
    return page.evaluate("""() => [...document.querySelectorAll('tbody tr')].map(tr =>
      [...tr.querySelectorAll('td')].map(td => td.innerText.trim()))""")

def main():
    user = input('Wafaq affiliation / username [01224]: ').strip() or '01224'
    pw = getpass.getpass('Wafaq password (hidden, not saved): ')
    all_rows = []
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True, args=['--no-sandbox'])
        ctx = browser.new_context(accept_downloads=True)
        page = ctx.new_page()
        page.goto('https://portal.wafaq.edu.pk/', wait_until='domcontentloaded', timeout=120000)
        for _ in range(60):  # wait out Cloudflare check if present
            if page.locator("input[type='password']").count(): break
            if 'gazette' in page.url: break
            page.wait_for_timeout(3000)
        if page.locator("input[type='password']").count():
            txt = page.locator("input:not([type='password']):not([type='hidden']):not([type='checkbox'])")
            if txt.count(): txt.first.fill(user)
            page.locator("input[type='password']").first.fill(pw)
            pw = ''
            btn = page.locator("button[type='submit'], input[type='submit'], button:has-text('Login'), button:has-text('Sign')")
            (btn.first if btn.count() else page.locator('button').last).click()
            page.wait_for_timeout(6000)
        if page.locator("input[type='password']").count():
            print('LOGIN FAILED - check password and run again.'); return 1
        print('Logged in.')
        for year, expected in EXPECTED.items():
            page.goto(f'https://portal.wafaq.edu.pk/gazette/list?year={year}', wait_until='domcontentloaded', timeout=120000)
            page.wait_for_timeout(5000)
            # try larger page size if offered
            for sel in page.locator('select').all():
                try:
                    opts = sel.locator('option').all_inner_texts()
                    big = [o for o in opts if o.strip() in ('100','50')]
                    if big: sel.select_option(label=big[0]); page.wait_for_timeout(3000)
                except Exception: pass
            outdir = ROOT / 'frontend' / 'public' / f'slips-{year}'
            outdir.mkdir(parents=True, exist_ok=True)
            seen, page_no = set(), 0
            while True:
                page_no += 1
                page.wait_for_timeout(2000)
                data = rows_data(page)
                trs = page.locator('tbody tr')
                new = 0
                for i, cells in enumerate(data):
                    flat = ' '.join(cells)
                    m = re.search(r'\b(\d{5,})\b', flat)
                    if not m: continue
                    roll = m.group(1)
                    if roll in seen: continue
                    seen.add(roll); new += 1
                    # cells: [#, roll, name, father, program, session, status, actions] (best effort)
                    c = [x for x in cells if x]
                    name = c[2] if len(c) > 2 else ''
                    father = c[3] if len(c) > 3 else ''
                    program = c[4] if len(c) > 4 else (c[-2] if len(c) > 1 else '')
                    status = c[6] if len(c) > 6 else ''
                    gender = 'طالبہ' if ('طالبات' in program or 'طالبہ' in program) else 'طالب'
                    class_name = re.sub(r'\(طالبات\)|\(طلبہ\)', '', program).strip()
                    dest = outdir / f'{roll}.pdf'
                    withheld = ('تصویر' in status) or ('withheld' in status.lower())
                    if not (dest.exists() and dest.stat().st_size > 5000):
                        btns = trs.nth(i).locator('button')
                        slip_btn = None
                        for j in range(btns.count()):
                            b = btns.nth(j)
                            label = (b.inner_text() + ' ' + (b.get_attribute('title') or '')).lower()
                            if any(k in label for k in ('slip','download','⬇')): slip_btn = b
                        if slip_btn is None and btns.count(): slip_btn = btns.last
                        if slip_btn is not None and slip_btn.is_enabled() and not withheld:
                            try:
                                with page.expect_download(timeout=30000) as dl:
                                    slip_btn.click()
                                dl.value.save_as(str(dest))
                            except Exception as e:
                                print(year, roll, 'download failed:', str(e)[:120])
                            page.wait_for_timeout(700)  # reasonable rate
                        else:
                            withheld = True
                    ok = dest.exists() and dest.stat().st_size > 5000
                    all_rows.append(dict(year=year, rollNumber=roll, name=name, fatherName=father,
                        className=class_name, gender=gender, session=f'{year}ء',
                        slipUrl=(f'/slips-{year}/{roll}.pdf' if ok else None), withheld=(not ok)))
                print(year, 'page', page_no, 'total so far', len(seen), '/', expected, flush=True)
                if len(seen) >= expected: break
                nxt = page.locator("button:has-text('Next'), a:has-text('Next')")
                if not nxt.count() or not nxt.first.is_enabled() or new == 0: break
                nxt.first.click(); page.wait_for_timeout(3000)
            print(year, 'collected', len(seen), 'expected', expected)
        browser.close()
    counts = {y: sum(1 for r in all_rows if r['year'] == y) for y in EXPECTED}
    ready = {y: sum(1 for r in all_rows if r['year'] == y and r['slipUrl']) for y in EXPECTED}
    print('COUNTS', counts); print('SLIPS READY', ready)
    (ROOT / 'scripts' / 'wafaq_all_progress.json').write_text(json.dumps(all_rows, ensure_ascii=False, indent=1))
    if counts != EXPECTED:
        print('Counts do not match expected - NOT publishing. Re-run to resume.'); return 2
    ts = ('// Auto-generated by scripts/download_wafaq_slips.py - do not edit by hand.\n'
          'export type WafaqCandidate = { year: number; rollNumber: string; name: string; fatherName: string; '
          'className: string; gender: string; session: string; slipUrl: string | null; withheld: boolean };\n'
          'export const wafaqCandidatesAll: WafaqCandidate[] = '
          + json.dumps(all_rows, ensure_ascii=False, indent=1) + ';\n')
    (ROOT / 'frontend' / 'src' / 'data' / 'wafaqGazetteAll.ts').write_text(ts)
    subprocess.check_call(['git','add','frontend/public','frontend/src/data/wafaqGazetteAll.ts','scripts/download_wafaq_slips.py'], cwd=ROOT)
    subprocess.check_call(['git','commit','-m','Add Wafaq roll number slips 2024-2027 year-wise'], cwd=ROOT)
    subprocess.check_call(['git','push'], cwd=ROOT)
    print('PUSHED. Vercel will deploy. Verify https://jamiashererabbani.com/roll-number-slips')
    return 0
if __name__ == '__main__':
    raise SystemExit(main())
