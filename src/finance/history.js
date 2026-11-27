/**
 * Ten years of mocked market history, shaped after real assets (approximate
 * quarterly closes 2016–2026, from memory — not real data), scaled to the
 * game’s prices. Between anchors the path is a seeded Brownian bridge with a
 * realistic daily volatility, so the shape is real and the detail is invented.
 *
 *   LMN ← BTC   ORB ← ETH   KST ← ADA   (crypto: 24/7)
 *   LMRA ← NVDA   NRVK ← XOM   WRLD ← S&P 500   EURUSDC ← EUR/USD   (weekdays)
 *
 * The base is hourly; every other timeframe is built from it, so candles of
 * different sizes always agree. Minute candles are filled in inside each hour.
 */
const Q = {
  // 40 quarterly closes, Q3 2016 → Q2 2026
  btc: [610, 960, 1070, 2480, 4340, 13800, 6900, 6400, 6600, 3700, 4100, 10800, 8300, 7200, 6400, 9100, 10800, 29000, 58800, 35000, 43800, 46300, 45500, 19800, 19400, 16500, 28500, 30500, 27000, 42300, 71300, 62700, 63300, 93400, 82500, 107000, 114000, 88000, 80000, 74000],
  eth: [13, 8, 50, 270, 300, 750, 400, 450, 230, 133, 141, 290, 180, 130, 133, 226, 360, 737, 1920, 2270, 3000, 3680, 3280, 1070, 1330, 1196, 1820, 1930, 1670, 2280, 3500, 3400, 2600, 3330, 1820, 2490, 4140, 3000, 2600, 2400],
  ada: [0.02, 0.02, 0.02, 0.025, 0.03, 0.72, 0.22, 0.14, 0.08, 0.04, 0.06, 0.08, 0.04, 0.033, 0.026, 0.08, 0.1, 0.18, 1.2, 1.4, 2.13, 1.31, 1.14, 0.46, 0.43, 0.25, 0.39, 0.28, 0.25, 0.59, 0.65, 0.39, 0.36, 0.83, 0.65, 0.57, 0.8, 0.6, 0.55, 0.5],
  nvda: [1.7, 2.67, 2.72, 3.6, 4.47, 4.84, 5.8, 5.9, 7, 3.3, 4.5, 4.1, 4.35, 5.9, 6.6, 9.5, 13.5, 13.05, 13.3, 20, 20.7, 29.4, 27.3, 15.2, 12.1, 14.6, 27.8, 42.3, 43.5, 49.5, 90.4, 123.5, 121.4, 134.3, 108.4, 158, 186, 180, 175, 185],
  xom: [87, 90, 82, 81, 82, 84, 75, 83, 85, 68, 81, 77, 71, 70, 38, 45, 34, 41, 56, 63, 59, 61, 83, 86, 87, 110, 110, 107, 118, 100, 116, 115, 117, 108, 119, 108, 113, 117, 115, 118],
  spx: [2168, 2239, 2363, 2423, 2519, 2674, 2641, 2718, 2914, 2507, 2834, 2942, 2977, 3231, 2585, 3100, 3363, 3756, 3973, 4298, 4308, 4766, 4530, 3785, 3586, 3840, 4109, 4450, 4288, 4770, 5254, 5460, 5762, 5882, 5612, 6205, 6688, 6850, 6700, 6900],
  eurusd: [1.12, 1.05, 1.07, 1.14, 1.18, 1.2, 1.23, 1.17, 1.16, 1.15, 1.12, 1.14, 1.09, 1.12, 1.1, 1.12, 1.17, 1.22, 1.17, 1.19, 1.16, 1.14, 1.11, 1.05, 0.98, 1.07, 1.08, 1.09, 1.06, 1.1, 1.08, 1.07, 1.11, 1.04, 1.08, 1.17, 1.17, 1.17, 1.16, 1.08],
}
// model, today's price in the game, daily volatility, trades 24/7?
export const MODELS = {
  LMN: { shape: 'btc', price: 64000, vol: 0.035, always: true },
  ORB: { shape: 'eth', price: 3200, vol: 0.045, always: true },
  KST: { shape: 'ada', price: 1.2, vol: 0.055, always: true },
  LMRA: { shape: 'nvda', price: 120, vol: 0.03 },
  NRVK: { shape: 'xom', price: 40, vol: 0.017 },
  WRLD: { shape: 'spx', price: 100, vol: 0.011 },
  EURUSDC: { shape: 'eurusd', price: 1.08, vol: 0.004 },
}
export const TIMEFRAMES = ['3M', '1M', '1W', '5D', '3D', '1D', '1H', '15m', '1m']
const HOUR = 3600
const DAY = 86400
const YEARS = 10
const STOCK_HOURS = 7 // 13:30–20:00 UTC (9:30–16:00 New York), hourly bars
const STOCK_OPEN = 13.5 * HOUR

