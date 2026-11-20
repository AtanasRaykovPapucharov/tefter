/**
 * Game rules as pure functions (no Vue), so they can be tested in Node.
 *
 * State shape:
 *   { passageId, cash, savings, invested, paper, knowledge,
 *     flags: {}, ledger: [{ chapterId, text, changes: [{ account, amount }] }],
 *     tasks: { [taskId]: { solved, attempts, revealed } },
 *     lessons: [lessonId], visited: [passageId], finishedChapters: [chapterId] }
 */
export const ACCOUNTS = ['cash', 'savings', 'invested', 'stocks', 'paper']
export const MAX_ATTEMPTS_BEFORE_REVEAL = 3

/**
 * Does the state satisfy a condition object?
 *   { flag (string or array, all required), minNetWorth, maxNetWorth (exclusive), minKnowledge }
 */
export function meets(state, cond = {}) {
  // flag: 'x' or ['x', 'y'] (all required)
  const flags = cond.flag == null ? [] : [].concat(cond.flag)
  if (flags.some((f) => !state.flags[f])) return false
  if (cond.minNetWorth != null && netWorth(state) < cond.minNetWorth) return false
  if (cond.maxNetWorth != null && netWorth(state) >= cond.maxNetWorth) return false
  if (cond.minKnowledge != null && (state.knowledge || 0) < cond.minKnowledge) return false
  return true
}

/** Choices the reader can see in this passage, each with `disabled` + reason. */
export function visibleChoices(passage, state) {
  const taskDone = !passage.task || isTaskCleared(state, passage.task.id)
  return (passage.choices || [])
    .filter((c) => (!c.if || meets(state, c.if)) && (!c.ifNot || !meets(state, c.ifNot)))
    .map((c) => {
      let reason = null
      if (c.requiresTask && !taskDone) reason = 'task'
      else if (c.minCash != null && state.cash < c.minCash) reason = 'cash'
      return { ...c, disabled: Boolean(reason), reason }
    })
}

/** A task is cleared when solved, or after enough attempts the answer was revealed. */
export function isTaskCleared(state, taskId) {
  const t = state.tasks[taskId]
  return Boolean(t && (t.solved || t.revealed))
}

/** Apply effects; returns a NEW state (immutable). */
export function applyEffects(state, effects = {}, chapterId = null) {
  const next = {
    ...state,
    flags: { ...state.flags, ...(effects.flags || {}) },
    ledger: [...state.ledger],
  }
  // One ledger line per choice; a transfer (cash → fund) shows both movements
  const changes = []
  for (const acc of ACCOUNTS) {
    if (effects[acc]) {
      next[acc] = round2((next[acc] || 0) + effects[acc])
      changes.push({ account: acc, amount: effects[acc] })
    }
  }
  if (changes.length && effects.ledger) next.ledger.push({ chapterId, text: effects.ledger, changes })
  if (effects.knowledge) next.knowledge = Math.max(0, (next.knowledge || 0) + effects.knowledge)
  return next
}

/** Check an answer against a task (numbers in either "1 157,63" or "1157.63" form). */
export function checkAnswer(task, raw) {
  const value = parseNumber(raw)
  if (value == null) return { valid: false, correct: false }
  return { valid: true, correct: Math.abs(value - task.answer) <= (task.tolerance ?? 0) + 1e-9, value }
}

export function parseNumber(raw) {
  if (raw == null) return null
  const s = String(raw).trim().replace(/\s|\u00a0|\u202f/g, '').replace('−', '-').replace(',', '.').replace(/[€%]/g, '')
  if (!/^-?\d+(\.\d+)?$/.test(s)) return null
  return Number(s)
}

/** Record an attempt; returns { state, correct, revealed }. */
export function attemptTask(state, task, raw, chapterId) {
  const check = checkAnswer(task, raw)
  if (!check.valid) return { state, valid: false, correct: false, revealed: false }
  const prev = state.tasks[task.id] || { solved: false, attempts: 0, revealed: false }
  if (prev.solved) return { state, valid: true, correct: true, revealed: false }
  const attempts = prev.attempts + 1
  const solved = check.correct
  const revealed = !solved && attempts >= MAX_ATTEMPTS_BEFORE_REVEAL
  let next = { ...state, tasks: { ...state.tasks, [task.id]: { solved, attempts, revealed: prev.revealed || revealed } } }
  // Full reward on the first try, half (rounded down) on later tries
  if (solved && task.reward) {
    const reward = { ...task.reward }
    if (attempts > 1 && reward.knowledge) reward.knowledge = Math.max(1, Math.floor(reward.knowledge / 2))
    next = applyEffects(next, reward, chapterId)
  }
  return { state: next, valid: true, correct: solved, revealed: !solved && (prev.revealed || revealed) }
}

/**
 * Six-sided die. `bonus: { knowledge: N }` adds +1 when the reader has at
 * least N knowledge. Success when die + bonus ≥ need.
 */
export function rollDie(roll, state, rng = Math.random) {
  const die = 1 + Math.floor(rng() * 6)
  const bonus = roll.bonus?.knowledge != null && state.knowledge >= roll.bonus.knowledge ? 1 : 0
  return { die, bonus, total: die + bonus, need: roll.need, success: die + bonus >= roll.need }
}

/** Chance of success in percent (for showing odds before rolling). */
export function successChance(roll, state) {
  const bonus = roll.bonus?.knowledge != null && state.knowledge >= roll.bonus.knowledge ? 1 : 0
  const faces = [1, 2, 3, 4, 5, 6].filter((d) => d + bonus >= roll.need).length
  return Math.round((faces / 6) * 100)
}

/** Effects applied the first time a passage is entered (e.g. a month's profit). */
export function enterPassage(state, passage) {
  if (!passage?.onEnter || state.visited.includes(passage.id)) return state
  return applyEffects(state, passage.onEnter, passage.chapterId)
}

/** Net worth across real accounts (the practice account isn't real money). */
export function netWorth(s) {
  return round2((s.cash || 0) + (s.savings || 0) + (s.invested || 0) + (s.stocks || 0))
}

const round2 = (v) => Math.round(v * 100) / 100
