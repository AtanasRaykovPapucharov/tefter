/**
 * Plays the whole book with the real engine — chapters, months, events,
 * envelopes, routes, endings — exactly as the UI does.
 * A policy decides choices, answers, event options and the monthly split.
 */
import { CHAPTERS, PASSAGES, FIRST_PASSAGE, STARTING_STATE, chapterById } from '../src/story/index.js'
import { EVENTS } from '../src/story/events.js'
import * as E from '../src/story/engine.js'

const textsOf = (p) => [
  ...(p.text || []),
  ...(p.extra || []).map((x) => x.text),
  ...(p.task ? [p.task.prompt, p.task.hint, p.task.explain] : []),
  ...(p.choices || []).map((c) => c.text),
]

export function freshState(seed, difficulty = 'normal') {
  return { ...structuredClone(STARTING_STATE), seed, difficulty, flags: {}, ledger: [], tasks: {}, lessons: [], visited: [], finishedChapters: [] }
}

export function simulate(policy, seed, { difficulty = 'normal', onProblem = () => {} } = {}) {
  const rand = E.rngFrom(seed * 7919 + 13)
  let state = freshState(seed, difficulty)
  let id = FIRST_PASSAGE
  const path = []
  for (let step = 0; step < 400; step++) {
    const p = PASSAGES[id]
    path.push(id)
    state = E.enterPassage(state, p)
    state = { ...state, visited: [...state.visited, id], lessons: p.lesson && !state.lessons.includes(p.lesson) ? [...state.lessons, p.lesson] : state.lessons }
    const vars = state.vars[id] || {}

    for (const t of textsOf(p)) for (const lang of ['bg', 'en']) {
      const filled = E.fill(t?.[lang], vars)
      if (/\{\w+\}/.test(filled)) onProblem(`unfilled placeholder in ${id} [${lang}]: ${filled.match(/\{\w+\}/)[0]}`)
    }

    if (p.task) {
      const ans = E.taskAnswer(p.task, vars, state)
      if (!Number.isFinite(ans)) onProblem(`task ${p.task.id} has no numeric answer (seed ${seed})`)
      let guard = 0
      while (!E.isTaskCleared(state, p.task.id) && guard++ < 10) {
        const raw = policy.answer(p.task, ans, rand) ? String(ans).replace('.', ',') : String(ans + 999)
        state = E.attemptTask(state, p.task, raw, p.chapterId, vars).state
      }
    }

    if (p.end) {
      state = { ...state, finishedChapters: [...state.finishedChapters, p.chapterId] }
      const nextId = E.nextChapterId(state, p.end)
      if (nextId == null) return { state, path, ending: p.end.ending }
      const next = chapterById(nextId)
      if (!next) { onProblem(`unknown next chapter ${nextId}`); return { state, path } }
      // same rule as the store: a month closes only when the next chapter needs it
      // (the prologue → chapter 1 doesn't)
      if ((state.month || 0) < next.number - 1) {
        const closed = E.closeMonth(state, next.id)
        state = closed.state
        const event = E.drawEvent(state, EVENTS, rand)
        if (event) state = E.applyEvent(state, event, event.options ? policy.eventOption(event, rand) : 0, next.id)
        state = E.allocate(state, policy.allocate(state, rand), next.id)
      }
      id = next.start
      continue
    }

    const options = E.visibleChoices(p, state).filter((c) => !c.disabled)
    if (!options.length) return { state, path, stuck: id }
    const c = policy.choose(id, options, rand)
    state = E.applyEffects(state, E.resolve(c.effects, vars, state) || {}, p.chapterId)
    if (c.roll) {
      const r = E.rollDie(c.roll, state, rand)
      const o = r.success ? c.roll.success : c.roll.fail
      state = E.applyEffects(state, E.resolve(o.effects, vars, state) || {}, p.chapterId)
      id = o.to || c.to
    } else id = c.to
    for (const acc of ['cash', 'savings', 'stocks', 'debt']) if (state[acc] < -1e-9) onProblem(`negative ${acc}=${state[acc]} after ${p.id} (seed ${seed})`)
  }
  return { state, path, loop: true }
}

