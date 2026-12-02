"""
Browser checks for bugs that once slipped through:
  1. "Play again" must start a truly new game (no flags, tasks or numbers from the last one)
  2. Re-reading a finished chapter is a sandbox: money made there disappears on return;
     unreached chapters and other paths are locked; "Read the prologue" never moves a game
  3. Remembered envelopes must fit the drawer after a costly event option (no crash)

Usage: python3 tests/ui-regressions.py      (built app served on http://127.0.0.1:8090)
"""
import asyncio, json, sys
from playwright.async_api import async_playwright

BASE = 'http://127.0.0.1:8090'
SHOP = {'customers': 120, 'basket': 21, 'stock': 80, 'reputation': 30, 'cogsPct': 45, 'utilities': 150, 'wages': 0}


def save(**over):
    s = {'started': True, 'passageId': 'ch3-start', 'seed': 4242, 'difficulty': 'normal', 'cash': 500, 'savings': 0, 'invested': 0,
         'stocks': 0, 'crypto': 0, 'paper': 0, 'debt': 0, 'knowledge': 5, 'trust': {'odile': 0, 'teo': 0, 'quill': 0, 'juno': 0},
         'shop': dict(SHOP), 'month': 2, 'monthLog': [{'n': 1, 'profit': 200}, {'n': 2, 'profit': 250}], 'vars': {}, 'flags': {},
         'ledger': [], 'tasks': {}, 'lessons': [], 'visited': [], 'finishedChapters': ['ch0', 'ch1', 'ch2'],
         'pendingRoll': None, 'pendingMonth': None, 'ending': None, 'reread': None}
    s.update(over)
    return s