function rng(seed) {
  let a = seed >>> 0
  const u = () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = Math.imul(a ^ (a >>> 15), a | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  return { u, n: () => Math.sqrt(-2 * Math.log(u() + 1e-12)) * Math.cos(2 * Math.PI * u()) }
}
const hash = (s) => [...s].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261)
const isWeekday = (t) => {
  const d = new Date(t * 1000).getUTCDay()
  return d !== 0 && d !== 6
}

const cache = {}
/** End of the history: the start of the current hour (UTC). */
export const historyEnd = () => Math.floor(Date.now() / 1000 / HOUR) * HOUR

/** The hourly path: { t: times (bar start, s), c: closes } — built once per asset. */
function hourly(id) {
  if (cache[id]) return cache[id]
  const m = MODELS[id]
  const end = historyEnd()
  const day0 = Math.floor(end / DAY) * DAY - YEARS * 365 * DAY
  // the hourly bar starts on trading days
  const times = []
  for (let d = day0; d <= end; d += DAY) {
    if (m.always) for (let h = 0; h < 24 && d + h * HOUR <= end; h++) times.push(d + h * HOUR)
    else if (isWeekday(d)) for (let h = 0; h < STOCK_HOURS && d + STOCK_OPEN + h * HOUR <= end; h++) times.push(d + STOCK_OPEN + h * HOUR)
  }
  const anchors = Q[m.shape]
  const scale = m.price / anchors.at(-1)
  const n = times.length
  const per = m.always ? 24 : STOCK_HOURS
  const sigma = m.vol / Math.sqrt(per)
  const r = rng(hash(id))
  const c = new Float64Array(n)
  // anchors evenly spaced over the bars; a Brownian bridge (in log) between them
  const seg = (n - 1) / (anchors.length - 1)
  for (let a = 0; a < anchors.length - 1; a++) {
    const i0 = Math.round(a * seg), i1 = Math.round((a + 1) * seg)
    const l0 = Math.log(anchors[a] * scale), l1 = Math.log(anchors[a + 1] * scale)
    const k = i1 - i0
    const w = [0]
    for (let j = 1; j <= k; j++) w.push(w[j - 1] + r.n() * sigma)
    for (let j = 0; j <= k; j++) c[i0 + j] = Math.exp(l0 + ((l1 - l0) * j) / k + w[j] - (j / k) * w[k])
  }
  cache[id] = { t: times, c, sigma, per }
  return cache[id]
}

/** Hourly OHLC bars (the base for everything else). */
function hourBars(id) {
  const h = hourly(id)
  if (h.bars) return h.bars
  const r = rng(hash(id + ':wick'))
  const bars = new Array(h.t.length)
  for (let i = 0; i < h.t.length; i++) {
    const open = i ? h.c[i - 1] : h.c[0]
    const close = h.c[i]
    const wick = () => 1 + Math.abs(r.n()) * h.sigma * 0.5
    bars[i] = { time: h.t[i], open, close, high: Math.max(open, close) * wick(), low: Math.min(open, close) / wick() }
  }
  h.bars = bars
  return bars
}

/** Group bars by a key function into OHLC candles. */
function group(bars, keyOf) {
  const out = []
  let cur = null, key = null
  for (const b of bars) {
    const k = keyOf(b.time)
    if (k !== key) {
      if (cur) out.push(cur)
      cur = { time: b.time, open: b.open, high: b.high, low: b.low, close: b.close }
      key = k
    } else {
      cur.high = Math.max(cur.high, b.high)
      cur.low = Math.min(cur.low, b.low)
      cur.close = b.close
    }
  }
  if (cur) out.push(cur)
  return out
}
const dayKey = (t) => Math.floor(t / DAY)
const dayStart = (bars) => bars.map((b) => ({ ...b, time: Math.floor(b.time / DAY) * DAY }))

