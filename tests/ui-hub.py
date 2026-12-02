"""
Game Book Hub: does the book report to the hub what the parent's report,
the endings collection and the certificate need? The hub is faked in the
browser (a subscribed reader); nothing goes over the network.

  chapter  — the first page of a chapter reached
  task     — a task finished: solved (true) or the solution shown (false)
  ending   — an ending found
  complete — the book finished, with a 0–100 score

Re-reading a chapter must report nothing.

Usage: python3 tests/ui-hub.py      (built app served on http://127.0.0.1:8090)
"""
import asyncio, base64, json, sys, time
from playwright.async_api import async_playwright

BASE = 'http://127.0.0.1:8090'
HUB = 'https://cnuswftyjhnbghkxkqup.supabase.co/functions/v1/gbh-api'
b64 = lambda d: base64.urlsafe_b64encode(json.dumps(d).encode()).decode().rstrip('=')
TOKEN = f"{b64({'alg': 'none'})}.{b64({'exp': int(time.time()) + 3600, 'book': 'tefter'})}.x"
SHOP = {'customers': 130, 'basket': 22, 'stock': 70, 'reputation': 40, 'cogsPct': 45, 'utilities': 150, 'wages': 0}
MONTHS = [{'n': i, 'profit': p} for i, p in enumerate([210, 240, 260, 230, 280, 300], 1)]


async def main():
    calls, problems = [], []
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context(viewport={'width': 390, 'height': 844})
        await ctx.add_init_script("localStorage.setItem('tefter:locale','bg-BG'); localStorage.setItem('tefter:onboarded','1')")

        async def hub(route):
            body = json.loads(route.request.post_data or '{}')
            calls.append(body)
            reply = {'me': {'subscriber': True, 'cloud': False, 'profile': {'id': 'p1'}},
                     'ending': {'found': 1, 'total': 6, 'new': True}, 'complete': {'id': 'c1'}}.get(body.get('action'), {})
            await route.fulfill(status=200, content_type='application/json', body=json.dumps(reply))
        await ctx.route(HUB, hub)
        pg = await ctx.new_page()
        pg.on('pageerror', lambda e: problems.append(f'page error: {e}'))
        await pg.goto(f'{BASE}/?gbh_api={TOKEN}', wait_until='networkidle'); await pg.wait_for_timeout(500)
        if not any(c.get('action') == 'me' for c in calls):
            problems.append('the book did not connect to the hub')

        # the last chapter, from its first page to an ending
        save = {'started': True, 'passageId': 'ch6-end', 'seed': 77, 'difficulty': 'normal', 'cash': 3200, 'savings': 900, 'invested': 600,
                'stocks': 0, 'crypto': 0, 'paper': 2400, 'debt': 0, 'knowledge': 20, 'trust': {'odile': 3, 'teo': 2, 'quill': 0, 'juno': 0},
                'shop': SHOP, 'month': 6, 'monthLog': MONTHS, 'vars': {'ch4-plan': {'account': 2500}}, 'flags': {'routeTrader': True, 'emergencyFund': True},
                'ledger': [], 'tasks': {}, 'lessons': [], 'visited': ['ch6-end'], 'finishedChapters': ['ch0', 'ch1', 'ch2', 'ch3', 'ch4', 'ch5t', 'ch6'],
                'pendingRoll': None, 'pendingMonth': None, 'ending': None, 'reread': None}
        await pg.evaluate("s => localStorage.setItem('tefter:save:v2', s)", json.dumps(save))
        await pg.goto(BASE + '/read', wait_until='networkidle'); await pg.wait_for_timeout(500)
        await pg.locator('.chapter-end__btn').click(); await pg.wait_for_timeout(600)           # → chapter 7
        get = lambda: pg.evaluate("JSON.parse(localStorage.getItem('tefter:save:v2'))")
        keys = {'ch7-report': 'avg', 'ch7-tax': 'tax', 'ch7-offer': 'saving', 'ch7-journal': 'ret'}
        for step in range(20):
            if await pg.locator('.change-dialog .sheet').count():
                await pg.wait_for_timeout(500)
                await pg.locator('.change-dialog .sheet__btn').click()
                await pg.locator('.change-dialog .sheet').wait_for(state='detached'); continue
            if await pg.locator('.ending__title').count():
                break
            s = await get()
            pid = s['passageId']
            if await pg.locator('.task form').count():
                if pid == 'ch7-offer':                                                    # one task: let the solution be shown
                    for _ in range(3):
                        await pg.fill('.task input', '1'); await pg.locator('.task__check').click(); await pg.wait_for_timeout(250)
                else:
                    await pg.fill('.task input', str(s['vars'][pid][keys[pid]]).replace('.', ','))
                    await pg.locator('.task__check').click(); await pg.wait_for_timeout(300)
            await pg.locator('.choice:not(:disabled)').first.click(); await pg.wait_for_timeout(600)
        ending = (await pg.locator('.ending__title').inner_text()).split('\n')[-1] if await pg.locator('.ending__title').count() else None
        await pg.wait_for_timeout(800)
        events = [e for c in calls if c.get('action') == 'track' for e in c.get('events', [])]
        sent = {
            'chapters': [e['ref'] for e in events if e['kind'] == 'chapter'],
            'tasks': {e['ref']: e['correct'] for e in events if e['kind'] == 'task'},
            'endings': [c['id'] for c in calls if c.get('action') == 'ending'],
            'complete': [c.get('score') for c in calls if c.get('action') == 'complete'],
        }
        print('ending reached:', ending)
        print('sent to the hub:', sent)
        if sent['chapters'] != ['ch7']: problems.append(f"chapters: {sent['chapters']}")
        if sent['tasks'] != {'ch7-average': True, 'ch7-profit-tax': True, 'ch7-saving': False, 'ch7-return': True}: problems.append(f"tasks: {sent['tasks']}")
        if len(sent['endings']) != 1 or len(sent['complete']) != 1: problems.append('ending/complete not sent exactly once')
        if sent['complete'] and sent['complete'][0] != 75: problems.append(f"score {sent['complete'][0]} (expected 75: three right, one shown)")

        # re-reading a chapter reports nothing
        before = len(calls)
        await pg.goto(BASE + '/contents', wait_until='networkidle'); await pg.wait_for_timeout(400)
        await pg.locator('.toc__item', has_text='Тефтерът на дядо').locator('.toc__btn').click(); await pg.wait_for_timeout(600)
        await pg.locator('.choice').first.click(); await pg.wait_for_timeout(500)
        await pg.evaluate("window.dispatchEvent(new Event('pagehide'))"); await pg.wait_for_timeout(500)
        tracked = [e for c in calls[before:] if c.get('action') == 'track' for e in c.get('events', []) if e['kind'] != 'heartbeat']
        print('re-reading sent:', tracked or 'nothing')
        if tracked: problems.append(f're-reading reported {tracked}')
        await b.close()
    if problems:
        print('\n'.join(problems)); sys.exit(1)
    print('no problems')

asyncio.run(main())
