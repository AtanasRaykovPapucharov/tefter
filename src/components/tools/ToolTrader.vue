<script setup>
/** Practice crypto trader: invented coins, live simulated prices, no server. */
import { computed, ref, watch } from 'vue'
import { useQuasar } from 'quasar'
import { useLightweight } from 'src/composables/useLightweight'
import { C } from 'src/composables/chartTheme'
import { useLocalized } from 'src/composables/useLocalized'
import { MARKETS, INSTRUMENTS, placeOrder, checkStops, equity, START_USDC, START_EUR, EUR_USDC } from 'src/finance/trader'
import { useMarket, candlesFor, liveBar } from 'src/composables/useMarket'
import { TIMEFRAMES } from 'src/finance/history'
import { wallets, saveAccount, resetAccount } from 'src/composables/useAccounts'
import { toolsWindow, setTab } from 'src/composables/useToolsWindow'
import { sizePosition } from 'src/finance/formulas'
import NumField from './NumField.vue'
import Converter from './Converter.vue'

const { t, n } = useLocalized()
const $q = useQuasar()
// prices are in USDC (dollars), not euros
const usd = (v, { sign = false } = {}) =>
  `${sign && v > 0 ? '+' : v < 0 ? '−' : ''}${n(Math.abs(v), { maximumFractionDigits: Math.abs(v) < 10 ? 4 : 2, minimumFractionDigits: Math.abs(v) < 10 ? 2 : 2 })} $`
// shared with the Wallet: two practice accounts and one simulated market
const { prices, change } = useMarket(onTick)
// candle size: from quarterly to one-minute candles, ten years back
const tf = computed({ get: () => toolsWindow.tf || '1D', set: (v) => (toolsWindow.tf = v) })
let lastBar = null
// two markets: crypto (24/7, fractions) and the story's stocks (whole shares)
const market = computed({ get: () => toolsWindow.traderMode || 'crypto', set: (v) => (toolsWindow.traderMode = v) })
const list = computed(() => MARKETS[market.value])
const coin = ref(toolsWindow.coin || (market.value === 'stocks' ? 'NRVK' : 'ORB'))
const info = computed(() => INSTRUMENTS.find((c) => c.id === coin.value))
const whole = computed(() => Boolean(info.value?.whole))
const wallet = computed({ get: () => wallets[market.value].value, set: (w) => (wallets[market.value].value = w) })
const save = (m = market.value) => saveAccount(m)
const cashLabel = computed(() => (market.value === 'stocks' ? t('trader.cashStocks') : 'USDC'))
const cashUnit = computed(() => (market.value === 'stocks' ? '$' : 'USDC'))
// the crypto account starts in euros: no USDC yet → convert first in the Wallet
const needsUsdc = computed(() => market.value === 'crypto' && wallet.value.usdc < 1 && side.value === 'buy')
const startValue = computed(() => (market.value === 'crypto' ? START_EUR * EUR_USDC.price : START_USDC))
function toWallet() {
  setTab('wallet')
}
const price = computed(() => prices.value[coin.value])
const note = ref(null)
function onTick(fresh) {
  if (priceSeries && lastBar) {
    lastBar = liveBar(coin.value, tf.value, lastBar)
    priceSeries.update(lastBar)
  }
  checkAlerts()
  for (const m of ['crypto', 'stocks']) {
    const r = checkStops(wallets[m].value, prices.value)
    if (r.hits.length) {
      wallets[m].value = r.wallet
      save(m)
      const h = r.hits[0]
      note.value = { kind: h.pnl >= 0 ? 'gain' : 'loss', text: t(`trader.${h.reason}Hit`, { coin: h.coin, pnl: usd(h.pnl, { sign: true }) }) }
    }
  }
}