async def main():
    problems = []
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context(viewport={'width': 390, 'height': 844})
        await ctx.add_init_script("localStorage.setItem('tefter:locale','bg-BG')")
        pg = await ctx.new_page()
        pg.on('pageerror', lambda e: problems.append(f'page error: {e}'))
        get = lambda: pg.evaluate("JSON.parse(localStorage.getItem('tefter:save:v2'))")
        put = lambda s: pg.evaluate("s => localStorage.setItem('tefter:save:v2', s)", json.dumps(s))
        await pg.goto(BASE + '/', wait_until='networkidle')

        # 1. Play again after an ending
        await put(save(passageId='ch7-thrive', ending='thrive', flags={'cafe': True, 'ownerPlan': True, 'fomo': True},
                       tasks={'ch1-budget': {'solved': True, 'attempts': 1, 'revealed': False}}, vars={'ch1-ledger': {'result': 999}},
                       finishedChapters=['ch0', 'ch1', 'ch2', 'ch3', 'ch4', 'ch5', 'ch6', 'ch7']))
        await pg.goto(BASE + '/read', wait_until='networkidle'); await pg.wait_for_timeout(600)
        await pg.locator('.ending__actions .q-btn').first.click(); await pg.wait_for_timeout(600)
        s = await get()
        if s['flags'] or s['tasks'] or 'ch1-ledger' in s['vars'] or s['cash'] != 200 or s['passageId'] != 'ch0-start':
            problems.append(f"play again kept the old game: flags={s['flags']} tasks={list(s['tasks'])} vars={list(s['vars'])} cash={s['cash']} at {s['passageId']}")
        print('1. play again → clean new game:', not any('play again' in x for x in problems))

        # 2. Contents: locks and the re-reading sandbox
        await put(save(vars={'ch1-ledger': {'rent': 900, 'books': 1000, 'utilities': 100, 'result': 200, 'income': 2200}},
                       tasks={'ch1-budget': {'solved': True, 'attempts': 1, 'revealed': False}},
                       visited=['ch1-start', 'ch1-ledger', 'ch1-offer', 'ch1-wants', 'ch1-storm', 'ch1-safe', 'ch1-end']))
        await pg.goto(BASE + '/contents', wait_until='networkidle'); await pg.wait_for_timeout(500)
        rows = {}
        for i in range(await pg.locator('.toc__item').count()):
            item = pg.locator('.toc__item').nth(i)
            name = (await item.locator('.toc__name').inner_text()).strip()
            rows[name] = 'button: ' + (await item.locator('.toc__btn').inner_text()).split('\n')[-1] if await item.locator('.toc__btn').count() else 'locked'
        print('2. contents:', rows)
        if rows.get('Първата сделка') != 'locked' or rows.get('Кафенето') != 'locked':
            problems.append(f'unreached chapters are not locked: {rows}')
        await pg.locator('.toc__item', has_text='Тефтерът на дядо').locator('.toc__btn').click(); await pg.wait_for_timeout(600)
        if not await pg.locator('.reread').count():
            problems.append('no re-reading banner')
        await pg.locator('.choice').first.click(); await pg.wait_for_timeout(400)          # open the ledger
        await pg.locator('.choice').first.click(); await pg.wait_for_timeout(400)          # task already solved → the offer
        await pg.locator('.choice').first.click(); await pg.wait_for_timeout(900)          # sell the book: +300
        if await pg.locator('.change-dialog .sheet__btn').count():
            await pg.locator('.change-dialog .sheet__btn').click(); await pg.wait_for_timeout(300)
        during = (await get())['cash']
        await pg.locator('.reread .q-btn').click(); await pg.wait_for_timeout(600)
        s = await get()
        print(f'   re-read chapter 1, sold the book: cash {during} in the sandbox → {s["cash"]} back in the game, at {s["passageId"]}')
        if during != 800 or s['cash'] != 500 or s['passageId'] != 'ch3-start' or s.get('reread'):
            problems.append(f're-reading leaked into the game: sandbox {during}, game {s["cash"]} at {s["passageId"]}')
        # About → read the prologue during a game: a sandbox, not a jump
        await pg.goto(BASE + '/about', wait_until='networkidle'); await pg.wait_for_timeout(400)
        await pg.locator('.essay__actions .q-btn', has_text='пролога').click(); await pg.wait_for_timeout(600)
        s = await get()
        ok = s['passageId'] == 'ch0-start' and s.get('reread') and s['reread']['returnTo'] == 'ch3-start'
        await pg.locator('.reread .q-btn').click(); await pg.wait_for_timeout(500)
        s2 = await get()
        print(f'   "read the prologue" mid-game: sandbox {bool(ok)}, back at {s2["passageId"]}')
        if not ok or s2['passageId'] != 'ch3-start':
            problems.append('reading the prologue moved the game')

        # 3. Remembered envelopes after a costly event option
        await pg.evaluate("localStorage.setItem('tefter:envelopes', JSON.stringify({ savings: 0.5, restock: 0.5 }))")
        report = {'n': 3, 'revenue': 2268, 'cogs': 1020, 'rent': 900, 'utilities': 150, 'wages': 0, 'fixed': 1050, 'debtPaid': 0, 'profit': 198}
        await put(save(cash=300, pendingMonth={'nextChapterId': 'ch4', 'report': report, 'eventId': 'bookFair', 'step': 'event', 'optionIndex': None},
                       monthLog=[{'n': 1, 'profit': 200}, {'n': 2, 'profit': 250}, dict(report, eventId='bookFair')], month=3))
        await pg.goto(BASE + '/read', wait_until='networkidle'); await pg.wait_for_timeout(600)
        await pg.locator('.event__option').first.click(); await pg.wait_for_timeout(400)   # rent a stand: −150
        await pg.locator('.month__btn').last.click(); await pg.wait_for_timeout(400)       # to the envelopes
        await pg.locator('.envelopes .month__btn').click(); await pg.wait_for_timeout(800)
        s = await get()
        print(f'3. envelopes after a −150 € event: month closed {s["pendingMonth"] is None}, savings {s["savings"]}, cash {s["cash"]}')
        if s['pendingMonth'] is not None or s['cash'] < 0:
            problems.append('the month could not be closed with remembered envelopes')

        await b.close()
    if problems:
        print('\n'.join(problems)); sys.exit(1)
    print('no problems')

asyncio.run(main())
