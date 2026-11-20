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
