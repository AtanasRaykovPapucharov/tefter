/**
 * "Ten years later": the reader's real accounts grown with compound interest,
 * and what the money that leaked away would have become in an index fund.
 */
import { L } from './helpers.js'
import { compound } from '../finance/formulas.js'

export const YEARS = 10
// crypto: no honest forecast exists, so it is shown at today’s value
export const RATES = { cash: 0, savings: 2, invested: 4, stocks: 7, crypto: 0 }
export const INFLATION = 2.5

const ACCOUNT_LABEL = {
  cash: L('В касата (без лихва)', 'In the drawer (no interest)'),
  savings: L('Авариен фонд (2%)', 'Emergency fund (2%)'),
  invested: L('Депозит (4%)', 'Deposit (4%)'),
  stocks: L('Акции и фондове (7%)', 'Shares and funds (7%)'),
  crypto: L('Крипто (без прогноза)', 'Crypto (no forecast)'),
}

/** Money lost to mistakes during the story (only what really happened). */
export function leaks(state) {
  const f = state.flags
  const v = (id) => state.visited.includes(id)
  const out = []
  if (f.fomo && !f.megamoonWin) out.push({ id: 'megamoon', label: L('МЕГАМУН', 'MEGAMOON'), amount: 200 })
  if (f.goldenCircle && !v('ch6-out')) out.push({ id: 'ponzi', label: L('„Златен кръг“', '“Golden Circle”'), amount: f.greedy ? 800 : 300 })
  if (v('ch5-luna-loss')) out.push({ id: 'luna', label: L('Лумора Тех', 'Lumora Tech'), amount: 360 })
  if (f.panicSold) out.push({ id: 'panic', label: L('Продажба в паника', 'Panic selling'), amount: f.smallFund ? 40 : 120 })
  if (f.phished) out.push({ id: 'phishing', label: L('Фишинг', 'Phishing'), amount: f.phishedAmount ?? 150 })
  if (f.fastLoan) out.push({ id: 'loan', label: L('Лихва по бързия кредит', 'Quick-loan interest'), amount: 60 })
  if (f.soldBookCheap) out.push({ id: 'book', label: L('Книгата, продадена евтино', 'The book sold cheaply'), amount: 100 })
  if (f.seedScam) out.push({ id: 'seed', label: L('Думите, дадени на „поддръжката“', 'The words given to “support”'), amount: state.vars?.['ch6-crypto']?.now || 1500 })
  if (v('ch5t-burn') && f.realAccount) out.push({ id: 'stop', label: L('Преместен стоп-лос', 'Moved stop-loss'), amount: 90 }) // 30% of the 300 € account
  return out
}

export function tenYears(state) {
  const accounts = Object.keys(RATES)
    .map((k) => ({ key: k, label: ACCOUNT_LABEL[k], now: Math.max(0, state[k] || 0), later: Math.round(compound(Math.max(0, state[k] || 0), RATES[k], YEARS)) }))
    .filter((a) => a.now > 0)
  const totalNow = accounts.reduce((s, a) => s + a.now, 0)
  const totalLater = accounts.reduce((s, a) => s + a.later, 0)
  // what today's euros will really buy in ten years
  const realLater = Math.round(totalLater / (1 + INFLATION / 100) ** YEARS)
  const lost = leaks(state).map((x) => ({ ...x, later: Math.round(compound(x.amount, RATES.stocks, YEARS)) }))
  return { accounts, totalNow: Math.round(totalNow), totalLater, realLater, lost, lostLater: lost.reduce((s, x) => s + x.later, 0) }
}
