/**
 * Finance formulas used by the story's tasks — and by the tests, so every
 * task answer is computed, never typed in by hand.
 */

/** Compound growth: P·(1 + r/n)^(n·t). rate as a percent (5 = 5%). */
export function compound(principal, ratePct, years, timesPerYear = 1) {
  const r = ratePct / 100
  return principal * (1 + r / timesPerYear) ** (timesPerYear * years)
}

/** Simple interest: P·(1 + r·t). */
export function simple(principal, ratePct, years) {
  return principal * (1 + (ratePct / 100) * years)
}

/** Years to double, quick estimate: 72 / rate%. */
export const ruleOf72 = (ratePct) => 72 / ratePct

/** Real return (Fisher): (1 + nominal) / (1 + inflation) − 1, in percent. */
export function realReturn(nominalPct, inflationPct) {
  return ((1 + nominalPct / 100) / (1 + inflationPct / 100) - 1) * 100
}

/** What a sum buys after `years` of inflation, in today's money. */
export function purchasingPower(amount, inflationPct, years) {
  return amount / (1 + inflationPct / 100) ** years
}

/** Monthly result: income − sum(expenses). */
export const monthlyResult = (income, expenses) => income - expenses.reduce((s, x) => s + x, 0)

/**
 * Fixed-fractional position sizing — the same formula as Key App's
 * position sizing calculator: units = floor((account × risk%) / |entry − stop|).
 * Rounds DOWN, so the real risk never exceeds the chosen risk.
 */
export function sizePosition({ account, riskPct, entry, stop, decimals = 0 }) {
  const riskAmount = (Number(account) || 0) * ((Number(riskPct) || 0) / 100)
  const distance = Math.abs((Number(entry) || 0) - (Number(stop) || 0))
  if (!(distance > 0) || !(riskAmount > 0)) return null
  const f = 10 ** decimals
  const units = Math.floor((riskAmount / distance) * f + 1e-9) / f
  return { riskAmount, distance, units, value: units * entry, actualRisk: units * distance }
}

/** Round to cents. */
export const cents = (v) => Math.round(v * 100) / 100

/** Price-to-earnings: how many years of today's profit the price pays for. */
export const peRatio = (price, earningsPerShare) => price / earningsPerShare

/** Value of a portfolio after each part moves by its own percent. */
export const portfolioValue = (parts) => parts.reduce((sum, p) => sum + p.amount * (1 + p.changePct / 100), 0)

/** A monthly rate compounded over a year, as a yearly percent. */
export const annualizeMonthly = (monthlyPct, months = 12) => ((1 + monthlyPct / 100) ** months - 1) * 100

/** Simple average. */
export const average = (values) => values.reduce((s, v) => s + v, 0) / values.length

/** Compound growth with a monthly contribution (added once a year, 12×). */
export function compoundWithContributions(principal, ratePct, years, monthly = 0) {
  const r = ratePct / 100
  const yearly = monthly * 12
  if (r === 0) return principal + yearly * years
  return principal * (1 + r) ** years + yearly * (((1 + r) ** years - 1) / r)
}

/**
 * R-multiple: profit measured in units of the initial risk.
 * side 'long' (profit when price rises) or 'short'.
 */
export function rMultiple({ entry, stop, target, exit = null, side = 'long' }) {
  const dir = side === 'short' ? -1 : 1
  const risk = (entry - stop) * dir
  if (!(risk > 0)) return null
  const reward = target != null ? (target - entry) * dir : null
  const rr = reward != null ? reward / risk : null
  const result = exit != null ? ((exit - entry) * dir) / risk : null
  // win rate needed to break even with this reward:risk
  const breakEvenWinRate = rr != null && rr > 0 ? 1 / (1 + rr) : null
  return { risk, reward, rr, result, breakEvenWinRate }
}

/** Stop-loss price: by percent, by ATR multiple, or just below/above a level. */
export function stopPrice({ entry, method = 'percent', percent = 5, atr = 0, multiplier = 2, level = 0, buffer = 0.5, side = 'long' }) {
  const dir = side === 'short' ? -1 : 1
  if (method === 'percent') return entry * (1 - (dir * percent) / 100)
  if (method === 'atr') return entry - dir * atr * multiplier
  return level * (1 - (dir * buffer) / 100) // a little beyond support/resistance
}

/**
 * Consolidations: stretches of at least `window` bars where the whole range
 * (high − low) stays within `maxRangePct` % of the low. Overlapping stretches
 * merge. Each result says how price left the range: 'up', 'down' or null.
 */
export function findConsolidations(prices, window = 10, maxRangePct = 6) {
  const zones = []
  let i = 0
  while (i + window <= prices.length) {
    const slice = prices.slice(i, i + window)
    let low = Math.min(...slice), high = Math.max(...slice)
    if ((high - low) / low <= maxRangePct / 100) {
      let end = i + window - 1
      while (end + 1 < prices.length) {
        const p = prices[end + 1]
        const nl = Math.min(low, p), nh = Math.max(high, p)
        if ((nh - nl) / nl > maxRangePct / 100) break
        low = nl; high = nh; end++
      }
      const next = prices[end + 1]
      const breakout = next == null ? null : next > high ? 'up' : next < low ? 'down' : null
      zones.push({ start: i, end, low, high, breakout })
      i = end + 1
    } else i++
  }
  return zones
}

/** A price series with trends and sideways stretches (seeded, reproducible). */
export function samplePrices(seed = 1, length = 120, start = 100) {
  let a = seed >>> 0
  const rand = () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = Math.imul(a ^ (a >>> 15), a | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  const out = [start]
  let drift = 0, regime = 0
  for (let i = 1; i < length; i++) {
    if (regime <= 0) {
      // switch between trend up, trend down and sideways
      const r = rand()
      // gentle trends and frequent sideways stretches, like real markets
      drift = r < 0.35 ? 0.55 : r < 0.6 ? -0.5 : 0
      regime = 10 + Math.floor(rand() * 18)
    }
    regime--
    const noise = (rand() - 0.5) * (drift === 0 ? 1.4 : 2.4)
    out.push(Math.max(5, out[i - 1] * (1 + (drift + noise) / 100)))
  }
  return out.map((p) => Math.round(p * 100) / 100)
}
