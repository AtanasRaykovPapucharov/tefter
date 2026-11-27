/**
 * Invented but internally consistent financial statements for the story's
 * companies (amounts in millions of dollars, per-share in dollars).
 * Norvik: P/E 8 at $40.  Lumora: P/E 80 at $120.  The index fund holds hundreds.
 */
export const COMPANIES = {
  NRVK: {
    name: 'Norvik Energy',
    shares: 100,
    years: [2022, 2023, 2024, 2025, 2026],
    revenue: [3600, 3750, 3880, 3960, 4050],
    netIncome: [430, 455, 470, 485, 500],
    freeCashFlow: [390, 410, 425, 440, 450],
    dividendPerShare: 1.8,
    debt: 1200,
    cash: 300,
    equity: 3000,
    moat: 'grid',
  },
  LMRA: {
    name: 'Lumora Tech',
    shares: 50,
    years: [2022, 2023, 2024, 2025, 2026],
    revenue: [290, 410, 560, 720, 900],
    netIncome: [-60, -25, 10, 40, 75],
    freeCashFlow: [-140, -110, -80, -55, -40],
    dividendPerShare: 0,
    debt: 1400,
    cash: 200,
    equity: 500,
    moat: 'hype',
  },
}

const last = (a) => a[a.length - 1]

/** Key ratios from the statements and the current price. */
export function metrics(c, price) {
  const eps = last(c.netIncome) / c.shares
  const fcfPerShare = last(c.freeCashFlow) / c.shares
  const growth = ((last(c.revenue) / c.revenue[0]) ** (1 / (c.revenue.length - 1)) - 1) * 100
  return {
    eps,
    pe: eps > 0 ? price / eps : null,
    dividendYield: (c.dividendPerShare / price) * 100,
    payout: eps > 0 ? (c.dividendPerShare / eps) * 100 : null,
    debtToEquity: c.debt / c.equity,
    netDebt: c.debt - c.cash,
    margin: (last(c.netIncome) / last(c.revenue)) * 100,
    revenueGrowth: growth,
    fcfPerShare,
  }
}

/**
 * The investor checklist (as in Key App): each check passes or fails.
 * Returns [{ id, pass }].
 */
export function checklist(c, price) {
  const m = metrics(c, price)
  return [
    { id: 'profitable', pass: last(c.netIncome) > 0 },
    { id: 'growing', pass: m.revenueGrowth > 0 },
    { id: 'cashFlow', pass: last(c.freeCashFlow) > 0 },
    { id: 'debt', pass: m.debtToEquity < 1 },
    { id: 'valuation', pass: m.pe != null && m.pe < 25 },
    { id: 'dividend', pass: c.dividendPerShare === 0 ? null : m.payout < 70 },
  ]
}

/**
 * Discounted cash flow, per share: free cash flow grows at `growth`% for
 * `years`, then at `terminal`% forever; everything is discounted at `discount`%.
 * Net debt is subtracted. Returns null when the model makes no sense.
 */
export function dcf({ fcfPerShare, growth, years = 10, terminal = 2, discount = 9, netDebtPerShare = 0 }) {
  const g = growth / 100, r = discount / 100, tg = terminal / 100
  if (!(r > tg) || !(fcfPerShare > 0)) return null
  let pv = 0
  let f = fcfPerShare
  for (let y = 1; y <= years; y++) {
    f *= 1 + g
    pv += f / (1 + r) ** y
  }
  const terminalValue = (f * (1 + tg)) / (r - tg)
  pv += terminalValue / (1 + r) ** years
  return pv - netDebtPerShare
}

/** How far the price is below (+) or above (−) the estimated value, in %. */
export const marginOfSafety = (value, price) => (value ? ((value - price) / value) * 100 : null)
