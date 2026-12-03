<script setup>
/** Strategy backtest (Key App's StrategyBuilder idea): lump sum vs DCA vs grid. */
import { computed, ref } from 'vue'
import { useLocalized } from 'src/composables/useLocalized'
import { useChartJs, axis } from 'src/composables/useChartJs'
import { C } from 'src/composables/chartTheme'
import { backtest } from 'src/finance/formulas'
import { monthlyCloses } from 'src/finance/history'

const { t, n, money } = useLocalized()
const ASSETS = ['WRLD', 'NRVK', 'LMRA', 'LMN', 'KST']
const asset = ref('WRLD')
const monthly = ref(100)
const years = ref(5)
// month-end closes from the ten-year history (real shapes)
const prices = computed(() => monthlyCloses(asset.value, years.value * 12))
const runs = computed(() => ['lump', 'dca', 'grid'].map((s) => ({ s, ...backtest(prices.value, s, monthly.value) })))
const best = computed(() => runs.value.reduce((a, b) => (b.final > a.final ? b : a)).s)
const COL = { lump: C.brass, dca: C.gain, grid: C.info }

const canvas = ref(null)
useChartJs(
  canvas,
  () => ({
    type: 'line',
    data: {
      labels: prices.value.map((_, i) => i + 1),
      datasets: [
        ...runs.value.map((r) => ({ label: t(`strategy.${r.s}`), data: r.curve.map(Math.round), borderColor: COL[r.s], pointRadius: 0, borderWidth: r.s === best.value ? 3 : 1.5, tension: 0.2 })),
        { label: t('strategy.invested'), data: prices.value.map((_, i) => monthly.value * (i + 1)), borderColor: C.dim, borderDash: [4, 4], pointRadius: 0, borderWidth: 1 },
      ],
    },
    options: {
      interaction: { mode: 'index', intersect: false },
      plugins: { legend: { labels: { boxWidth: 12, color: C.dim } }, tooltip: { callbacks: { title: (i) => `${t('strategy.month')} ${i[0].label}`, label: (i) => ` ${i.dataset.label}: ${money(i.raw)}` } } },
      scales: { x: axis({ ticks: { color: C.dim, maxTicksLimit: 6 } }), y: axis({ ticks: { color: C.dim, maxTicksLimit: 5, callback: (v) => money(v) } }) },
    },
  }),
  () => [asset.value, monthly.value, years.value],
)
</script>

<template>
  <div class="tool">
    <p class="tool__intro">{{ t('strategy.intro') }}</p>
    <q-btn-toggle v-model="asset" spread no-caps unelevated toggle-color="primary" toggle-text-color="dark" color="dark" text-color="secondary"
      :options="ASSETS.map((a) => ({ label: a, value: a }))" class="tool__toggle" />
    <div class="row-ctrl">
      <span>{{ t('strategy.monthly') }}: <strong class="tabular">{{ money(monthly) }}</strong></span>
      <q-slider dark v-model="monthly" :min="20" :max="500" :step="10" dense color="primary" :aria-label="t('strategy.monthly')" />
    </div>
    <div class="chart"><canvas ref="canvas" role="img" :aria-label="t('strategy.intro')" /></div>
    <dl class="results tabular">
      <div v-for="r in runs" :key="r.s" :class="{ results__main: r.s === best }">
        <dt>{{ t(`strategy.${r.s}`) }}</dt>
        <dd :class="r.final >= r.invested ? 'gain' : 'loss'">{{ money(Math.round(r.final)) }}</dd>
        <dd class="sub">{{ r.final >= r.invested ? '+' : '−' }}{{ n(Math.abs((r.final / r.invested - 1) * 100), { maximumFractionDigits: 1 }) }}%</dd>
      </div>
    </dl>
    <q-btn-toggle v-model="years" spread no-caps unelevated toggle-color="primary" toggle-text-color="dark" color="dark" text-color="secondary"
      :options="[{ label: t('strategy.years5'), value: 5 }, { label: t('strategy.years10'), value: 10 }]" class="tool__toggle q-mt-sm" />
    <p class="tool__tip">{{ t('strategy.tip') }}</p>
  </div>
</template>

<style scoped>
.row-ctrl { display: grid; gap: 0.1rem; font-size: 0.85rem; }
.chart { position: relative; height: 210px; margin-top: 0.6rem; }
.sub { font-size: 0.8rem !important; font-weight: 400 !important; color: var(--paper-dim); }
</style>