// ── Policies ───────────────────────────────────────────────────────────────
const byIndex = (picks) => (id, options, rand) => {
  const pick = picks[id]
  if (typeof pick === 'function') return pick(options) || options[0]
  if (pick != null) return options[Math.min(pick, options.length - 1)]
  return options[0]
}
const hasFlag = (f) => (opts) => opts.find((o) => o.effects?.flags?.[f] || (typeof o.effects === 'function' && false))

export const POLICIES = {
  random: {
    choose: (id, options, rand) => options[Math.floor(rand() * options.length)],
    answer: (task, ans, rand) => rand() < 0.55,
    eventOption: (e, rand) => Math.floor(rand() * e.options.length),
    allocate: (s, rand) => {
      const pot = s.cash
      const parts = ['savings', 'restock', 'marketing', 'invest', 'repay'].map(() => rand())
      const sum = parts.reduce((a, b) => a + b, 0) + rand() * 2
      const [savings, restock, marketing, invest, repay] = parts.map((p) => Math.floor((pot * p) / sum))
      return { savings, restock, marketing, invest, repay }
    },
  },
}

// Careful: rainy-day fund, plans, cheap index fund, no schemes, restocks, repays debt
const careful = (route) => ({
  choose: byIndex({
    'ch1-offer': 1,
    'ch1-wants': (o) => o.find((x) => x.effects?.flags?.emergencyFund && !x.effects?.flags?.newSign),
    'ch2-choice': 1,
    'ch2-friend': 0,
    'ch3-prices': 2,
    'ch4-trade': 0,
    'ch4-path': route,
    'ch5-choice': 0,
    'ch5-fees': 0,
    'ch5-dip': hasFlag('heldDip'),
    'ch5t-account': 0,
    'ch5t-test': 0,
    'ch5t-streak': 0,
    'ch5e-funding': (o) => o.find((x) => x.text.en.startsWith('Pay')) || o.find((x) => x.text.en.startsWith('Take')),
    'ch5e-staff': 0,
    'ch6-choice': 2,
    'ch6-decide': 1, // sell half, keep half: rebalance
  }),
  answer: () => true,
  eventOption: (e) => (e.id === 'phishing' ? 1 : e.id === 'bookFair' ? 0 : 0),
  allocate: (s) => {
    let pot = s.cash
    const take = (v) => { const x = Math.max(0, Math.min(pot, Math.floor(v))); pot -= x; return x }
    const repay = take(s.debt)
    const restock = s.shop.stock < 75 ? take(Math.min(200, (80 - s.shop.stock) * 8)) : 0
    const savings = s.savings < 900 ? take(s.cash * 0.3) : 0
    const marketing = take(60)
    return { repay, restock, savings, marketing, invest: 0 }
  },
})

// Reckless: sells grandpa's book, buys the sign, gambles, joins the scheme, never saves or restocks
const reckless = (route) => ({
  choose: byIndex({
    'ch1-offer': 0,
    'ch1-wants': 0,
    'ch1-storm': (o) => o.find((x) => x.effects?.flags?.fastLoan) || o[0],
    'ch2-choice': 2,
    'ch2-friend': 1,
    'ch3-prices': 1,
    'ch4-trade': 1,
    'ch4-path': route,
    'ch5-choice': 2,
    'ch5-dip': 0,
    'ch5t-account': 0,
    'ch5t-test': 1,
    'ch5t-streak': 1,
    'ch5e-funding': 1,
    'ch5e-staff': 1,
    'ch6-choice': 1,
    'ch6-bait': 1,
    'ch6-decide': 3, // sends the 12 words to "support"
  }),
  answer: (task, ans, rand) => rand() < 0.4,
  eventOption: (e) => 0,
  allocate: () => ({}),
})

export const ROUTES = [0, 1, 2] // trader, investor, entrepreneur (order in ch4-path)
export const STYLE = { careful, reckless }
export { CHAPTERS }