// order form
const side = ref('buy')
const units = ref(0.5)
const stop = ref(0)
const target = ref(0)
const riskPct = ref(1)
const pos = computed(() => wallet.value.positions[coin.value])
const dec = (p) => (p < 10 ? 4 : 2)
function sizeByRisk() {
  const r = sizePosition({ account: equity(wallet.value, prices.value), riskPct: riskPct.value, entry: price.value, stop: stop.value, decimals: whole.value ? 0 : 4 })
  if (r) units.value = r.units
  else note.value = { kind: 'loss', text: t('trader.needStop') }
}
function fraction(f) {
  const step = whole.value ? 1 : 1e4
  units.value = side.value === 'buy'
    ? Math.floor(((wallet.value.usdc * f) / (price.value * 1.0001)) * step) / step
    : Math.floor((pos.value?.units || 0) * f * step) / step
}
// Price alerts (Key App's watchers): tell me when the price crosses a level
const ALERTS_KEY = 'tefter:alerts'
const alerts = ref((() => { try { return JSON.parse(localStorage.getItem(ALERTS_KEY)) || [] } catch { return [] } })())
const alertPrice = ref(0)
const saveAlerts = () => localStorage.setItem(ALERTS_KEY, JSON.stringify(alerts.value))
function addAlert() {
  if (!(alertPrice.value > 0)) return
  alerts.value.push({ coin: coin.value, price: alertPrice.value, dir: alertPrice.value >= price.value ? 'up' : 'down' })
  saveAlerts()
  alertPrice.value = 0
}
function removeAlert(i) {
  alerts.value.splice(i, 1)
  saveAlerts()
}
function checkAlerts() {
  const hit = alerts.value.findIndex((a) => (a.dir === 'up' ? prices.value[a.coin] >= a.price : prices.value[a.coin] <= a.price))
  if (hit < 0) return
  const a = alerts.value[hit]
  $q.notify({ type: 'info', icon: 'notifications_active', message: t('trader.alertHit', { coin: a.coin, price: usd(a.price) }), timeout: 6000 })
  removeAlert(hit)
}
const coinAlerts = computed(() => alerts.value.map((a, i) => ({ ...a, i })).filter((a) => a.coin === coin.value))

// The journal (Key App's notes): why this trade? Shown later in the profile
const why = ref('')

function submit() {
  const r = placeOrder(wallet.value, { coin: coin.value, side: side.value, units: units.value, price: price.value, stop: stop.value || null, target: target.value || null, why: why.value })
  if (r.error) return (note.value = { kind: 'loss', text: t(`trader.err.${r.error}`) })
  wallet.value = r.wallet
  save()
  why.value = ''
  const h = r.wallet.history[0]
  note.value = { kind: side.value === 'buy' ? 'gain' : h.pnl >= 0 ? 'gain' : 'loss', text: t(`trader.done.${side.value}`, { units: n(h.units, { maximumFractionDigits: 4 }), coin: coin.value, price: usd(h.price) }) }
}
// start this market's practice account over (asks first; the book is not affected)
function reset() {
  $q.dialog({
    title: t('trader.resetTitle'),
    message: t('trader.resetConfirm', { market: t(`trader.${market.value}`), cash: cashUnit.value }),
    dark: true,
    cancel: { label: t('reset.cancel'), flat: true, color: 'secondary' },
    ok: { label: t('trader.reset'), color: 'negative' },
  }).onOk(() => {
    resetAccount(market.value)
    note.value = null
  })
}

