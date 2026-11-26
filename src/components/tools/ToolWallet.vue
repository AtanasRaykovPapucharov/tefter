<script setup>
/**
 * The crypto account's wallet, as in Key App: euros (fiat), the EUR ⇄ USDC
 * converter (stablecoin), available USDC, total in assets, and the coins held.
 */
import { computed, ref } from 'vue'
import { useQuasar } from 'quasar'
import { useLocalized } from 'src/composables/useLocalized'
import { useMarket } from 'src/composables/useMarket'
import { wallets, saveAccount, resetAccount } from 'src/composables/useAccounts'
import { toolsWindow, setTab } from 'src/composables/useToolsWindow'
import { convert, equity, COINS } from 'src/finance/trader'
import Converter from './Converter.vue'

const { t, n } = useLocalized()
const $q = useQuasar()
const { prices } = useMarket()
const w = wallets.crypto

const fromEur = ref(true) // EUR → USDC ("buy USDC") or USDC → EUR ("buy EUR")
const amount = ref(1000)
const note = ref(null)
const rate = computed(() => prices.value.EURUSDC)
const eurFmt = (v) => n(v, { style: 'currency', currency: 'EUR', maximumFractionDigits: 2 })
const num = (v, d = 2) => n(v, { maximumFractionDigits: d, minimumFractionDigits: Math.min(d, 2) })

const total = computed(() => equity(w.value, prices.value)) // in USDC
const holdings = computed(() =>
  COINS.filter((c) => w.value.positions[c.id]).map((c) => {
    const p = w.value.positions[c.id]
    const value = p.units * prices.value[c.id]
    return { ...c, units: p.units, value, eur: value / rate.value, pnl: (prices.value[c.id] - p.avg) * p.units }
  }),
)
const conversions = computed(() => w.value.history.filter((h) => h.side === 'convert').slice(0, 5))

function confirmConvert() {
  const from = fromEur.value ? 'EUR' : 'USDC'
  const to = fromEur.value ? 'USDC' : 'EUR'
  $q.dialog({
    title: fromEur.value ? t('wallet.buyUsdc') : t('wallet.buyEur'),
    message: t('wallet.confirm', { amount: num(amount.value), from, to, rate: num(rate.value, 4) }),
    dark: true,
    cancel: { label: t('reset.cancel'), flat: true, color: 'secondary' },
    ok: { label: t('wallet.confirmOk'), color: fromEur.value ? 'positive' : 'warning', textColor: 'dark' },
  }).onOk(() => {
    const r = convert(w.value, { from, amount: amount.value, rate: rate.value })
    if (r.error) return (note.value = { kind: 'loss', text: t(`trader.err.${r.error}`) })
    w.value = r.wallet
    saveAccount('crypto')
    const h = r.wallet.history[0]
    note.value = { kind: 'gain', text: t('wallet.done', { amount: num(h.units), from: h.from, got: num(h.got), to: h.to }) }
  })
}
function useAll() {
  amount.value = Math.floor((fromEur.value ? w.value.eur : w.value.usdc) * 100) / 100
}
function trade(id) {
  toolsWindow.traderMode = 'crypto'
  toolsWindow.coin = id
  setTab('trader')
}
function reset() {
  $q.dialog({
    title: t('trader.resetTitle'),
    message: t('wallet.resetConfirm'),
    dark: true,
    cancel: { label: t('reset.cancel'), flat: true, color: 'secondary' },
    ok: { label: t('trader.reset'), color: 'negative' },
  }).onOk(() => {
    resetAccount('crypto')
    note.value = null
  })
}
</script>

