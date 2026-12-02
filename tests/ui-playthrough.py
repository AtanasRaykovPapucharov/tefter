"""
Strict browser playthrough of the built app (dist/spa served on BASE).

Checks what the reader actually sees, at every step:
  - no unfilled {placeholders}, no "NaN", no "undefined" on the page
  - every task accepts its correct answer (computed from the game's own
    numbers saved in localStorage) and the UI says it's correct
  - all money in the save stays a real number
  - reloading while the die is on screen keeps the die and doesn't charge twice

Usage: python3 tests/ui-playthrough.py <lang bg-BG|en-US> <route 0|1|2> <level easy|normal> [alt]
Needs: pip install playwright && playwright install chromium; a static server on BASE.
"""
import asyncio, json, math, re, sys
from playwright.async_api import async_playwright

BASE = 'http://127.0.0.1:8090'
LANG = sys.argv[1] if len(sys.argv) > 1 else 'bg-BG'
ROUTE = int(sys.argv[2]) if len(sys.argv) > 2 else 1
LEVEL = sys.argv[3] if len(sys.argv) > 3 else 'normal'
ALT = len(sys.argv) > 4 and sys.argv[4] == 'alt'   # always take the last choice: loans, gambles, the scheme

# Which saved variable holds each task's answer
ANSWER_KEY = {
    'ch1-ledger': 'result', 'ch2-start': 'result', 'ch2-72': 'years', 'ch3-start': 'pct', 'ch3-real': 'real', 'ch3-bonds': 'income', 'ch7-offer': 'saving',
    'ch4-plan': 'units', 'ch5-start': 'pe', 'ch5-basket': 'split', 'ch5-fees': 'gap', 'ch5t-start': 'ev',
    'ch5e-start': 'cups', 'ch6-start': 'annual', 'ch6-crypto': 'drop', 'ch7-report': 'avg', 'ch7-journal': 'ret', 'ch7-basket': 'pay', 'ch7-counter': 'profit', 'ch3-vat': 'vat', 'ch6-payslip': 'net', 'ch7-tax': 'tax',
}
FIXED = {'ch1-loan': 60}
CORRECT = re.compile(r'Вярно|Correct')
BAD = re.compile(r'\{\w+\}|NaN|undefined')
MONEY = ['cash', 'savings', 'invested', 'stocks', 'paper', 'debt', 'knowledge']


def fmt(v):
    s = ('%.2f' % v).rstrip('0').rstrip('.')
    return s.replace('.', ',') if LANG == 'bg-BG' else s


