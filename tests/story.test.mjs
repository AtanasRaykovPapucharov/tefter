/**
 * Whole-book checks: language coverage, links, reachability, and thousands of
 * random playthroughs to catch dead ends and impossible states.
 */
import assert from 'node:assert/strict'
import { CHAPTERS, PASSAGES, FIRST_PASSAGE, STARTING_STATE, isPlayable } from '../src/story/index.js'
import { LESSONS } from '../src/story/lessons.js'
import * as engine from '../src/story/engine.js'

const problems = []
const fail = (msg) => problems.push(msg)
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
  if (!c.passages[c.start]) fail(`${c.id}: start passage ${c.start} missing`)
  let ends = 0
  for (const [id, p] of Object.entries(c.passages)) {
    ;(p.text || []).forEach((t, i) => bilingual(t, `${id}.text[${i}]`))
    ;(p.extra || []).forEach((x, i) => bilingual(x.text, `${id}.extra[${i}]`))
    if (p.lesson && !LESSONS[p.lesson]) fail(`${id}: unknown lesson ${p.lesson}`)
    if (p.task) {
      const t = p.task
      if (taskIds.has(t.id)) fail(`duplicate task id ${t.id}`)
      taskIds.add(t.id)
      ;['prompt', 'hint', 'explain'].forEach((k) => bilingual(t[k], `${id}.task.${k}`))
      if (!Number.isFinite(t.answer)) fail(`${id}: task answer is not a number`)
    }
    if (p.end) {
      ends++
      if (p.end.next === null) {
        if (!p.end.ending) fail(`${id}: a final ending needs an 'ending' id`)
        finalEndings.add(p.end.ending)
      } else if (!CHAPTERS.some((x) => x.id === p.end.next)) fail(`${id}: end.next ${p.end.next} unknown`)
    } else if (!(p.choices || []).length) fail(`${id}: no choices and not an end`)
    for (const ch of p.choices || []) {
      bilingual(ch.text, `${id} choice`)
      const targets = [ch.to, ch.roll?.success?.to, ch.roll?.fail?.to].filter(Boolean)
      for (const to of targets) if (!PASSAGES[to]) fail(`${id}: link to missing passage ${to}`)
      if (ch.effects?.ledger) bilingual(ch.effects.ledger, `${id} ledger`)
      if (ch.roll) bilingual(ch.roll.label, `${id} roll label`)
      for (const o of [ch.roll?.success, ch.roll?.fail]) if (o?.effects?.ledger) bilingual(o.effects.ledger, `${id} roll ledger`)
    }
  }
  const isFinal = Object.values(c.passages).some((p) => p.end?.next === null)
  if (!isFinal && ends !== 1) fail(`${c.id}: expected exactly one end passage, found ${ends}`)
  if (isFinal && ends < 2) fail(`${c.id}: the final chapter should have several endings`)
  // reachability inside the chapter
  const seen = new Set([c.start]), queue = [c.start]
  while (queue.length) {
    const p = c.passages[queue.shift()]
    for (const ch of p?.choices || []) for (const to of [ch.to, ch.roll?.success?.to, ch.roll?.fail?.to].filter(Boolean)) if (!seen.has(to)) { seen.add(to); queue.push(to) }
  }
  for (const id of Object.keys(c.passages)) if (!seen.has(id)) fail(`${c.id}: passage ${id} is unreachable`)
}
for (const [k, l] of Object.entries(LESSONS)) { bilingual(l.title, `lesson ${k}.title`); bilingual(l.body, `lesson ${k}.body`); if (l.formula) bilingual(l.formula, `lesson ${k}.formula`) }

// ── Random playthroughs ────────────────────────────────────────────────────
function play(seed) {
  let x = seed
  const rng = () => ((x = (x * 1103515245 + 12345) % 2 ** 31) / 2 ** 31)
  let state = { ...STARTING_STATE, flags: {}, ledger: [], tasks: {}, lessons: [], visited: [], finishedChapters: [] }
  let id = FIRST_PASSAGE
  const path = []
  for (let step = 0; step < 200; step++) {
    const p = PASSAGES[id]
    path.push(id)
    state = engine.enterPassage(state, p)
    state = { ...state, visited: [...state.visited, id] }
    if (p.task) {
      // random reader: sometimes right, sometimes wrong (reveal after 3 tries)
      while (!engine.isTaskCleared(state, p.task.id)) state = engine.attemptTask(state, p.task, rng() < 0.5 ? p.task.answer : p.task.answer + 999, p.chapterId).state
    }
    if (p.end) {
      if (p.end.next === null) return { state, path, finished: true, ending: p.end.ending }
      const next = CHAPTERS.find((c) => c.id === p.end.next)
      if (!isPlayable(next)) return { state, path, finished: true }
      id = next.start
      continue
    }
    const options = engine.visibleChoices(p, state).filter((c) => !c.disabled)
    if (!options.length) return { state, path, stuck: id }
    const c = options[Math.floor(rng() * options.length)]
    state = engine.applyEffects(state, c.effects, p.chapterId)
    if (c.roll) {
      const r = engine.rollDie(c.roll, state, rng)
      const o = r.success ? c.roll.success : c.roll.fail
      state = engine.applyEffects(state, o.effects, p.chapterId)
      id = o.to || c.to
    } else id = c.to
    for (const acc of ['cash', 'savings', 'stocks']) if (state[acc] < 0) return { state, path, negative: `${acc}=${state[acc]} after ${p.id}` }
  }
  return { state, path, loop: true }
}

