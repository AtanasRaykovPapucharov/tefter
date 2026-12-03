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
        await ctx.add_init_script("localStorage.setItem('tefter:locale','bg-BG'); localStorage.setItem('tefter:onboarded','1')")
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

        # 4. First steps: a brand-new reader sees three notes once; the thing each points at glows
        fresh = await b.new_context(viewport={'width': 390, 'height': 844})
        await fresh.add_init_script("localStorage.setItem('tefter:locale','bg-BG')")
        np = await fresh.new_page()
        np.on('pageerror', lambda e: problems.append(f'page error: {e}'))
        await np.goto(BASE + '/', wait_until='networkidle'); await np.wait_for_timeout(300)
        await np.locator('.cover__btn').click(); await np.wait_for_timeout(900)
        lit = []
        for i in range(3):
            if not await np.locator('.coach').count():
                problems.append(f'first steps: note {i + 1} missing'); break
            lit.append(await np.evaluate("document.querySelector('.coach-ring')?.className.split(' ')[0] || null"))
            await np.locator('.coach__next').click(); await np.wait_for_timeout(600)
        gone = await np.locator('.coach').count() == 0 and await np.evaluate("!document.querySelector('.coach-ring')")
        await np.reload(wait_until='networkidle'); await np.wait_for_timeout(600)
        once = await np.locator('.coach').count() == 0
        print(f'4. first steps: lit {lit}, closed {gone}, shown once {once}')
        if lit != ['cash-chip', 'months', 'choices'] or not gone or not once:
            problems.append('first steps are wrong')
        await fresh.close()

        # 5. The money questions: before the book from the cover, after it on the last page
        qc = await b.new_context(viewport={'width': 390, 'height': 844})
        await qc.add_init_script("localStorage.setItem('tefter:locale','bg-BG'); localStorage.setItem('tefter:onboarded','1')")
        qp = await qc.new_page()
        qp.on('pageerror', lambda e: problems.append(f'page error: {e}'))
        await qp.goto(BASE + '/', wait_until='networkidle'); await qp.wait_for_timeout(300)
        await qp.locator('.cover__quiz').click(); await qp.wait_for_timeout(400)
        for i in range(7):
            await qp.locator('.quiz__opt').first.click(); await qp.wait_for_timeout(300)
        hidden = await qp.locator('.quiz__review').count() == 0  # answers stay hidden before the book
        await qp.locator('.quiz__done').click(); await qp.wait_for_timeout(900)
        s = json.loads(await qp.evaluate("localStorage.getItem('tefter:save:v2')"))
        pre = (s.get('quiz') or {}).get('pre')
        on_read = qp.url.endswith('/read')
        # jump to the last page and answer the same questions again, all right this time
        s.update(passageId='ch7-thrive', ending='thrive')
        await qp.evaluate("s => localStorage.setItem('tefter:save:v2', s)", json.dumps(s))
        await qp.reload(wait_until='networkidle'); await qp.wait_for_timeout(900)
        await qp.locator('.ending__quiz .q-btn').click(); await qp.wait_for_timeout(400)
        for right in [1, 2, 1, 2, 1, 1, 1]:
            await qp.locator('.quiz__opt').nth(right).click(); await qp.wait_for_timeout(300)
        shown = await qp.locator('.quiz__review li').count()
        await qp.locator('.quiz__done').click(); await qp.wait_for_timeout(500)
        line = (await qp.locator('.ending__quiz p').inner_text()).strip()
        post = (json.loads(await qp.evaluate("localStorage.getItem('tefter:save:v2')")).get('quiz') or {}).get('post')
        print(f'5. money questions: before {pre and pre["score"]}/7 (answers hidden {hidden}, then reading {on_read}); after {post and post["score"]}/7, {shown} answers explained; "{line}"')
        if not pre or not hidden or not on_read or not post or post['score'] != 7 or shown != 7 or '7 от 7' not in line:
            problems.append('money questions are wrong')
        await qc.close()

        # 6. Reading settings: bigger text and a sans font stay after a reload
        rc = await b.new_context(viewport={'width': 390, 'height': 844}, accept_downloads=True)
        await rc.add_init_script("localStorage.setItem('tefter:locale','bg-BG'); localStorage.setItem('tefter:onboarded','1')")
        rp = await rc.new_page()
        rp.on('pageerror', lambda e: problems.append(f'page error: {e}'))
        await rp.goto(BASE + '/', wait_until='networkidle'); await rp.locator('.cover__btn').click(); await rp.wait_for_timeout(900)
        await rp.locator('.pc__aa').click(); await rp.wait_for_timeout(400)
        await rp.locator('.pc__size .q-btn').nth(1).click(); await rp.wait_for_timeout(150)
        await rp.locator('.pc__toggle').nth(1).click()  # airy, sans, ...; await rp.wait_for_timeout(150)
        await rp.keyboard.press('Escape')
        await rp.reload(wait_until='networkidle'); await rp.wait_for_timeout(600)
        size, sans = await rp.evaluate("[document.documentElement.style.fontSize, document.documentElement.classList.contains('read-sans')]")
        font = await rp.evaluate("getComputedStyle(document.querySelector('.page__text')).fontFamily")
        print(f'6. reading settings after reload: size {size}, sans {sans}, page font {font.split(",")[0]}')
        if size != '115%' or not sans or 'Sans' not in font:
            problems.append('reading settings are wrong')

        # 7. Share the ending: a 1080×1350 picture (saved, since a desktop browser can't share files)
        s = json.loads(await rp.evaluate("localStorage.getItem('tefter:save:v2')"))
        s.update(passageId='ch7-thrive', ending='thrive')
        await rp.evaluate("s => localStorage.setItem('tefter:save:v2', s)", json.dumps(s))
        await rp.reload(wait_until='networkidle'); await rp.wait_for_timeout(900)
        async with rp.expect_download() as dl:
            await rp.locator('.ending__share').click()
        path = await (await dl.value).path()
        import struct
        with open(path, 'rb') as f:
            head = f.read(24)
        w, h = struct.unpack('>II', head[16:24])
        print(f'7. share card: {w}×{h} png {head[:4] == bytes([0x89, 0x50, 0x4E, 0x47])}')
        if (w, h) != (1080, 1350):
            problems.append('share card is wrong')

        # 8. Offline: once opened, the book still opens without a network
        await rp.goto(BASE + '/', wait_until='networkidle')
        await rp.evaluate("navigator.serviceWorker.ready.then(() => true)")
        await rp.reload(wait_until='networkidle'); await rp.wait_for_timeout(500)  # the worker now controls the page
        await rc.set_offline(True)
        try:
            await rp.goto(BASE + '/contents', wait_until='load'); await rp.wait_for_timeout(900)
            offline_ok = await rp.locator('.q-page').count() > 0
        except Exception as e:
            offline_ok = False
        await rc.set_offline(False)
        print(f'8. offline reload of another page: {offline_ok}')
        if not offline_ok:
            problems.append('offline does not work')
        await rc.close()

        # 9. The light page: from the sun button in the header, Quasar in light mode too, kept after a reload
        lc = await b.new_context(viewport={'width': 390, 'height': 844})
        await lc.add_init_script("localStorage.setItem('tefter:locale','bg-BG'); localStorage.setItem('tefter:onboarded','1')")
        lp = await lc.new_page()
        lp.on('pageerror', lambda e: problems.append(f'page error: {e}'))
        await lp.goto(BASE + '/', wait_until='networkidle'); await lp.locator('.cover__btn').click(); await lp.wait_for_timeout(900)
        await lp.locator('.theme-toggle').click(); await lp.wait_for_timeout(300)
        await lp.reload(wait_until='networkidle'); await lp.wait_for_timeout(600)
        light, qlight, bg = await lp.evaluate("[document.documentElement.classList.contains('theme-paper'), document.body.classList.contains('body--light'), getComputedStyle(document.body).backgroundColor]")
        print(f'9. light page after reload: {light}, Quasar light {qlight}, page {bg}')
        if not light or not qlight or bg != 'rgb(242, 235, 219)':
            problems.append('light page is wrong')
        await lc.close()

        await b.close()
    if problems:
        print('\n'.join(problems)); sys.exit(1)
    print('no problems')

asyncio.run(main())