// TradingView lightweight-charts: candles + price lines for entry, stop and target
const chartEl = ref(null)
let priceSeries = null
let lines = []
const { chart } = useLightweight(
  chartEl,
  (ch, lib) => {
    priceSeries = ch.addSeries(lib.CandlestickSeries, {
      upColor: C.gain, downColor: C.loss, borderVisible: false, wickUpColor: C.gain, wickDownColor: C.loss,
      priceFormat: { type: 'price', precision: 2, minMove: 0.01 },
    })
    showCoin()
  },
  { priceFormatter: (v) => n(v, { maximumFractionDigits: v < 10 ? 4 : 2, minimumFractionDigits: 2 }) },
)
function drawLines() {
  if (!priceSeries) return
  lines.forEach((l) => priceSeries.removePriceLine(l))
  lines = []
  const p = wallet.value.positions[coin.value]
  if (!p) return
  const add = (price, color, title) => price && lines.push(priceSeries.createPriceLine({ price, color, lineWidth: 1, lineStyle: 2, axisLabelVisible: true, title }))
  add(p.avg, C.paper, t('tools.entry'))
  add(p.stop, C.loss, t('tools.stopPrice'))
  add(p.target, C.gain, t('tools.target'))
}
function showCoin() {
  if (!priceSeries) return
  const small = INSTRUMENTS.find((c) => c.id === coin.value).price < 10
  priceSeries.applyOptions({ priceFormat: { type: 'price', precision: small ? 4 : 2, minMove: small ? 0.0001 : 0.01 } })
  const data = candlesFor(coin.value, tf.value)
  lastBar = data.at(-1)
  priceSeries.setData(data)
  const intraday = ['1H', '15m', '1m'].includes(tf.value)
  chart.value?.applyOptions({ timeScale: { timeVisible: intraday, secondsVisible: false } })
  // show a sensible slice: the last ~120 bars, scrollable back to ten years
  const ts = chart.value?.timeScale()
  if (ts) data.length > 120 ? ts.setVisibleLogicalRange({ from: data.length - 120, to: data.length + 2 }) : ts.fitContent()
  drawLines()
}
watch(coin, showCoin)
watch(tf, showCoin)
watch(market, (m) => {
  coin.value = MARKETS[m][m === 'stocks' ? 0 : 1].id
  units.value = m === 'stocks' ? 10 : 0.5
})
watch(() => wallet.value.positions, drawLines, { deep: true })
const pnl = computed(() => (pos.value ? (price.value - pos.value.avg) * pos.value.units : 0))
</script>