const outcomes = { finished: 0 }
const endings = new Set()
const endingCounts = {}
for (let seed = 1; seed <= 5000; seed++) {
  const r = play(seed)
  if (r.stuck) fail(`stuck at ${r.stuck} (seed ${seed}): ${r.path.join(' → ')}`)
  if (r.negative) fail(`negative balance ${r.negative} (seed ${seed}): ${r.path.join(' → ')}`)
  if (r.loop) fail(`no ending after 200 steps (seed ${seed})`)
  if (r.finished) { outcomes.finished++; endings.add(r.path.at(-1)); if (r.ending) endingCounts[r.ending] = (endingCounts[r.ending] || 0) + 1 }
}
for (const e of finalEndings) if (!endingCounts[e]) fail(`ending '${e}' was never reached in 5000 playthroughs`)

// ── Endings match the way you play ─────────────────────────────────────────
// A careful reader must be able to save the shop; a reckless one must lose it,
// even with lucky dice.
const STYLES = {
  careful: { 'ch1-offer': 1, 'ch1-wants': 1, 'ch2-choice': 1, 'ch2-friend': 0, 'ch3-prices': 2, 'ch4-trade': 0, 'ch5-choice': 0, 'ch5-dip': 'hold', 'ch6-choice': 2 },
  reckless: { 'ch1-offer': 0, 'ch1-wants': 0, 'ch2-choice': 2, 'ch2-friend': 1, 'ch3-prices': 1, 'ch4-trade': 1, 'ch5-choice': 2, 'ch5-dip': 0, 'ch6-choice': 1, 'ch6-bait': 1 },
}
function playStyle(style, seed) {
  let x = seed
  const rng = () => ((x = (x * 1103515245 + 12345) % 2 ** 31) / 2 ** 31)
  let state = { ...STARTING_STATE, flags: {}, ledger: [], tasks: {}, lessons: [], visited: [], finishedChapters: [] }
  let id = FIRST_PASSAGE
  for (let step = 0; step < 300; step++) {
    const p = PASSAGES[id]
    state = engine.enterPassage(state, p)
    state = { ...state, visited: [...state.visited, id] }
    if (p.task) state = engine.attemptTask(state, p.task, p.task.answer, p.chapterId).state
    if (p.end) {
      if (p.end.next === null) return p.end.ending
      id = CHAPTERS.find((c) => c.id === p.end.next).start
      continue
    }
    const options = engine.visibleChoices(p, state).filter((c) => !c.disabled)
    const pick = style[id]
    let c = pick === 'hold' ? options.find((o) => o.effects?.flags?.heldDip) : pick != null ? options[Math.min(pick, options.length - 1)] : options[0]
    if (!c) c = options[0]
    state = engine.applyEffects(state, c.effects, p.chapterId)
    if (c.roll) {
      const r = engine.rollDie(c.roll, state, rng)
      const o = r.success ? c.roll.success : c.roll.fail
      state = engine.applyEffects(state, o.effects, p.chapterId)
      id = o.to || c.to
    } else id = c.to
  }
}
for (let seed = 1; seed <= 300; seed++) {
  const careful = playStyle(STYLES.careful, seed)
  const reckless = playStyle(STYLES.reckless, seed)
  if (careful !== 'thrive') fail(`a careful reader got the '${careful}' ending (seed ${seed})`)
  if (reckless !== 'close') fail(`a reckless reader got the '${reckless}' ending (seed ${seed})`)
}

const unique = [...new Set(problems)]
if (unique.length) {
  console.log(unique.slice(0, 15).join('\n'))
  console.log(`\n${unique.length} problem(s)`)
  process.exit(1)
}
console.log(`story: ${Object.keys(PASSAGES).length} passages, ${taskIds.size} tasks, ${Object.keys(LESSONS).length} lessons — all links, texts and lessons OK`)
console.log(`random playthroughs: ${outcomes.finished}/5000 reached the end of the playable chapters`)
console.log('careful readers save the shop, reckless readers lose it (300 seeds each)')
if (Object.keys(endingCounts).length) console.log('endings reached:', Object.entries(endingCounts).map(([k, v]) => `${k} ${((v / 50)).toFixed(1)}%`).join(', '))
