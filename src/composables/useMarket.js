import { computed, onBeforeUnmount, onMounted, reactive } from 'vue'
import { INSTRUMENTS, EUR_USDC, nextPrice } from 'src/finance/trader'

/**
 * One shared, simulated market for the Trader and the Wallet: prices tick once
 * a second while any of them is on screen. No server — invented data.
 */
const ALL = [...INSTRUMENTS, EUR_USDC]
let clock = Math.floor(Date.now() / 1000) - 60
const candle = (time, open, close, vol) => {
  const wick = () => 1 + Math.random() * vol * 0.6
  return { time, open, close, high: Math.max(open, close) * wick(), low: Math.min(open, close) / wick() }
}
const candles = {}
const series = reactive(Object.fromEntries(ALL.map((c) => {
  const closes = [c.price]
  for (let i = 1; i < 60; i++) closes.push(nextPrice(closes[i - 1], c.vol, Math.random))
  candles[c.id] = closes.map((cl, i) => candle(clock + i, i ? closes[i - 1] : cl, cl, c.vol))
  return [c.id, closes]
})))
clock += 60

const prices = computed(() => Object.fromEntries(ALL.map((c) => [c.id, series[c.id].at(-1)])))
const listeners = new Set()
let users = 0
let timer = null

function tick() {
  clock += 1
  const fresh = {}
  for (const c of ALL) {
    const s = series[c.id]
    const prev = s.at(-1)
    s.push(nextPrice(prev, c.vol, Math.random))
    if (s.length > 60) s.shift()
    fresh[c.id] = candle(clock, prev, s.at(-1), c.vol)
    candles[c.id].push(fresh[c.id])
    if (candles[c.id].length > 300) candles[c.id].shift()
  }
  listeners.forEach((fn) => fn(fresh))
}

/** Use the market in a component; `onTick(newCandles)` runs every second. */
export function useMarket(onTick) {
  onMounted(() => {
    if (onTick) listeners.add(onTick)
    if (users++ === 0) timer = setInterval(tick, 1000)
  })
  onBeforeUnmount(() => {
    if (onTick) listeners.delete(onTick)
    if (--users === 0) clearInterval(timer)
  })
  const change = (id) => (series[id].at(-1) / series[id][0] - 1) * 100
  return { series, candles, prices, change }
}