async def main():
    problems = []
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context(viewport={'width': 390, 'height': 844})
        await ctx.add_init_script(f"if(!localStorage.getItem('tefter:locale'))localStorage.setItem('tefter:locale','{LANG}'); localStorage.setItem('tefter:onboarded','1')")
        pg = await ctx.new_page()
        pg.on('pageerror', lambda e: problems.append(f'page error: {e}'))

        async def save():
            return json.loads(await pg.evaluate("localStorage.getItem('tefter:save:v2') || '{}'"))

        async def check_page(where):
            text = await pg.locator('.q-page').inner_text()
            m = BAD.search(text)
            if m:
                line = next((l for l in text.split('\n') if m.group(0) in l), '')
                problems.append(f'{where}: "{m.group(0)}" on screen → {line[:120]}')
            s = await save()
            for k in MONEY:
                v = s.get(k)
                if v is not None and not (isinstance(v, (int, float)) and math.isfinite(v)):
                    problems.append(f'{where}: {k} = {v!r}')

        await pg.goto(BASE + '/', wait_until='networkidle')
        await pg.wait_for_timeout(600)
        await pg.locator(f'.level__opt:has(input[value="{LEVEL}"])').click()
        await pg.locator('.cover__btn').first.click()
        await pg.wait_for_timeout(800)

        solved, reloaded, ending, dialogs = [], False, None, 0
        for step in range(400):
            # the animated change dialog: check its text, then continue
            if await pg.locator('.change-dialog .sheet').count():
                await pg.wait_for_timeout(1000)  # let the numbers finish counting
                dtext = await pg.locator('.change-dialog .sheet').inner_text()
                m = BAD.search(dtext)
                if m:
                    problems.append(f'change dialog: "{m.group(0)}" → {dtext[:120]!r}')
                if not re.search(r'[+−-]\s?\d|[+−-]€', dtext):
                    problems.append(f'change dialog shows no change: {dtext[:80]!r}')
                dialogs += 1
                await pg.locator('.change-dialog .sheet__btn').click(); await pg.wait_for_timeout(400)
                continue
            s = await save()
            pid = s.get('passageId')
            await check_page(f'step {step} ({pid})')
            if await pg.locator('.ending__title').count():
                ending = (await pg.locator('.ending__title').inner_text()).split('\n')[-1]
                break
            if await pg.locator('.month').count():
                if await pg.locator('.event__option').count():
                    await pg.locator('.event__option').last.click(); await pg.wait_for_timeout(300)
                    await check_page(f'month event ({pid})')
                if await pg.locator('.envelopes').count():
                    plus = pg.locator('.envelope').first.locator('button').nth(1)
                    for _ in range(4):
                        if await plus.is_enabled(): await plus.click()
                    await pg.locator('.envelopes .month__btn').click(); await pg.wait_for_timeout(600)
                    continue
                await pg.locator('.month__btn').last.click(); await pg.wait_for_timeout(400)
                continue
            if await pg.locator('.task form').count():
                vars_ = (s.get('vars') or {}).get(pid, {})
                ans = FIXED.get(pid, vars_.get(ANSWER_KEY.get(pid, ''), None))
                if ans is None:
                    problems.append(f'{pid}: no answer found in saved variables {list(vars_)}')
                else:
                    await pg.fill('.task input', fmt(ans))
                    await pg.locator('.task__check').click(); await pg.wait_for_timeout(300)
                    fb = await pg.locator('.task__feedback').inner_text()
                    if not CORRECT.search(fb):
                        problems.append(f'{pid}: correct answer {fmt(ans)} was rejected: {fb.splitlines()[0]}')
                    else:
                        solved.append(pid)
                await check_page(f'after task {pid}')
            if await pg.locator('.die-box').count():
                if not reloaded:
                    before = (await save()).get('cash')
                    await pg.reload(wait_until='networkidle'); await pg.wait_for_timeout(900)
                    after = (await save()).get('cash')
                    if not await pg.locator('.die-box').count():
                        problems.append(f'{pid}: the die disappeared after a reload')
                    if before != after:
                        problems.append(f'{pid}: cash changed across reload {before} → {after}')
                    reloaded = True
                await pg.locator('.die-box__btn').click(); await pg.wait_for_timeout(1100)
                await check_page(f'die result ({pid})')
                await pg.locator('.die-box__btn').click(); await pg.wait_for_timeout(500)
                continue
            if await pg.locator('.chapter-end__btn').count():
                await pg.locator('.chapter-end__btn').click(); await pg.wait_for_timeout(600)
                continue
            enabled = pg.locator('.choice:not(:disabled)')
            n = await enabled.count()
            if not n:
                problems.append(f'stuck at {pid}'); break
            if ALT:
                pick = {'ch4-path': ROUTE, 'ch1-wants': 0, 'ch5-choice': 2, 'ch6-choice': 1, 'ch5t-test': 1}.get(pid, n - 1)
            else:
                pick = {'ch4-path': ROUTE, 'ch1-wants': 1, 'ch5-choice': 0, 'ch6-choice': 0}.get(pid, n - 1 if step % 3 == 0 else 0)
            await enabled.nth(min(pick, n - 1)).click(); await pg.wait_for_timeout(450)

        # the ledger, glossary and report must be clean too
        for path in ['/glossary', '/report', '/contents']:
            await pg.goto(BASE + path, wait_until='networkidle'); await pg.wait_for_timeout(500)
            await check_page(path)
        await b.close()

    tag = f'{LANG} route {ROUTE} {LEVEL}'
    if dialogs < 5:
        problems.append(f'only {dialogs} change dialogs appeared')
    print(f'{tag}: ending = {ending}; tasks solved with the correct answer: {len(solved)} ({", ".join(solved)}); reload during die checked: {reloaded}; change dialogs: {dialogs}')
    if problems:
        print('\n'.join(dict.fromkeys(problems)))
        sys.exit(1)
    print('  no problems')

asyncio.run(main())
