/**
 * Game rules as pure functions (no Vue), so they can be tested in Node.
 *
 * State:
 *   passageId, seed, difficulty ('easy' | 'normal'),
 *   cash, savings, invested, stocks, paper, debt, knowledge,
 *   trust: { odile, teo, quill, juno },
 *   shop: { customers, basket, stock, reputation, cogsPct, utilities },
 *   month, monthLog: [{ n, revenue, cogs, fixed, debtPaid, profit, eventId }],
 *   flags, ledger: [{ chapterId, text, changes: [{ account, amount }] }],
 *   tasks: { [id]: { solved, attempts, revealed } }, vars: { [passageId]: {...} },
 *   lessons, visited, finishedChapters
 */
export const ACCOUNTS = ['cash', 'savings', 'invested', 'stocks', 'crypto', 'paper', 'debt']
export const PEOPLE = ['odile', 'teo', 'quill', 'juno']
export const ATTEMPTS = { easy: 5, normal: 3 }
export const MAX_ATTEMPTS_BEFORE_REVEAL = ATTEMPTS.normal

export const STARTING_SHOP = { customers: 120, basket: 21, stock: 80, reputation: 30, cogsPct: 45, utilities: 150, wages: 0 }
export const RENT = 900
export const DEBT_PAYMENT = 70
const SHOP_LIMITS = {
  customers: [40, 400],
  basket: [10, 60],
  stock: [0, 100],
  reputation: [0, 100],
  cogsPct: [30, 70],
  utilities: [100, 400],
  wages: [0, 1000],
}

const round2 = (v) => Math.round(v * 100) / 100
const clamp = (v, [lo, hi]) => Math.min(hi, Math.max(lo, v))

// ── Randomness ───────────────────────────────────────────────────────────
/** Deterministic PRNG (mulberry32): same seed → same numbers on every device. */
export function rngFrom(seed) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
export function hashSeed(seed, key) {
  let h = seed >>> 0
  for (let i = 0; i < key.length; i++) h = Math.imul(h ^ key.charCodeAt(i), 2654435761) >>> 0
  return h
}
export const pickFrom = (rand, arr) => arr[Math.floor(rand() * arr.length)]

// ── Conditions ───────────────────────────────────────────────────────────
/**
 * { flag (string | string[], all required), anyFlag (at least one), notFlag, minNetWorth, maxNetWorth (exclusive),
 *   minKnowledge, minTrust: { who: n }, maxTrust: { who: n } (exclusive),
 *   minShop: { key: n }, maxShop: { key: n } (exclusive), debt: true | false }
 */
export function meets(state, cond = {}) {
  const flags = cond.flag == null ? [] : [].concat(cond.flag)
  if (flags.some((f) => !state.flags[f])) return false
  if (cond.anyFlag && ![].concat(cond.anyFlag).some((f) => state.flags[f])) return false
  if (cond.notFlag && [].concat(cond.notFlag).some((f) => state.flags[f])) return false
  if (cond.minNetWorth != null && netWorth(state) < cond.minNetWorth) return false
  if (cond.maxNetWorth != null && netWorth(state) >= cond.maxNetWorth) return false
  if (cond.minKnowledge != null && (state.knowledge || 0) < cond.minKnowledge) return false
  for (const [who, n] of Object.entries(cond.minTrust || {})) if ((state.trust?.[who] || 0) < n) return false
  for (const [who, n] of Object.entries(cond.maxTrust || {})) if ((state.trust?.[who] || 0) >= n) return false
  for (const [k, n] of Object.entries(cond.minShop || {})) if ((state.shop?.[k] || 0) < n) return false
  for (const [k, n] of Object.entries(cond.maxShop || {})) if ((state.shop?.[k] || 0) >= n) return false
  if (cond.debt === true && !(state.debt > 0)) return false
  if (cond.debt === false && state.debt > 0) return false
  return true
}

// ── Passage variables (different numbers in every game) ───────────────────
/** Variables for a passage: generated once from the game seed, then stored. */
export function passageVars(state, passage) {
  if (!passage?.vars) return {}
  if (state.vars?.[passage.id]) return state.vars[passage.id]
  const rand = rngFrom(hashSeed(state.seed || 1, passage.id))
  return passage.vars(rand, state.difficulty || 'normal', state)
}

/** Replace {name} placeholders. `fmt(value, name)` formats numbers. */
export function fill(text, vars = {}, fmt = (v) => String(v)) {
  return String(text ?? '').replace(/\{(\w+)\}/g, (m, k) => (k in vars ? fmt(vars[k], k) : m))
}

/** Effects (or any field) may be a function of the passage variables and the state. */
export const resolve = (v, vars, state) => (typeof v === 'function' ? v(vars || {}, state) : v)

