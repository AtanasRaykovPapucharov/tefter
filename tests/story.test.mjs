/**
 * Whole-book checks: language coverage, links, reachability, thousands of
 * random playthroughs (with months, events, envelopes and routes), and that
 * the endings match the way you play.
 */
import { CHAPTERS, PASSAGES, ENDINGS, isPlayable } from '../src/story/index.js'
import { LESSONS } from '../src/story/lessons.js'
import { EVENTS } from '../src/story/events.js'
import { simulate, POLICIES, STYLE, ROUTES } from './simulate.mjs'

const problems = new Set()
const fail = (m) => problems.add(m)
const bilingual = (v, where) => {
  if (!v || typeof v !== 'object' || !String(v.bg || '').trim() || !String(v.en || '').trim()) fail(`missing BG/EN text: ${where}`)
}

// ── Static checks ──────────────────────────────────────────────────────────
const taskIds = new Set()
const finalEndings = new Set()
for (const c of CHAPTERS) {
  bilingual(c.title, `${c.id}.title`)
  bilingual(c.topic, `${c.id}.topic`)
  if (!isPlayable(c)) continue
  if (!c.passages[c.start]) fail(`${c.id}: start passage missing`)
  let ends = 0
  for (const [id, p] of Object.entries(c.passages)) {
    ;(p.text || []).forEach((t, i) => bilingual(t, `${id}.text[${i}]`))
    ;(p.extra || []).forEach((x, i) => bilingual(x.text, `${id}.extra[${i}]`))
    if (p.lesson && !LESSONS[p.lesson]) fail(`${id}: unknown lesson ${p.lesson}`)
    if (p.task) {
      if (taskIds.has(p.task.id)) fail(`duplicate task id ${p.task.id}`)
      taskIds.add(p.task.id)
      ;['prompt', 'hint', 'explain'].forEach((k) => bilingual(p.task[k], `${id}.task.${k}`))
    }
    if (p.end) {
      ends++
      if (p.end.next === null) {
        if (!p.end.ending) fail(`${id}: a final ending needs an 'ending' id`)
        finalEndings.add(p.end.ending)
      } else {
        for (const target of [p.end.next, ...Object.values(p.end.routes || {})]) if (!CHAPTERS.some((x) => x.id === target)) fail(`${id}: next chapter ${target} unknown`)
      }
    } else if (!(p.choices || []).length) fail(`${id}: no choices and not an end`)
    for (const ch of p.choices || []) {
      bilingual(ch.text, `${id} choice`)
      for (const to of [ch.to, ch.roll?.success?.to, ch.roll?.fail?.to].filter(Boolean)) if (!PASSAGES[to]) fail(`${id}: link to missing ${to}`)
      if (ch.roll) bilingual(ch.roll.label, `${id} roll label`)
    }
  }
  const isFinal = Object.values(c.passages).some((p) => p.end?.next === null)
  if (!isFinal && ends !== 1) fail(`${c.id}: expected one end passage, found ${ends}`)
  const seen = new Set([c.start]), queue = [c.start]
  while (queue.length) {
    const p = c.passages[queue.shift()]
    for (const ch of p?.choices || []) for (const to of [ch.to, ch.roll?.success?.to, ch.roll?.fail?.to].filter(Boolean)) if (!seen.has(to)) { seen.add(to); queue.push(to) }
  }
  for (const id of Object.keys(c.passages)) if (!seen.has(id)) fail(`${c.id}: passage ${id} unreachable`)
}
for (const [k, l] of Object.entries(LESSONS)) { bilingual(l.title, `lesson ${k}`); bilingual(l.body, `lesson ${k}`); if (l.formula) bilingual(l.formula, `lesson ${k}`) }
for (const e of EVENTS) { bilingual(e.title, `event ${e.id}`); bilingual(e.text, `event ${e.id}`); for (const o of e.options || []) { bilingual(o.text, `event ${e.id}`); bilingual(o.result, `event ${e.id}`) } }
for (const e of ENDINGS) if (!finalEndings.has(e)) fail(`ending ${e} has no passage`)

// ── Random playthroughs (both difficulty levels) ───────────────────────────
const counts = {}
const routesSeen = new Set()
const eventsSeen = new Set()
const N = 4000
for (let seed = 1; seed <= N; seed++) {
  const r = simulate(POLICIES.random, seed, { difficulty: seed % 2 ? 'normal' : 'easy', onProblem: fail })
  if (r.stuck) fail(`stuck at ${r.stuck} (seed ${seed})`)
  if (r.loop) fail(`no ending (seed ${seed})`)
  if (r.ending) counts[r.ending] = (counts[r.ending] || 0) + 1
  for (const id of r.path) if (/^ch5[te]?-start$/.test(id)) routesSeen.add(id)
  for (const m of r.state.monthLog) if (m.eventId) eventsSeen.add(m.eventId)
  if (r.ending && r.state.monthLog.length !== 6) fail(`expected 6 months, got ${r.state.monthLog.length} (seed ${seed})`)
}
for (const e of ENDINGS) if (!counts[e]) fail(`ending '${e}' never reached in ${N} random games`)
if (routesSeen.size !== 3) fail(`not all three routes were played: ${[...routesSeen]}`)
for (const e of EVENTS) if (!eventsSeen.has(e.id)) fail(`event '${e.id}' never happened`)

// ── Endings match the way you play, on every route ─────────────────────────
const GOOD = ['owner', 'thrive', 'cafe'], BAD = ['close', 'sold']
for (const route of ROUTES) {
  let careFine = 0
  for (let seed = 1; seed <= 300; seed++) {
    const c = simulate(STYLE.careful(route), seed, { onProblem: fail })
    const r = simulate(STYLE.reckless(route), seed, { onProblem: fail })
    if (BAD.includes(c.ending)) fail(`a careful reader lost the shop on route ${route} (seed ${seed}): ${c.ending}`)
    if (GOOD.includes(c.ending)) careFine++
    if (GOOD.includes(r.ending)) fail(`a reckless reader saved the shop on route ${route} (seed ${seed}): ${r.ending}`)
  }
  if (careFine < 150) fail(`careful readers thrive too rarely on route ${route}: ${careFine}/300`)
}

const list = [...problems]
if (list.length) { console.log(list.slice(0, 15).join('\n')); console.log(`\n${list.length} problem(s)`); process.exit(1) }
console.log(`story: ${Object.keys(PASSAGES).length} passages, ${taskIds.size} tasks, ${Object.keys(LESSONS).length} lessons, ${EVENTS.length} events — texts, links and reachability OK`)
console.log(`${N} random games (both levels): no dead ends, 6 months each, all 3 routes and all ${EVENTS.length} events seen`)
console.log('endings:', ENDINGS.map((e) => `${e} ${((counts[e] / N) * 100).toFixed(1)}%`).join(', '))
console.log('careful readers never lose the shop and usually thrive; reckless readers never thrive — on all three routes')