<template>
  <div class="tool trader">
    <q-btn-toggle v-model="market" spread no-caps unelevated toggle-color="primary" toggle-text-color="dark" color="dark" text-color="secondary"
      :options="[{ label: t('trader.crypto'), value: 'crypto', icon: 'currency_bitcoin' }, { label: t('trader.stocks'), value: 'stocks', icon: 'apartment' }]" class="tool__toggle market" />
    <p class="tool__intro">{{ market === 'stocks' ? t('trader.introStocks') : t('trader.intro') }}</p>
    <div class="coins">
      <button v-for="c in list" :key="c.id" type="button" class="coin" :class="{ 'coin--on': coin === c.id }" @click="coin = c.id">
        <strong>{{ c.id }}</strong>
        <span class="tabular">{{ usd(prices[c.id]) }}</span>
        <small :class="change(c.id) >= 0 ? 'gain' : 'loss'">{{ change(c.id) >= 0 ? '+' : '' }}{{ n(change(c.id), { maximumFractionDigits: 2 }) }}%</small>
      </button>
    </div>
    <div class="tfs" role="radiogroup" :aria-label="t('trader.timeframe')">
      <button
        v-for="x in TIMEFRAMES"
        :key="x"
        type="button"
        role="radio"
        :aria-checked="tf === x"
        class="tf"
        :class="{ 'tf--on': tf === x }"
        @click="tf = x"
      >
        {{ t(`trader.tf.${x}`) }}
      </button>
    </div>
    <div ref="chartEl" class="chart" role="img" :aria-label="`${info.name} ${usd(price)}`" />
    <p class="hist-note">{{ t('trader.history') }}</p>
    <div v-if="market === 'stocks'" class="facts">
      <strong>{{ info.name }}</strong>
      <span v-if="info.pe" class="tag">P/E {{ info.pe }}</span>
      <span v-if="info.pe" class="tag">{{ t('trader.dividend') }} {{ n(info.dividend, { maximumFractionDigits: 1 }) }}%</span>
      <span v-if="info.fee" class="tag">{{ t('trader.fee') }} {{ n(info.fee, { maximumFractionDigits: 1 }) }}%</span>
      <p>{{ t(`trader.about.${coin}`) }}</p>
    </div>
    <dl class="results tabular">
      <div><dt>{{ cashLabel }}</dt><dd>{{ usd(wallet.usdc) }}</dd></div>
      <div><dt>{{ t('trader.equity') }}</dt><dd :class="equity(wallet, prices) >= startValue ? 'gain' : 'loss'">{{ usd(equity(wallet, prices)) }}</dd></div>
      <div v-if="pos" class="results__main">
        <dt>{{ t('trader.position', { coin }) }}</dt>
        <dd>{{ n(pos.units, { maximumFractionDigits: 4 }) }} × {{ usd(pos.avg) }}</dd>
        <dd :class="pnl >= 0 ? 'gain' : 'loss'" class="pnl">{{ usd(pnl, { sign: true }) }}</dd>
      </div>
    </dl>

    <q-btn-toggle v-model="side" spread no-caps unelevated toggle-color="primary" toggle-text-color="dark" color="dark" text-color="secondary"
      :options="[{ label: t('trader.buy'), value: 'buy' }, { label: t('trader.sell'), value: 'sell' }]" class="tool__toggle q-mt-md" />
    <div class="field-grid">
      <Converter
        v-if="market === 'crypto'"
        v-model="units"
        class="conv-span"
        :from="coin"
        to="USDC"
        :rate="price"
        :with-fee="false"
        no-swap
        :decimals-from="6"
      />
      <NumField v-else v-model="units" :label="t('trader.units', { coin })" />
      <div class="fractions">
        <q-btn v-for="f in [0.25, 0.5, 1]" :key="f" dense flat no-caps color="primary" :label="`${f * 100}%`" @click="fraction(f)" />
      </div>
      <template v-if="side === 'buy'">
        <NumField v-model="stop" :label="t('tools.stopPrice')" suffix="$" />
        <NumField v-model="target" :label="t('tools.target')" suffix="$" />
        <NumField v-model="riskPct" :label="t('tools.riskPct')" suffix="%" />
        <q-btn outline no-caps color="info" icon="balance" :label="t('trader.sizeByRisk')" @click="sizeByRisk" />
      </template>
    </div>
    <q-input v-model="why" dense filled dark maxlength="140" :label="t('trader.why')" class="q-mt-sm" />
    <div v-if="needsUsdc" class="need-usdc">
      <q-icon name="info" size="18px" />
      <span>{{ t('trader.needUsdc') }}</span>
      <q-btn dense unelevated no-caps color="primary" text-color="dark" icon="account_balance_wallet" :label="t('tools.wallet')" @click="toWallet" />
    </div>
    <q-btn unelevated :color="side === 'buy' ? 'positive' : 'negative'" text-color="dark" class="full-width q-mt-sm trader__go"
      :label="`${side === 'buy' ? t('trader.buy') : t('trader.sell')} ${n(units || 0, { maximumFractionDigits: 4 })} ${coin} ≈ ${usd((units || 0) * price)}`" @click="submit" />
    <p v-if="note" class="trader__note" :class="note.kind" role="status">{{ note.text }}</p>

    <div class="alerts">
      <div class="alerts__row">
        <NumField v-model="alertPrice" :label="t('trader.alertAt', { coin })" suffix="$" />
        <q-btn outline no-caps color="info" icon="add_alert" :label="t('trader.addAlert')" @click="addAlert" />
      </div>
      <ul v-if="coinAlerts.length" class="alerts__list tabular">
        <li v-for="a in coinAlerts" :key="a.i">
          <q-icon :name="a.dir === 'up' ? 'north' : 'south'" size="16px" :class="a.dir === 'up' ? 'gain' : 'loss'" />
          {{ a.coin }} {{ a.dir === 'up' ? '≥' : '≤' }} {{ usd(a.price) }}
          <q-btn flat round dense size="sm" icon="close" :aria-label="t('nav.close')" @click="removeAlert(a.i)" />
        </li>
      </ul>
    </div>

    <ul v-if="wallet.history.length" class="hist tabular">
      <li v-for="(h, i) in wallet.history.slice(0, 8)" :key="i">
        <span :class="h.side === 'buy' ? 'gain' : 'loss'">{{ t(`trader.${h.side}`) }}</span>
        <span>{{ n(h.units, { maximumFractionDigits: 4 }) }} {{ h.coin }} @ {{ usd(h.price) }}</span>
        <span v-if="h.pnl != null" :class="h.pnl >= 0 ? 'gain' : 'loss'">{{ usd(h.pnl, { sign: true }) }}</span>
        <small v-if="h.why" class="hist__why">„{{ h.why }}“</small>
      </li>
    </ul>
    <div class="reset">
      <q-btn flat dense no-caps color="secondary" icon="restart_alt" :label="t('trader.reset')" @click="reset" />
      <small>{{ t('trader.resetHint', { cash: cashUnit }) }}</small>
    </div>
    <p class="tool__tip">{{ t('trader.tip') }}</p>
  </div>
