/**
 * Whole-book checks: language coverage, links, reachability, thousands of
 * random playthroughs (with months, events, envelopes and routes), and that
 * the endings match the way you play.
 */
import { CHAPTERS, PASSAGES, ENDINGS, isPlayable } from '../src/story/index.js'
import { LESSONS } from '../src/story/lessons.js'
import { EVENTS } from '../src/story/events.js'
import { simulate, POLICIES, STYLE, ROUTES } from './simulate.mjs'
import * as E from '../src/story/engine.js'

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

// ── Every task, many games, both levels: the numbers in the texts are true ──
// Rendered the way the reader sees them; "a ÷ b = c" in an explanation must hold,
// no long fractions, no empty values.
{
  const nf = new Intl.NumberFormat('bg-BG', { maximumFractionDigits: 2 })
  const fmt = (v) => (typeof v === 'number' ? nf.format(v) : v && typeof v === 'object' ? v.bg : String(v))
  const num = (x) => Number(x.replace(/[\s\u00a0]/g, '').replace(',', '.'))
  const months = [{ profit: 210 }, { profit: -35 }, { profit: 377 }, { profit: 150 }, { profit: 299 }, { profit: 412 }]
  for (const difficulty of ['easy', 'normal']) {
    for (let seed = 1; seed <= 300; seed++) {
      let state = { seed, difficulty, flags: {}, trust: {}, shop: {}, vars: {}, tasks: {}, monthLog: months }
      for (const [id, p] of Object.entries(PASSAGES)) {
        if (!p.vars) continue
        const v = E.passageVars(state, p)
        state = { ...state, vars: { ...state.vars, [id]: v } }
        if (!p.task) continue
        const answer = E.taskAnswer(p.task, v, state)
        if (!Number.isFinite(answer)) fail(`${p.task.id}: answer is ${answer} (seed ${seed})`)
        for (const t of [p.task.prompt, p.task.hint, p.task.explain]) {
          const text = E.fill(t.bg, v, fmt)
          if (/NaN|undefined|Infinity|\[object/.test(text)) fail(`${p.task.id}: "${text.slice(0, 70)}"`)
          for (const m of text.matchAll(/\d+,\d{3,}/g)) fail(`${p.task.id}: long fraction ${m[0]}`)
          for (const m of text.matchAll(/(-?\d[\d\s\u00a0]*(?:,\d+)?) ÷ (\d[\d\s\u00a0]*(?:,\d+)?) = (-?\d[\d\s\u00a0]*(?:,\d+)?)/g)) {
            const [a, b, c] = [num(m[1]), num(m[2]), num(m[3])]
            if (Math.abs(a / b - c) > 0.01 * Math.max(1, Math.abs(c))) fail(`${p.task.id}: "${m[0].trim()}" is really ${(a / b).toFixed(2)}`)
          }
        }
      }
    }
  }
}

// ── Engine rules that once had bugs ─────────────────────────────────────
{
  const st = (over = {}) => ({ seed: 1, difficulty: 'normal', cash: 100, savings: 0, invested: 0, stocks: 0, crypto: 0, paper: 0, debt: 0, knowledge: 0, trust: {}, shop: {}, flags: {}, ledger: [], tasks: {}, vars: {}, ...over })
  // a revealed solution typed in afterwards earns nothing
  const task = { id: 't', answer: 5, tolerance: 0, reward: { knowledge: 2 } }
  let s = st()
  for (let i = 0; i < 3; i++) s = E.attemptTask(s, task, '1', 'ch1').state
  if (!s.tasks.t.revealed) fail('task not revealed after 3 wrong tries')
  s = E.attemptTask(s, task, '5', 'ch1').state
  if (s.knowledge !== 0) fail('a revealed answer still earned knowledge')
  // anyFlag
  if (!E.meets(st({ flags: { b: true } }), { anyFlag: ['a', 'b'] }) || E.meets(st(), { anyFlag: ['a', 'b'] })) fail('anyFlag is wrong')
  // minCash can depend on the passage's numbers (the café's machine)
  const p = { id: 'x', choices: [{ text: {}, to: 'y', minCash: (v) => v.cost }] }
  const [c1] = E.visibleChoices(p, st({ cash: 650, vars: { x: { cost: 700 } } }))
  const [c2] = E.visibleChoices(p, st({ cash: 650, vars: { x: { cost: 600 } } }))
  if (!c1.disabled || c1.minCash !== 700 || c2.disabled) fail('minCash from the passage numbers is wrong')
  // phishing never takes more than there is (no overdraft from a thief)
  const phishing = EVENTS.find((e) => e.id === 'phishing')
  const after = E.applyEvent(st({ cash: 40, savings: 30, monthLog: [{}] , lessons: [] }), phishing, 0, 'ch3')
  // the hub's certificate score: first try 1, later ½, shown 0
  const score = E.gameScore({ a: { solved: true, attempts: 1 }, b: { solved: true, attempts: 3 }, c: { solved: false, revealed: true, attempts: 3 }, d: { solved: true, attempts: 1 } })
  if (score !== 63 || E.gameScore({}) !== 0) fail(`gameScore is wrong: ${score}`)
  if (after.debt !== 0 || after.cash !== 0 || after.savings !== 0 || after.flags.phishedAmount !== 70) fail(`phishing took the wrong amount: ${JSON.stringify({ cash: after.cash, savings: after.savings, debt: after.debt })}`)
}

const list = [...problems]
if (list.length) { console.log(list.slice(0, 15).join('\n')); console.log(`\n${list.length} problem(s)`); process.exit(1) }
console.log('task numbers in 600 games and engine rules (revealed answers, anyFlag, minCash, phishing): OK')
console.log(`story: ${Object.keys(PASSAGES).length} passages, ${taskIds.size} tasks, ${Object.keys(LESSONS).length} lessons, ${EVENTS.length} events — texts, links and reachability OK`)
console.log(`${N} random games (both levels): no dead ends, 6 months each, all 3 routes and all ${EVENTS.length} events seen`)
console.log('endings:', ENDINGS.map((e) => `${e} ${((counts[e] / N) * 100).toFixed(1)}%`).join(', '))
console.log('careful readers never lose the shop and usually thrive; reckless readers never thrive — on all three routes')

// ── The money questions before and after the book ─────────────────────────
{
  const { QUIZ, quizScore } = await import('../src/story/quiz.js')
  const { LESSONS } = await import('../src/story/lessons.js')
  const ids = new Set()
  for (const q of QUIZ) {
    if (ids.has(q.id)) throw new Error(`quiz: duplicate ${q.id}`)
    ids.add(q.id)
    for (const x of [q.q, q.why, ...q.options]) if (!x.bg?.trim() || !x.en?.trim()) throw new Error(`quiz ${q.id}: missing text`)
    if (!(q.correct >= 0 && q.correct < q.options.length)) throw new Error(`quiz ${q.id}: no right answer`)
    if (!LESSONS[q.lesson]) throw new Error(`quiz ${q.id}: no lesson ${q.lesson}`)
  }
  if (quizScore(QUIZ.map((q) => q.correct)) !== QUIZ.length || quizScore([]) !== 0) throw new Error('quiz: score')
  if (new Set(QUIZ.map((q) => q.correct)).size < 2) throw new Error('quiz: the right answer is always in the same place')
  console.log(`quiz: ${QUIZ.length} questions, each with a right answer and a lesson in the book`)
}