export const taskAnswer = (task, vars, state) => (typeof task.answer === 'function' ? task.answer(vars, state) : task.answer)

// ── Choices ──────────────────────────────────────────────────────────────
export function visibleChoices(passage, state) {
  const taskDone = !passage.task || isTaskCleared(state, passage.task.id)
  const vars = state.vars?.[passage.id] || {}
  return (passage.choices || [])
    .map((c, index) => ({ ...c, index }))
    .filter((c) => (!c.if || meets(state, c.if)) && (!c.ifNot || !meets(state, c.ifNot)))
    .map((c) => {
      // minCash may depend on the passage's numbers (e.g. the price of the coffee machine)
      const minCash = resolve(c.minCash, vars, state)
      let reason = null
      if (c.requiresTask && !taskDone) reason = 'task'
      else if (minCash != null && state.cash < minCash) reason = 'cash'
      return { ...c, minCash, disabled: Boolean(reason), reason }
    })
}

export function isTaskCleared(state, taskId) {
  const t = state.tasks[taskId]
  return Boolean(t && (t.solved || t.revealed))
}

// ── Effects ──────────────────────────────────────────────────────────────
/**
 * effects: { cash, savings, invested, stocks, paper, debt, knowledge,
 *            trust: { who: ±n }, shop: { key: ±n }, flags: {}, ledger: L(...) }
 */
export function applyEffects(state, effects = {}, chapterId = null) {
  const next = {
    ...state,
    flags: { ...state.flags, ...(effects.flags || {}) },
    ledger: [...state.ledger],
    trust: { ...(state.trust || {}) },
    shop: { ...(state.shop || STARTING_SHOP) },
  }
  const changes = []
  for (const acc of ACCOUNTS) {
    if (effects[acc]) {
      next[acc] = round2((next[acc] || 0) + effects[acc])
      changes.push({ account: acc, amount: effects[acc] })
    }
  }
  if (effects.debt > 0) next.flags.tookDebt = true
  if (changes.length && effects.ledger) next.ledger.push({ chapterId, text: effects.ledger, changes })
  if (effects.knowledge) next.knowledge = Math.max(0, (next.knowledge || 0) + effects.knowledge)
  for (const [who, n] of Object.entries(effects.trust || {})) next.trust[who] = (next.trust[who] || 0) + n
  for (const [k, n] of Object.entries(effects.shop || {})) next.shop[k] = round2(clamp((next.shop[k] || 0) + n, SHOP_LIMITS[k] || [-1e9, 1e9]))
  return coverShortfall(next, chapterId)
}

/**
 * The drawer can't go negative: a shortfall is covered from the emergency fund,
 * and if that's empty too, it becomes an overdraft (debt).
 */
function coverShortfall(state, chapterId) {
  if (state.cash >= 0) return state
  const s = { ...state, ledger: [...state.ledger], flags: { ...state.flags } }
  let missing = -s.cash
  s.cash = 0
  const fromFund = Math.min(missing, Math.max(0, s.savings))
  if (fromFund > 0) {
    s.savings = round2(s.savings - fromFund)
    missing = round2(missing - fromFund)
    s.ledger.push({ chapterId, text: { bg: 'Недостиг, покрит от аварийния фонд', en: 'Shortfall covered by the emergency fund' }, changes: [{ account: 'savings', amount: -fromFund }] })
  }
  if (missing > 0) {
    s.debt = round2((s.debt || 0) + missing * 1.2) // overdraft costs 20%
    s.flags.tookDebt = true
    s.ledger.push({ chapterId, text: { bg: 'Овърдрафт (+20% такса)', en: 'Overdraft (+20% fee)' }, changes: [{ account: 'debt', amount: round2(missing * 1.2) }] })
  }
  return s
}

// ── Tasks ────────────────────────────────────────────────────────────────
export function parseNumber(raw) {
  if (raw == null) return null
  const s = String(raw).trim().replace(/\s|\u00a0|\u202f/g, '').replace('−', '-').replace(',', '.').replace(/[€%]/g, '')
  if (!/^-?\d+(\.\d+)?$/.test(s)) return null
  return Number(s)
}

export function checkAnswer(task, raw, vars = {}, state = {}) {
  const value = parseNumber(raw)
  if (value == null) return { valid: false, correct: false }
  const answer = taskAnswer(task, vars, state)
  return { valid: true, correct: Math.abs(value - answer) <= (task.tolerance ?? 0) + 1e-9, value }
}