</template>

<style scoped>
.hist-note { margin: 0.35rem 0 0; font-size: 0.72rem; line-height: 1.4; color: var(--paper-dim); }
.tfs { display: flex; flex-wrap: wrap; gap: 0.25rem; margin-top: 0.6rem; } /* all nine always visible: wrap, don't hide */
.tf { flex: 1 0 auto; min-width: 38px; min-height: 32px; padding: 0 0.45rem; border-radius: 8px; border: 1px solid rgba(233, 226, 207, 0.15); background: transparent; color: var(--paper-dim); font: 700 0.78rem var(--sans); cursor: pointer; }
.tf--on { border-color: var(--brass); background: var(--brass-soft); color: var(--brass); }
.coins { display: grid; grid-template-columns: repeat(3, 1fr); gap: 0.4rem; }
.facts { margin-top: 0.6rem; padding: 0.6rem 0.75rem; border-radius: 10px; background: rgba(20, 23, 49, 0.55); display: flex; flex-wrap: wrap; gap: 0.35rem 0.5rem; align-items: center; }
.facts p { flex-basis: 100%; margin: 0.2rem 0 0; font-size: 0.85rem; color: var(--paper-dim); line-height: 1.45; }
.tag { padding: 0.05rem 0.45rem; border-radius: 999px; font-size: 0.75rem; background: var(--brass-soft); color: var(--brass); }
.coin { display: grid; gap: 1px; padding: 0.45rem; border-radius: 10px; border: 1px solid rgba(233, 226, 207, 0.15); background: var(--cover); color: var(--paper); cursor: pointer; text-align: left; font: inherit; font-size: 0.82rem; }
.coin--on { border-color: var(--brass); background: var(--brass-soft); }
.chart { width: 100%; height: 220px; margin-top: 0.6rem; border-radius: 10px; background: rgba(20, 23, 49, 0.7); overflow: hidden; }
.fractions { display: flex; align-items: center; justify-content: space-around; }
.pnl { font-size: var(--step-1); }
.trader__go { min-height: 46px; font-weight: 700; }
.trader__note { margin: 0.6rem 0 0; font-weight: 700; }
.conv-span { grid-column: 1 / -1; }
.need-usdc { display: grid; grid-template-columns: auto 1fr auto; gap: 0.5rem; align-items: center; margin-top: 0.6rem; padding: 0.55rem 0.7rem; border-radius: 10px; background: rgba(143, 179, 232, 0.12); color: var(--info, #8fb3e8); font-size: 0.85rem; }
.alerts { margin-top: 0.9rem; padding-top: 0.6rem; border-top: 1px dashed rgba(233, 226, 207, 0.12); }
.alerts__row { display: grid; grid-template-columns: 1fr auto; gap: 0.5rem; align-items: center; }
.alerts__list { list-style: none; margin: 0.4rem 0 0; padding: 0; font-size: 0.85rem; }
.alerts__list li { display: flex; align-items: center; gap: 0.4rem; }
.reset { display: grid; justify-items: start; gap: 0.1rem; margin-top: 0.6rem; }
.reset small { color: var(--paper-dim); font-size: 0.78rem; line-height: 1.35; }
.hist { list-style: none; margin: 0.75rem 0 0; padding: 0; font-size: 0.82rem; }
.hist__why { flex-basis: 100%; color: var(--paper-dim); font-style: italic; }
.hist li { flex-wrap: wrap; display: flex; justify-content: space-between; gap: 0.5rem; padding: 0.3rem 0; border-bottom: 1px dashed rgba(233, 226, 207, 0.12); }
</style>
