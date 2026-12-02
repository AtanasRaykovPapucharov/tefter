"""
Phone layout check: does any text stick out of its box or push the page sideways?
Scans every page, the open ledger, every tool, the month end and an ending,
at a given width and system font sizes (phones often use "Large font").

Usage: python3 tests/ui-overflow.py <width> <font %> [<font %> ...]
       python3 tests/ui-overflow.py 320 100 125 150
Needs a static server with the built app on http://127.0.0.1:8090.
"""
import asyncio, json, sys
from playwright.async_api import async_playwright
BASE = 'http://127.0.0.1:8090'
SAVE = {'started': True, 'passageId': 'ch5-start', 'lessons': ['budget','compound','inflation','bonds','peRatio','fundFees','cryptoVolatility'], 'visited': ['ch1-offer','ch2-friend','ch4-start'], 'tasks': {}, 'flags': {},
        'ledger': [{'chapterId':'ch1','text':{'bg':'Продадено първо издание на много дълго заглавие','en':'Sold a first edition'},'changes':[{'account':'cash','amount':300}]}], 'seed': 4, 'difficulty': 'normal', 'cash': 1234.56, 'savings': 400, 'invested': 1000, 'stocks': 600, 'crypto': 800, 'paper': 2000, 'debt': 120, 'knowledge': 12,
        'trust': {'odile': 2, 'teo': 1, 'quill': -1}, 'shop': {'customers': 120, 'basket': 21, 'stock': 80, 'reputation': 30, 'cogsPct': 45, 'utilities': 150, 'wages': 0}, 'month': 4, 'monthLog': [{'n':1,'profit':253}], 'vars': {}, 'finishedChapters': ['ch0','ch1']}
FIND = """() => {
  const vw = window.innerWidth, out = []
  const INTENDED = '.q-tabs__content, .cast__list, .tv-lightweight-charts, canvas'
  const drawer = document.querySelector('.q-drawer')
  const drawerHidden = drawer && drawer.getBoundingClientRect().right <= 1
  for (const el of document.querySelectorAll('body *')) {
    if (el.closest(INTENDED)) continue
    if (drawerHidden && el.closest('.q-drawer')) continue
    const own = [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())
    if (!own) continue
    const r = el.getBoundingClientRect()
    if (!r.width || !r.height) continue
    // nearest ancestor that cuts or scrolls horizontally
    let box = null
    for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
      const s = getComputedStyle(p)
      if (/(auto|scroll|hidden|clip)/.test(s.overflowX)) { box = p; break }
    }
    const right = Math.min(vw, box ? box.getBoundingClientRect().right : vw)
    const left = Math.max(0, box ? box.getBoundingClientRect().left : 0)
    if (r.right > right + 1 || r.left < left - 1) out.push(((el.className && typeof el.className === 'string') ? el.className.split(' ')[0] : el.tagName) + ' +' + Math.round(Math.max(r.right - right, left - r.left)) + 'px: ' + el.textContent.trim().slice(0, 45))
  }
  return { page: document.documentElement.scrollWidth - vw, items: [...new Set(out)].slice(0, 10) }
}"""
async def main(width, scale=100):
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await (await b.new_context(viewport={'width': width, 'height': 740})).new_page()
        await pg.add_init_script("localStorage.setItem('tefter:locale','bg-BG'); localStorage.setItem('tefter:onboarded','1'); document.addEventListener('DOMContentLoaded', () => document.documentElement.style.fontSize = '%d%%')" % scale)
        await pg.goto(BASE + '/', wait_until='networkidle')
        await pg.evaluate("s => localStorage.setItem('tefter:save:v2', s)", json.dumps(SAVE))
        bad = 0
        for path in ['/', '/read', '/contents', '/glossary', '/profile', '/about', '/report']:
            await pg.goto(BASE + path, wait_until='networkidle'); await pg.wait_for_timeout(700)
            r = await pg.evaluate(FIND)
            if r['page'] > 0 or r['items']: bad += 1; print(width, scale, path, r)
        await pg.goto(BASE + '/read', wait_until='networkidle'); await pg.wait_for_timeout(500)
        await pg.locator('.bar__inner .q-btn').first.click() if False else None
        await pg.locator('header button[aria-label]').filter(has_text='receipt_long').first.click(); await pg.wait_for_timeout(600)
        r = await pg.evaluate(FIND)
        if r['items']: bad += 1; print(width, 'ledger', r)
        await pg.keyboard.press('Escape')
        await pg.goto(BASE + '/tools', wait_until='networkidle'); await pg.wait_for_timeout(500)
        n = await pg.locator('.tw .q-tab').count()
        for i in range(n):
            await pg.locator('.tw .q-tab').nth(i).click(); await pg.wait_for_timeout(1500)
            r = await pg.evaluate(FIND)
            if r['page'] > 0 or r['items']: bad += 1; print(width, scale, 'tool', (await pg.locator('.tw .q-tab').nth(i).inner_text()).split('\n')[-1], r)
        # month end, ending, change dialog
        extra = {
          'month end': dict(SAVE, pendingMonth={'nextChapterId': 'ch3', 'report': {'month': 2, 'revenue': 2268, 'cogs': 1020, 'rent': 900, 'utilities': 150, 'wages': 0, 'debtPayment': 0, 'fixed': 1050, 'profit': 198}, 'eventId': 'electricity', 'step': 'report'}),
          'ending': dict(SAVE, passageId='ch7-thrive', ending='thrive', flags={'fomo': True}),
        }
        for name, st in extra.items():
            await pg.evaluate("s => localStorage.setItem('tefter:save:v2', s)", json.dumps(st))
            await pg.goto(BASE + '/read', wait_until='networkidle'); await pg.wait_for_timeout(1500)
            r = await pg.evaluate(FIND)
            if r['page'] > 0 or r['items']: bad += 1; print(width, scale, name, r)
        print(width, f'font {scale}%', 'screens with overflow:', bad)
        await b.close()
w = int(sys.argv[1])
for sc in [int(x) for x in sys.argv[2:]]: asyncio.run(main(w, sc))