export function attemptTask(state, task, raw, chapterId, vars = {}) {
  const check = checkAnswer(task, raw, vars, state)
  if (!check.valid) return { state, valid: false, correct: false, revealed: false }
  const prev = state.tasks[task.id] || { solved: false, attempts: 0, revealed: false }
  if (prev.solved) return { state, valid: true, correct: true, revealed: false }
  const attempts = prev.attempts + 1
  const solved = check.correct
  const limit = ATTEMPTS[state.difficulty] || ATTEMPTS.normal
  const revealed = !solved && attempts >= limit
  let next = { ...state, tasks: { ...state.tasks, [task.id]: { solved, attempts, revealed: prev.revealed || revealed } } }
  // no reward for typing in a solution that was already shown
  if (solved && task.reward && !prev.revealed) {
    const reward = { ...task.reward }
    if (attempts > 1 && reward.knowledge) reward.knowledge = Math.max(1, Math.floor(reward.knowledge / 2))
    next = applyEffects(next, reward, chapterId)
  }
  return { state: next, valid: true, correct: solved, revealed: !solved && (prev.revealed || revealed) }
}

// ── Dice ─────────────────────────────────────────────────────────────────
export function rollDie(roll, state, rng = Math.random) {
  const die = 1 + Math.floor(rng() * 6)
  const bonus = rollBonus(roll, state)
  return { die, bonus, total: die + bonus, need: roll.need, success: die + bonus >= roll.need }
}
function rollBonus(roll, state) {
  let b = 0
  if (roll.bonus?.knowledge != null && state.knowledge >= roll.bonus.knowledge) b++
  for (const [who, n] of Object.entries(roll.bonus?.trust || {})) if ((state.trust?.[who] || 0) >= n) b++
  return b
}
export function successChance(roll, state) {
  const bonus = rollBonus(roll, state)
  return Math.round(([1, 2, 3, 4, 5, 6].filter((d) => d + bonus >= roll.need).length / 6) * 100)
}

// ── Passages and chapters ────────────────────────────────────────────────
export function enterPassage(state, passage) {
  if (!passage || state.visited.includes(passage.id)) return state
  let s = state
  if (passage.vars && !s.vars?.[passage.id]) s = { ...s, vars: { ...(s.vars || {}), [passage.id]: passageVars(s, passage) } }
  if (passage.onEnter) s = applyEffects(s, resolve(passage.onEnter, s.vars?.[passage.id], s), passage.chapterId)
  return s
}

/** Next chapter after an end passage; routes pick a different chapter per flag. */
export function nextChapterId(state, end) {
  if (!end || end.next == null) return null
  for (const [flag, id] of Object.entries(end.routes || {})) if (state.flags[flag]) return id
  return end.next
}

// ── The shop's month ─────────────────────────────────────────────────────
export function shopRevenue(shop) {
  const stockFactor = 0.7 + 0.3 * (shop.stock / 100)
  return Math.round(shop.customers * shop.basket * stockFactor)
}

/** Income statement for a month (before the event). */
export function monthReport(state) {
  const shop = state.shop
  const revenue = shopRevenue(shop)
  const cogs = Math.round((revenue * shop.cogsPct) / 100)
  const fixed = RENT + shop.utilities + (shop.wages || 0)
  const debtPaid = Math.min(state.debt || 0, DEBT_PAYMENT)
  return { n: (state.month || 0) + 1, revenue, cogs, rent: RENT, utilities: shop.utilities, wages: shop.wages || 0, fixed, debtPaid, profit: revenue - cogs - fixed }
}

/** Events that can happen at the end of a month. */
export function eligibleEvents(state, events) {
  const used = new Set((state.monthLog || []).map((m) => m.eventId))
  return events.filter((e) => !used.has(e.id) && (!e.if || meets(state, e.if)))
}

export function drawEvent(state, events, rand) {
  const pool = eligibleEvents(state, events)
  if (!pool.length) return null
  const total = pool.reduce((s, e) => s + (e.weight || 1), 0)
  let r = rand() * total
  for (const e of pool) if ((r -= e.weight || 1) <= 0) return e
  return pool.at(-1)
}

/**
 * Close the month: sales come in, costs and the debt instalment go out, the
 * shelves empty a little. Returns the new state and the report.
 */
export function closeMonth(state, chapterId) {
  const report = monthReport(state)
  let s = { ...state, month: report.n }
  s = applyEffects(s, { cash: report.profit, ledger: { bg: `Резултат за месец ${report.n}`, en: `Result for month ${report.n}` } }, chapterId)
  if (report.debtPaid > 0) {
    s = applyEffects(s, { cash: -report.debtPaid, debt: -report.debtPaid, ledger: { bg: 'Вноска по дълга', en: 'Debt instalment' } }, chapterId)
  }
  s = applyEffects(s, { shop: { stock: -15 } }, chapterId)
  s = { ...s, monthLog: [...(s.monthLog || []), { ...report, eventId: null }] }
  return { state: s, report }
}

