/**
 * A practice crypto market that runs entirely in the browser (no server).
 * Invented coins, prices from a seeded random walk; market orders, fees,
 * average entry price, stop-loss and take-profit — the ideas of Key App's
 * trader (USDC balance, 0.0095% fee, size by risk), without the backend.
 */
export const FEE_RATE = 0.0095 / 100
export const START_USDC = 10000
export const COINS = [
  { id: 'LMN', name: 'Lumen', price: 64000, vol: 0.012 },
  { id: 'ORB', name: 'Orbit', price: 3200, vol: 0.018 },
  { id: 'KST', name: 'Kestrel', price: 1.2, vol: 0.03 },
]

// The companies from the story — shares trade in whole units
export const STOCKS = [
  { id: 'NRVK', name: 'Norvik Energy', price: 40, vol: 0.006, pe: 8, dividend: 4.5, whole: true },
  { id: 'LMRA', name: 'Lumora Tech', price: 120, vol: 0.022, pe: 80, dividend: 0, whole: true },
  { id: 'WRLD', name: 'World Index Fund', price: 100, vol: 0.004, fee: 0.1, whole: true },
]
export const MARKETS = { crypto: COINS, stocks: STOCKS }
export const INSTRUMENTS = [...COINS, ...STOCKS]

const round = (v, d = 8) => Math.round(v * 10 ** d) / 10 ** d

/** Next price: a small random step with a slight, slowly changing drift. */
export function nextPrice(price, vol, rand) {
  const step = (rand() - 0.5) * 2 * vol
  return Math.max(price * 0.2, round(price * (1 + step), price < 10 ? 5 : 2))
}

// Fiat ⇄ stablecoin, as in Key App: the crypto account starts in euros,
// which are converted to USDC (a dollar stablecoin) before buying crypto.
export const EUR_USDC = { id: 'EURUSDC', name: 'EUR/USDC', price: 1.08, vol: 0.0006 }
export const START_EUR = 10000

/** kind 'crypto': 10 000 € and 0 USDC (convert first); 'stocks': 10 000 $ cash. */
export const emptyWallet = (kind = 'stocks') =>
  kind === 'crypto' ? { eur: START_EUR, usdc: 0, positions: {}, history: [] } : { usdc: START_USDC, positions: {}, history: [] }

/**
 * Convert between euros and USDC at `rate` (USDC per 1 EUR), minus the fee.
 * from 'EUR': spend `amount` € → get USDC;  from 'USDC': spend `amount` USDC → get €.
 */
export function convert(wallet, { from, amount, rate, time = Date.now() }) {
  amount = Number(amount)
  if (!(amount > 0) || !(rate > 0)) return { error: 'amount' }
  const w = { ...wallet, eur: wallet.eur || 0, history: [...wallet.history] }
  if (from === 'EUR') {
    if (amount > w.eur + 1e-9) return { error: 'funds' }
    const got = amount * rate * (1 - FEE_RATE)
    w.eur = round(w.eur - amount, 2)
    w.usdc = round(w.usdc + got, 2)
    w.history.unshift({ time, side: 'convert', from: 'EUR', to: 'USDC', units: amount, got: round(got, 2), price: rate })
  } else {
    if (amount > w.usdc + 1e-9) return { error: 'funds' }
    const got = (amount / rate) * (1 - FEE_RATE)
    w.usdc = round(w.usdc - amount, 2)
    w.eur = round(w.eur + got, 2)
    w.history.unshift({ time, side: 'convert', from: 'USDC', to: 'EUR', units: amount, got: round(got, 2), price: rate })
  }
  w.history = w.history.slice(0, 50)
  return { wallet: w }
}

/** Market order. side 'buy' | 'sell'; returns { wallet } or { error }. */
export function placeOrder(wallet, { coin, side, units, price, stop = null, target = null, reason = 'manual', why = '', time = Date.now() }) {
  units = Number(units)
  if (!(units > 0) || !(price > 0)) return { error: 'amount' }
  if (STOCKS.some((s) => s.id === coin) && !Number.isInteger(units)) return { error: 'whole' }
  const w = { ...wallet, positions: { ...wallet.positions }, history: [...wallet.history] }
  const pos = w.positions[coin] || { units: 0, avg: 0, stop: null, target: null }
  const value = units * price
  const fee = value * FEE_RATE
  if (side === 'buy') {
    if (value + fee > w.usdc + 1e-9) return { error: 'funds' }
    w.usdc = round(w.usdc - value - fee, 2)
    const total = pos.units + units
    w.positions[coin] = { units: round(total), avg: round((pos.units * pos.avg + value) / total, 6), stop: stop ?? pos.stop, target: target ?? pos.target }
  } else {
    if (units > pos.units + 1e-12) return { error: 'units' }
    w.usdc = round(w.usdc + value - fee, 2)
    const left = round(pos.units - units)
    if (left > 1e-10) w.positions[coin] = { ...pos, units: left }
    else delete w.positions[coin]
  }
  const pnl = side === 'sell' ? round((price - pos.avg) * units - fee, 2) : null
  w.history.unshift({ time, coin, side, units, price, fee: round(fee, 4), pnl, reason, why: String(why || '').slice(0, 140) })
  w.history = w.history.slice(0, 50)
  return { wallet: w }
}

/** Close positions whose stop-loss or take-profit was reached. */
export function checkStops(wallet, prices, time = Date.now()) {
  let w = wallet
  const hits = []
  for (const [coin, pos] of Object.entries(wallet.positions)) {
    const p = prices[coin]
    const reason = pos.stop != null && p <= pos.stop ? 'stop' : pos.target != null && p >= pos.target ? 'target' : null
    if (reason) {
      const r = placeOrder(w, { coin, side: 'sell', units: pos.units, price: p, reason, time })
      if (r.wallet) {
        w = r.wallet
        hits.push({ coin, reason, pnl: w.history[0].pnl })
      }
    }
  }
  return { wallet: w, hits }
}

/** Total value in USDC (or $): cash + positions + euros at the current rate. */
export function equity(wallet, prices) {
  const assets = Object.entries(wallet.positions).reduce((s, [c, p]) => s + p.units * (prices[c] || 0), 0)
  return round(wallet.usdc + assets + (wallet.eur || 0) * (prices.EURUSDC || EUR_USDC.price), 2)
}
