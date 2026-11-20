import assert from 'node:assert/strict'
import { compound, simple, ruleOf72, realReturn, purchasingPower, monthlyResult, sizePosition, cents, peRatio, portfolioValue, annualizeMonthly, average } from '../src/finance/formulas.js'

assert.equal(cents(compound(1000, 5, 3)), 1157.63)
assert.equal(cents(compound(1000, 5, 30)), 4321.94)
assert.equal(simple(1000, 5, 30), 2500)
assert.equal(ruleOf72(6), 12)
assert.equal(realReturn(3, 5).toFixed(2), '-1.90')
assert.equal(cents(purchasingPower(1000, 5, 1)), 952.38)
assert.equal(monthlyResult(2400, [900, 1100, 150]), 250)
// Same example as Key App's calculator: 15 000, 1%, entry 100, stop 83 → 8 units
assert.equal(sizePosition({ account: 15000, riskPct: 1, entry: 100, stop: 83 }).units, 8)
assert.equal(sizePosition({ account: 2000, riskPct: 1, entry: 40, stop: 36 }).units, 5)
assert.equal(sizePosition({ account: 2000, riskPct: 1, entry: 40, stop: 40 }), null)
for (let i = 0; i < 5000; i++) {
  const account = Math.random() * 1e5, riskPct = Math.random() * 3, entry = 1 + Math.random() * 500, stop = entry * (0.5 + Math.random())
  const r = sizePosition({ account, riskPct, entry, stop, decimals: i % 3 })
  if (r) assert.ok(r.actualRisk <= r.riskAmount + 1e-6, 'never risks more than chosen')
}
assert.equal(peRatio(120, 1.5), 80)
assert.equal(peRatio(40, 5), 8)
assert.equal(portfolioValue([{ amount: 200, changePct: -50 }, { amount: 200, changePct: 10 }, { amount: 200, changePct: 10 }]), 540)
assert.equal(portfolioValue([{ amount: 600, changePct: -50 }]), 300)
assert.equal(annualizeMonthly(10).toFixed(2), '213.84')
assert.equal(cents(average([250, 310, 240])), 266.67)
console.log('finance formulas: all checks passed')

// Ten years later: compound projections and the leaks
import { tenYears, leaks } from '../src/story/epilogue.js'
const s10 = { cash: 1000, savings: 500, invested: 1000, stocks: 600, flags: { fomo: true, panicSold: true }, visited: [] }
const ty = tenYears(s10)
assert.equal(ty.accounts.find((a) => a.key === 'stocks').later, Math.round(600 * 1.07 ** 10))
assert.equal(ty.accounts.find((a) => a.key === 'cash').later, 1000)
assert.equal(leaks(s10).map((x) => x.id).join(','), 'megamoon,panic')
assert.equal(ty.lost[0].later, Math.round(200 * 1.07 ** 10))
console.log('ten-years epilogue: all checks passed')