/** Apply an event option (or the event itself when it has no options) and log it. */
export function applyEvent(state, event, optionIndex, chapterId) {
  const raw = event.options ? event.options[optionIndex]?.effects : event.effects
  let s = applyEffects(state, resolve(raw, {}, state) || {}, chapterId)
  const log = [...(s.monthLog || [])]
  if (log.length) log[log.length - 1] = { ...log[log.length - 1], eventId: event.id }
  s = { ...s, monthLog: log }
  if (event.lesson && !s.lessons.includes(event.lesson)) s = { ...s, lessons: [...s.lessons, event.lesson] }
  return s
}

/**
 * Split the drawer between envelopes. amounts: { savings, restock, marketing, invest }.
 * Everything comes out of the cash drawer.
 */
export function allocate(state, amounts, chapterId) {
  const a = Object.fromEntries(['savings', 'restock', 'marketing', 'invest', 'repay'].map((k) => [k, Math.max(0, Math.round(amounts[k] || 0))]))
  const total = a.savings + a.restock + a.marketing + a.invest + a.repay
  if (total > state.cash + 1e-9) throw new Error('allocation exceeds cash')
  let s = state
  const L = (bg, en) => ({ bg, en })
  if (a.savings) s = applyEffects(s, { cash: -a.savings, savings: a.savings, ledger: L('Към аварийния фонд', 'To the emergency fund') }, chapterId)
  if (a.restock) s = applyEffects(s, { cash: -a.restock, shop: { stock: a.restock / 8 }, ledger: L('Нови заглавия', 'New titles') }, chapterId)
  if (a.marketing) s = applyEffects(s, { cash: -a.marketing, shop: { customers: a.marketing / 20 }, ledger: L('Реклама', 'Advertising') }, chapterId)
  if (a.invest) s = applyEffects(s, { cash: -a.invest, invested: a.invest, ledger: L('Към депозита', 'To the deposit') }, chapterId)
  if (a.repay) {
    const repay = Math.min(a.repay, s.debt || 0)
    if (repay) s = applyEffects(s, { cash: -repay, debt: -repay, ledger: L('Предсрочно погасяване', 'Early repayment') }, chapterId)
  }
  const used = s.flags
  return { ...s, flags: { ...used, everSaved: used.everSaved || a.savings > 0, everRestocked: used.everRestocked || a.restock > 0 } }
}

/** 0–100 for the hub's certificate: tasks solved on the first try count fully, later ones half, shown ones not at all. */
export function gameScore(tasks) {
  const list = Object.values(tasks || {})
  if (!list.length) return 0
  const points = list.reduce((sum, t) => sum + (t.solved ? (t.attempts === 1 ? 1 : 0.5) : 0), 0)
  return Math.round((points / list.length) * 100)
}

/** Net worth across real accounts, minus debt (the practice account isn't real money). */
export function netWorth(s) {
  return round2((s.cash || 0) + (s.savings || 0) + (s.invested || 0) + (s.stocks || 0) + (s.crypto || 0) - (s.debt || 0))
}

// ── What changed (for the animated change dialog) ─────────────────────────
const SHOP_KEYS = ['customers', 'basket', 'stock', 'reputation', 'utilities', 'wages', 'cogsPct']

/** The numbers a change dialog compares. */
export function snapshot(s) {
  return {
    ...Object.fromEntries(ACCOUNTS.map((k) => [k, s[k] || 0])),
    knowledge: s.knowledge || 0,
    shop: { ...(s.shop || {}) },
    trust: { ...(s.trust || {}) },
    ledgerLength: (s.ledger || []).length,
  }
}

/**
 * Describe the difference between two snapshots:
 * [{ kind: 'account' | 'shop' | 'trust' | 'knowledge', key, from, to, delta }]
 * plus the ledger lines written in between.
 */
export function describeChanges(before, after, state) {
  const items = []
  for (const k of ACCOUNTS) {
    const d = round2((after[k] || 0) - (before[k] || 0))
    if (Math.abs(d) > 0.004) items.push({ kind: 'account', key: k, from: before[k] || 0, to: after[k] || 0, delta: d })
  }
  for (const k of SHOP_KEYS) {
    const d = round2((after.shop[k] || 0) - (before.shop[k] || 0))
    if (Math.abs(d) > 0.004) items.push({ kind: 'shop', key: k, from: before.shop[k] || 0, to: after.shop[k] || 0, delta: d })
  }
  for (const who of PEOPLE) {
    const d = (after.trust[who] || 0) - (before.trust[who] || 0)
    if (d) items.push({ kind: 'trust', key: who, from: before.trust[who] || 0, to: after.trust[who] || 0, delta: d })
  }
  const dk = after.knowledge - before.knowledge
  if (dk) items.push({ kind: 'knowledge', key: 'knowledge', from: before.knowledge, to: after.knowledge, delta: dk })
  const entries = (state?.ledger || []).slice(before.ledgerLength).map((e) => e.text)
  return { items, entries }
}
