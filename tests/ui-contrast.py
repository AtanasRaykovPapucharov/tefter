"""Contrast check: every page, menu, dialog and tools tab, at desktop and phone
width, in the light or dark mode. Flags text below 3:1 against what is really
behind it. Usage: python3 tests/ui-contrast.py [light|dark]"""
import asyncio, json, sys
LIGHT = (sys.argv[1] if len(sys.argv) > 1 else 'light') == 'light'
from playwright.async_api import async_playwright
BASE='http://127.0.0.1:8090'
JS = r"""
() => {
  const parse = (c) => { const m = c.match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(',').map(Number); return [p[0], p[1], p[2], p.length > 3 ? p[3] : 1] }
  const over = (top, under) => { const a = top[3]; return [0,1,2].map(i => top[i]*a + under[i]*(1-a)).concat(1) }
  const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v/12.92 : Math.pow((v+0.055)/1.055, 2.4) }; return 0.2126*f(c[0]) + 0.7152*f(c[1]) + 0.0722*f(c[2]) }
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x,y)+0.05)/(Math.min(x,y)+0.05) }
  const bgOf = (el) => {
    const chain = []; for (let e = el; e; e = e.parentElement) chain.push(e)
    let bg = parse(getComputedStyle(document.body).backgroundColor) || [242,235,219,1]
    for (const e of chain.reverse()) { const c = parse(getComputedStyle(e).backgroundColor); if (c && c[3] > 0) bg = over(c, bg) }
    return bg
  }
  const out = []
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
  const seen = new Set()
  while (walker.nextNode()) {
    const n = walker.currentNode; if (!n.textContent.trim()) continue
    const el = n.parentElement; if (!el || seen.has(el)) continue; seen.add(el)
    if (el.closest('svg, .cover__book, [aria-hidden="true"]')) continue
    const r = el.getBoundingClientRect(); const cs = getComputedStyle(el)
    if (!r.width || !r.height || cs.visibility === 'hidden' || +cs.opacity === 0) continue
    let op = 1; for (let e = el; e; e = e.parentElement) op *= +getComputedStyle(e).opacity
    if (op < 0.2) continue
    const bg = bgOf(el); let fg = parse(cs.color); if (!fg) continue
    fg = over([fg[0],fg[1],fg[2],fg[3]*op], bg)
    const k = ratio(fg, bg)
    if (k < 3) out.push({ k: Math.round(k*100)/100, text: n.textContent.trim().slice(0, 30), cls: (el.className && el.className.baseVal === undefined ? el.className : '').toString().slice(0, 70), tag: el.tagName, fg: cs.color, bg: 'rgb(' + bg.slice(0,3).map(Math.round).join(',') + ')' })
  }
  return out
}
"""
async def main():
    res = {}
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for w, h in [(1280, 860), (390, 844)]:
            c = await b.new_context(viewport={'width': w, 'height': h})
            await c.add_init_script("localStorage.setItem('tefter:locale','bg-BG'); localStorage.setItem('tefter:onboarded','1'); localStorage.setItem('tefter:reading', JSON.stringify({light:" + ('true' if LIGHT else 'false') + "}))")
            pg = await c.new_page()
            await pg.goto(BASE + '/', wait_until='networkidle'); await pg.wait_for_timeout(400)
            async def audit(name):
                await pg.wait_for_timeout(2300)
                for r in await pg.evaluate(JS):
                    res.setdefault((r['cls'] or r['tag'], r['fg'], r['bg']), (r['k'], r['text'], f'{name}@{w}'))
            await audit('cover')
            await pg.locator('.cover__btn').click(); await audit('read')
            # a page with a task, then the month's end
            s = json.loads(await pg.evaluate("localStorage.getItem('tefter:save:v2')"))
            for pid in ['ch1-loan', 'ch3-vat']:
                s2 = dict(s); s2['passageId'] = pid
                await pg.evaluate("s => localStorage.setItem('tefter:save:v2', s)", json.dumps(s2)); await pg.reload(wait_until='networkidle'); await audit(pid)
            for route in ['contents', 'glossary', 'profile', 'about', 'report']:
                await pg.goto(f'{BASE}/{route}', wait_until='networkidle'); await audit(route)
            await pg.goto(BASE + '/read', wait_until='networkidle'); await pg.wait_for_timeout(800)
            await pg.locator('.pc__aa').click(); await audit('aa-menu'); await pg.keyboard.press('Escape')
            if w < 600:
                await pg.locator('.cash-chip').click(); await audit('ledger'); await pg.keyboard.press('Escape')
            await pg.goto(BASE + '/', wait_until='networkidle'); await pg.wait_for_timeout(500)
            await pg.locator('.cover__quiz').click(); await audit('quiz')
            await pg.keyboard.press('Escape'); await pg.goto(BASE + '/read', wait_until='networkidle'); await pg.wait_for_timeout(800)
            await pg.get_by_text('Инструменти').first.click(); await pg.wait_for_timeout(800)
            tabs = await pg.locator('.tw .q-tab').count()
            for i in range(tabs):
                await pg.locator('.tw .q-tab').nth(i).click(); await audit(f'tools{i}')
            await c.close()
        await b.close()
    for (who, fg, bg), (k, text, where) in sorted(res.items(), key=lambda x: x[1][0]):
        print(f'{k:5} {where:18} {who[:60]:60} fg {fg} bg {bg} "{text}"')
    print(f"{'light' if LIGHT else 'dark'} mode: {len(res)} low-contrast texts" if res else f"{'light' if LIGHT else 'dark'} mode: no problems")
    sys.exit(1 if res else 0)
asyncio.run(main())
