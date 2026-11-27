import { computed, onBeforeUnmount, onMounted, reactive } from 'vue'
import { MODELS, candles as historyCandles, lastClose, dayAgo, BAR_SECONDS } from 'src/finance/history'

/**
 * One shared market for the Trader, the Wallet and the Analysis: ten years of
 * mocked history (real shapes), then live prices that keep moving every second.
 * No server.
 */
const IDS = Object.keys(MODELS)
const prices = reactive(Object.fromEntries(IDS.map((id) => [id, lastClose(id)])))
const listeners = new Set()
let users = 0
let timer = null

// a gentle random step per second (a small slice of the daily volatility)
function step(id) {
  const v = MODELS[id].vol * 0.04
  const r = (Math.random() - 0.5) * 2 * v
  prices[id] = Math.max(lastClose(id) * 0.2, prices[id] * (1 + r))
}
function tick() {
  IDS.forEach(step)
  listeners.forEach((fn) => fn(prices))
}

/** History candles for a timeframe, with the live price folded into the last bar. */
export function candlesFor(id, tf) {
  const base = historyCandles(id, tf)
  if (!base.length) return base
  const out = base.slice()
  const last = out.at(-1)
  const p = prices[id]
  out[out.length - 1] = { ...last, close: p, high: Math.max(last.high, p), low: Math.min(last.low, p) }
  return out
}

/**
 * The bar to show for the live price on a timeframe: a new bar when the
 * current one has run out (minutes, hours…), otherwise the last bar updated.
 */
export function liveBar(id, tf, last) {
  const p = prices[id]
  const len = BAR_SECONDS[tf]
  const now = Math.floor(Date.now() / 1000)
  if (len && len <= 3600 && now >= last.time + len) {
    const time = last.time + Math.floor((now - last.time) / len) * len
    return { time, open: last.close, high: Math.max(last.close, p), low: Math.min(last.close, p), close: p }
  }
  return { ...last, close: p, high: Math.max(last.high, p), low: Math.min(last.low, p) }
}

/** Use the market in a component; `onTick(prices)` runs every second. */
export function useMarket(onTick) {
  onMounted(() => {
    if (onTick) listeners.add(onTick)
    if (users++ === 0) timer = setInterval(tick, 1000)
  })
  onBeforeUnmount(() => {
    if (onTick) listeners.delete(onTick)
    if (--users === 0) clearInterval(timer)
  })
  const change = (id) => (prices[id] / dayAgo(id) - 1) * 100
  // a real computed ref, so templates unwrap it (prices[id]) and scripts use prices.value[id]
  return { prices: computed(() => prices), change }
}