<template>
  <div class="tool wallet">
    <p class="tool__intro">{{ t('wallet.intro') }}</p>

    <div class="fiat">
      <span class="fiat__icon" aria-hidden="true">€</span>
      <div class="fiat__name"><strong>EUR</strong><small>{{ t('wallet.euro') }}</small></div>
      <strong class="fiat__amount tabular">{{ eurFmt(w.eur || 0) }}</strong>
    </div>
    <div class="rates tabular">
      <span class="rates__fx">1 EUR = {{ num(rate, 4) }} USDC</span>
      <span class="rates__coin">1 LMN = {{ eurFmt(prices.LMN / rate) }}</span>
    </div>

    <Converter
      v-model="amount"
      :from="fromEur ? 'EUR' : 'USDC'"
      :to="fromEur ? 'USDC' : 'EUR'"
      :rate="fromEur ? rate : 1 / rate"
      @swap="fromEur = !fromEur"
    />
    <div class="actions">
      <q-btn flat dense no-caps color="primary" :label="t('wallet.all')" @click="useAll" />
      <q-btn
        unelevated
        no-caps
        :color="fromEur ? 'positive' : 'warning'"
        text-color="dark"
        :icon="fromEur ? 'trending_up' : 'trending_down'"
        :label="fromEur ? t('wallet.buyUsdc') : t('wallet.buyEur')"
        class="actions__go"
        @click="confirmConvert"
      />
    </div>
    <p v-if="note" class="note" :class="note.kind" role="status">{{ note.text }}</p>

    <dl class="results tabular">
      <div>
        <dt>{{ t('wallet.available') }}</dt>
        <dd class="gain">{{ num(w.usdc) }} <small>USDC</small></dd>
        <dd class="sub">{{ eurFmt(w.usdc / rate) }}</dd>
      </div>
      <div>
        <dt>{{ t('wallet.totalAssets') }}</dt>
        <dd class="purple">{{ num(total) }} <small>USDC</small></dd>
        <dd class="sub">{{ eurFmt(total / rate) }}</dd>
      </div>
    </dl>

    <h4 class="sub-title serif">{{ t('wallet.holdings') }}</h4>
    <p v-if="!holdings.length" class="muted">{{ t('wallet.noHoldings') }}</p>
    <ul v-else class="hold tabular">
      <li v-for="h in holdings" :key="h.id">
        <div><strong>{{ h.id }}</strong><small>{{ num(h.units, 6) }}</small></div>
        <div class="hold__val">
          <span>{{ num(h.value) }} USDC</span>
          <small>{{ eurFmt(h.eur) }}</small>
          <small :class="h.pnl >= 0 ? 'gain' : 'loss'">{{ h.pnl >= 0 ? '+' : '−' }}{{ num(Math.abs(h.pnl)) }} USDC</small>
        </div>
        <q-btn dense flat no-caps color="info" icon="swap_horiz" :label="t('wallet.trade')" @click="trade(h.id)" />
      </li>
    </ul>

    <template v-if="conversions.length">
      <h4 class="sub-title serif">{{ t('wallet.recent') }}</h4>
      <ul class="hold tabular">
        <li v-for="(h, i) in conversions" :key="i" class="conv-row">
          <span>{{ num(h.units) }} {{ h.from }} → {{ num(h.got) }} {{ h.to }}</span>
          <small>@ {{ num(h.price, 4) }}</small>
        </li>
      </ul>
    </template>

    <div class="reset">
      <q-btn flat dense no-caps color="secondary" icon="restart_alt" :label="t('trader.reset')" @click="reset" />
      <small>{{ t('wallet.resetHint') }}</small>
    </div>
    <p class="tool__tip">{{ t('wallet.tip') }}</p>
  </div>
</template>

<style scoped>
.fiat { display: grid; grid-template-columns: auto 1fr auto; gap: 0.7rem; align-items: center; padding: 0.7rem 0.8rem; border-radius: 14px; background: linear-gradient(140deg, #262b63, var(--cover)); }
.fiat__icon { display: grid; place-items: center; width: 42px; height: 42px; border-radius: 50%; background: radial-gradient(circle at 35% 30%, #f1d48a, var(--brass) 55%, #8f6d26); color: var(--night); font: 700 1.3rem var(--serif); }
.fiat__name { display: grid; line-height: 1.2; }
.fiat__name small { color: var(--paper-dim); }
.fiat__amount { font-size: var(--step-1); }
.rates { display: flex; justify-content: space-between; margin: 0.5rem 0.2rem 0.75rem; font-size: 0.8rem; }
.rates__fx { color: var(--info, #8fb3e8); }
.rates__coin { color: #e3b25b; }
.actions { display: flex; justify-content: space-between; align-items: center; margin-top: 0.5rem; }
.actions__go { min-height: 44px; font-weight: 700; padding: 0 1rem; }
.note { margin: 0.6rem 0 0; font-weight: 700; }
.results small { font-size: 0.7rem; font-weight: 400; color: var(--paper-dim); }
/* the euro equivalent is secondary: smaller than the balance above it */
.results dd.sub { font-size: 0.8rem !important; font-weight: 400 !important; color: var(--paper-dim); margin-top: 0; }
.purple { color: #b39ddb; }
.sub-title { margin: 1rem 0 0.4rem; font-size: var(--step-0); font-weight: 500; color: var(--paper-dim); }
.muted { color: var(--paper-dim); font-size: 0.85rem; margin: 0; }
.hold { list-style: none; margin: 0; padding: 0; display: grid; gap: 0.35rem; font-size: 0.85rem; }
.hold li { display: grid; grid-template-columns: auto 1fr auto; gap: 0.6rem; align-items: center; padding: 0.45rem 0.6rem; border-radius: 10px; background: rgba(20, 23, 49, 0.55); }
.hold li > div { display: grid; line-height: 1.25; }
.hold small { color: var(--paper-dim); font-size: 0.74rem; }
.hold__val { text-align: right; }
.conv-row { grid-template-columns: 1fr auto !important; }
.reset { display: grid; justify-items: start; gap: 0.1rem; margin-top: 0.8rem; }
.reset small { color: var(--paper-dim); font-size: 0.78rem; line-height: 1.35; }
</style>
