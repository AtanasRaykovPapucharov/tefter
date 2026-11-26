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

// Tools
import { compoundWithContributions, rMultiple, stopPrice, findConsolidations, samplePrices } from '../src/finance/formulas.js'
assert.equal(Math.round(compoundWithContributions(1000, 0, 10, 100)), 1000 + 12000)
assert.equal(Math.round(compoundWithContributions(1000, 7, 10, 0)), Math.round(1000 * 1.07 ** 10))
let r = rMultiple({ entry: 50, stop: 45, target: 65 })
assert.equal(r.risk, 5); assert.equal(r.reward, 15); assert.equal(r.rr, 3); assert.equal(r.breakEvenWinRate, 0.25)
assert.equal(rMultiple({ entry: 50, stop: 45, target: 65, exit: 40 }).result, -2) // gap through the stop: −2R
assert.equal(rMultiple({ entry: 50, stop: 55, target: 40, side: 'short' }).rr, 2)
assert.equal(rMultiple({ entry: 50, stop: 55, target: 65 }), null) // stop on the wrong side
assert.equal(stopPrice({ entry: 100, method: 'percent', percent: 5 }), 95)
assert.equal(stopPrice({ entry: 100, method: 'atr', atr: 2, multiplier: 1.5 }), 97)
assert.equal(stopPrice({ entry: 100, method: 'level', level: 90, buffer: 1 }), 89.1)
assert.equal(stopPrice({ entry: 100, method: 'percent', percent: 5, side: 'short' }), 105)
const flat = [100, 101, 100.5, 101.5, 100.2, 101, 100.8, 101.2, 100.4, 101, 112, 118]
const z = findConsolidations(flat, 5, 3)
assert.equal(z.length, 1); assert.equal(z[0].start, 0); assert.equal(z[0].end, 9); assert.equal(z[0].breakout, 'up')
assert.equal(findConsolidations([100, 110, 121, 133, 146, 160], 3, 3).length, 0)
const sp = samplePrices(7, 150)
assert.equal(sp.length, 150); assert.deepEqual(sp, samplePrices(7, 150)); assert.ok(sp.every((p) => p >= 5))
assert.ok(findConsolidations(sp, 8, 6).length >= 1, 'sample prices contain sideways stretches')
console.log('tools (R-multiple, stop-loss, consolidation, contributions): all checks passed')

// Practice trader
import { placeOrder, checkStops, equity, emptyWallet, FEE_RATE } from '../src/finance/trader.js'
let w = emptyWallet()
let o = placeOrder(w, { coin: 'ORB', side: 'buy', units: 1, price: 3000, stop: 2850, target: 3300 })
assert.ok(o.wallet); w = o.wallet
assert.equal(w.usdc, Math.round((10000 - 3000 - 3000 * FEE_RATE) * 100) / 100)
o = placeOrder(w, { coin: 'ORB', side: 'buy', units: 1, price: 3200 }); w = o.wallet
assert.equal(w.positions.ORB.avg, 3100) // average entry
assert.equal(placeOrder(w, { coin: 'ORB', side: 'sell', units: 5, price: 3200 }).error, 'units')
assert.equal(placeOrder(w, { coin: 'LMN', side: 'buy', units: 1, price: 64000 }).error, 'funds')
let s = checkStops(w, { ORB: 2800 })
assert.equal(s.hits[0].reason, 'stop'); assert.ok(!s.wallet.positions.ORB)
assert.ok(s.hits[0].pnl < 0)
s = checkStops(w, { ORB: 3400 }); assert.equal(s.hits[0].reason, 'target'); assert.ok(s.hits[0].pnl > 0)
assert.ok(Math.abs(equity(w, { ORB: 3100 }) - (w.usdc + 2 * 3100)) < 0.01)
assert.equal(placeOrder(emptyWallet(), { coin: 'NRVK', side: 'buy', units: 2.5, price: 40 }).error, 'whole') // shares: whole units
assert.ok(placeOrder(emptyWallet(), { coin: 'NRVK', side: 'buy', units: 25, price: 40 }).wallet.positions.NRVK.units === 25)
// Fiat ⇄ stablecoin (Key App wallet)
import { convert, START_EUR } from '../src/finance/trader.js'
let cw = emptyWallet('crypto')
assert.equal(cw.eur, START_EUR); assert.equal(cw.usdc, 0)
assert.equal(placeOrder(cw, { coin: 'ORB', side: 'buy', units: 1, price: 3000 }).error, 'funds') // must convert first
cw = convert(cw, { from: 'EUR', amount: 1000, rate: 1.08 }).wallet
assert.equal(cw.eur, 9000); assert.equal(cw.usdc, Math.round(1080 * (1 - FEE_RATE) * 100) / 100)
assert.equal(convert(cw, { from: 'EUR', amount: 99999, rate: 1.08 }).error, 'funds')
const back = convert(cw, { from: 'USDC', amount: cw.usdc, rate: 1.08 }).wallet
assert.ok(back.eur < START_EUR && back.eur > START_EUR - 1) // the round trip costs two small fees
assert.equal(back.usdc, 0)
assert.ok(Math.abs(equity(cw, { EURUSDC: 1.08 }) - (9000 * 1.08 + cw.usdc)) < 0.01) // euros count in the total
console.log('practice trader (orders, fees, average entry, stop-loss, take-profit, whole shares, EUR ⇄ USDC): all checks passed')