/** Daily candles for the whole history. */
export function daily(id) {
  const h = hourly(id)
  if (!h.daily) h.daily = dayStart(group(hourBars(id), dayKey))
  return h.daily
}

/** Minute bars inside the last `days` days, filled in between hourly points. */
function minutes(id, days) {
  const bars = hourBars(id)
  const m = MODELS[id]
  const from = historyEnd() - days * DAY
  const r = rng(hash(`${id}:min:${Math.floor(from / DAY)}`))
  const out = []
  for (const hb of bars) {
    if (hb.time < from) continue
    const steps = 60
    const sigma = hourly(id).sigma / Math.sqrt(steps)
    const w = [0]
    for (let j = 1; j <= steps; j++) w.push(w[j - 1] + r.n() * sigma)
    const l0 = Math.log(hb.open), l1 = Math.log(hb.close)
    let prev = hb.open
    for (let j = 1; j <= steps; j++) {
      // the path stays inside the hour's own high/low, so timeframes agree
      const close = Math.min(hb.high, Math.max(hb.low, Math.exp(l0 + ((l1 - l0) * j) / steps + w[j] - (j / steps) * w[steps])))
      const wick = 1 + Math.abs(r.n()) * sigma * 0.4
      out.push({
        time: hb.time + (j - 1) * 60,
        open: prev,
        close,
        high: Math.min(hb.high, Math.max(prev, close) * wick),
        low: Math.max(hb.low, Math.min(prev, close) / wick),
      })
      prev = close
    }
    if (!m.always && hb === bars.at(-1)) break
  }
  return out
}

/** Candles for a timeframe: '3M' | '1M' | '1W' | '5D' | '3D' | '1D' | '1H' | '15m' | '1m'. */
export function candles(id, tf = '1D') {
  const h = hourly(id)
  h.tf ??= {}
  if (h.tf[tf]) return h.tf[tf]
  let out
  const d = () => daily(id)
  const chunk = (n) => d().reduce((acc, b, i) => (i % n ? acc.at(-1).push(b) : acc.push([b]), acc), []).map((g) => ({
    time: g[0].time, open: g[0].open, close: g.at(-1).close, high: Math.max(...g.map((b) => b.high)), low: Math.min(...g.map((b) => b.low)),
  }))
  if (tf === '1D') out = d()
  else if (tf === '3D') out = chunk(3)
  else if (tf === '5D') out = chunk(5)
  else if (tf === '1W') out = group(d(), (t) => Math.floor((t / DAY + 3) / 7)) // weeks start on Monday
  else if (tf === '1M') out = group(d(), (t) => new Date(t * 1000).toISOString().slice(0, 7))
  else if (tf === '3M') out = group(d(), (t) => { const x = new Date(t * 1000); return `${x.getUTCFullYear()}Q${Math.floor(x.getUTCMonth() / 3)}` })
  else if (tf === '1H') out = hourBars(id).filter((b) => b.time >= historyEnd() - 120 * DAY)
  else if (tf === '15m') out = group(minutes(id, 10), (t) => Math.floor(t / 900))
  else if (tf === '1m') out = minutes(id, 1)
  // monthly/quarterly/weekly groups start on their first trading day; keep times unique and rising
  h.tf[tf] = out
  return out
}

/** Bar length in seconds (for live updates), null for calendar timeframes. */
export const BAR_SECONDS = { '1m': 60, '15m': 900, '1H': HOUR, '1D': DAY, '3D': 3 * DAY, '5D': 5 * DAY, '1W': 7 * DAY }

/** Month-end closes for the last `months` months (for strategy tests). */
export function monthlyCloses(id, months) {
  return candles(id, '1M').slice(-months).map((b) => b.close)
}

/** Today’s price at the end of the history. */
export const lastClose = (id) => hourly(id).c.at(-1)

/** Close one day ago (for the 24h change). */
export function dayAgo(id) {
  const h = hourly(id)
  return h.c[Math.max(0, h.c.length - 1 - h.per)]
}
