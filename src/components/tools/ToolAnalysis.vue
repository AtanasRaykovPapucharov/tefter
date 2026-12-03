<script setup>
/**
 * Company analysis, as in Key App's stock pages: key ratios, five years of
 * statements, the investor checklist and a DCF valuation against the live price.
 */
import { computed, ref } from 'vue'
import { useLocalized } from 'src/composables/useLocalized'
import { useMarket } from 'src/composables/useMarket'
import { useChartJs, axis } from 'src/composables/useChartJs'
import { C } from 'src/composables/chartTheme'
import { COMPANIES, metrics, checklist, dcf, marginOfSafety } from 'src/finance/companies'
import { toolsWindow } from 'src/composables/useToolsWindow'

const { t, n } = useLocalized()
const { prices } = useMarket()
const id = ref(toolsWindow.coin && COMPANIES[toolsWindow.coin] ? toolsWindow.coin : 'NRVK')
const c = computed(() => COMPANIES[id.value])
const price = computed(() => prices.value[id.value])
const m = computed(() => metrics(c.value, price.value))
const checks = computed(() => checklist(c.value, price.value))
const usd = (v, d = 2) => `${n(v, { maximumFractionDigits: d, minimumFractionDigits: Math.min(d, 2) })} $`
const mln = (v) => `${n(v, { maximumFractionDigits: 0 })} M$`
const pct = (v) => (v == null ? '—' : `${n(v, { maximumFractionDigits: 1 })}%`)

// DCF assumptions (Key App's StocksDcf idea)
const growth = ref(3)
const discount = ref(9)
const terminal = ref(2)
const value = computed(() => dcf({ fcfPerShare: m.value.fcfPerShare, growth: growth.value, discount: discount.value, terminal: terminal.value, netDebtPerShare: m.value.netDebt / c.value.shares }))
const mos = computed(() => marginOfSafety(value.value, price.value))
const verdict = computed(() => (value.value == null ? 'none' : mos.value > 20 ? 'cheap' : mos.value < -20 ? 'expensive' : 'fair'))

const canvas = ref(null)
useChartJs(
  canvas,
  () => ({
    type: 'bar',
    data: {
      labels: c.value.years,
      datasets: [
        { label: t('analysis.revenue'), data: c.value.revenue, backgroundColor: 'rgba(201,162,76,.45)', borderRadius: 4 },
        { label: t('analysis.netIncome'), data: c.value.netIncome, backgroundColor: c.value.netIncome.map((v) => (v >= 0 ? C.gain : C.loss)), borderRadius: 4 },
        { label: t('analysis.fcf'), data: c.value.freeCashFlow, type: 'line', borderColor: C.info, backgroundColor: C.info, pointRadius: 3, tension: 0.3 },
      ],
    },
    options: {
      plugins: { legend: { labels: { boxWidth: 12, color: C.dim } }, tooltip: { callbacks: { label: (i) => ` ${i.dataset.label}: ${mln(i.raw)}` } } },
      scales: { x: axis({ grid: { display: false } }), y: axis({ ticks: { color: C.dim, maxTicksLimit: 5, callback: (v) => `${n(v)}` } }) },
    },
  }),
  () => [id.value],
)
</script>

<template>
  <div class="tool analysis">
    <p class="tool__intro">{{ t('analysis.intro') }}</p>
    <q-btn-toggle v-model="id" spread no-caps unelevated toggle-color="primary" toggle-text-color="dark" color="dark" text-color="secondary"
      :options="[{ label: 'Norvik (NRVK)', value: 'NRVK' }, { label: 'Lumora (LMRA)', value: 'LMRA' }]" class="tool__toggle" />

    <dl class="results tabular">
      <div><dt>{{ t('analysis.price') }}</dt><dd>{{ usd(price) }}</dd></div>
      <div><dt>P/E</dt><dd :class="m.pe && m.pe < 25 ? 'gain' : 'loss'">{{ m.pe ? n(m.pe, { maximumFractionDigits: 1 }) : '—' }}</dd></div>
      <div><dt>{{ t('analysis.margin') }}</dt><dd>{{ pct(m.margin) }}</dd></div>
      <div><dt>{{ t('analysis.growth') }}</dt><dd>{{ pct(m.revenueGrowth) }}</dd></div>
      <div><dt>{{ t('analysis.debtEquity') }}</dt><dd :class="m.debtToEquity < 1 ? 'gain' : 'loss'">{{ n(m.debtToEquity, { maximumFractionDigits: 2 }) }}</dd></div>
      <div><dt>{{ t('trader.dividend') }}</dt><dd>{{ pct(m.dividendYield) }}</dd></div>
    </dl>

    <h4 class="sub serif">{{ t('analysis.statements') }}</h4>
    <div class="chart"><canvas ref="canvas" role="img" :aria-label="t('analysis.statements')" /></div>

    <h4 class="sub serif">{{ t('analysis.checklist') }}</h4>
    <ul class="checks">
      <li v-for="x in checks" :key="x.id" :class="x.pass === true ? 'ok' : x.pass === false ? 'no' : 'na'">
        <q-icon :name="x.pass === true ? 'check_circle' : x.pass === false ? 'cancel' : 'remove_circle_outline'" size="20px" />
        <div>
          <strong>{{ t(`analysis.check.${x.id}.title`) }}</strong>
          <small>{{ t(`analysis.check.${x.id}.why`) }}</small>
        </div>
      </li>
    </ul>

    <h4 class="sub serif">{{ t('analysis.dcfTitle') }}</h4>
    <p class="hint">{{ t('analysis.dcfIntro') }}</p>
    <div class="sliders">
      <div>{{ t('analysis.growthFcf') }}: <strong class="tabular">{{ growth }}%</strong><q-slider dark v-model="growth" :min="-5" :max="25" :step="1" dense color="primary" :aria-label="t('analysis.growthFcf')" /></div>
      <div>{{ t('analysis.discount') }}: <strong class="tabular">{{ discount }}%</strong><q-slider dark v-model="discount" :min="6" :max="15" :step="0.5" dense color="primary" :aria-label="t('analysis.discount')" /></div>
      <div>{{ t('analysis.terminal') }}: <strong class="tabular">{{ terminal }}%</strong><q-slider dark v-model="terminal" :min="0" :max="3" :step="0.5" dense color="primary" :aria-label="t('analysis.terminal')" /></div>
    </div>
    <dl v-if="value != null" class="results tabular">
      <div class="results__main" :class="`v-${verdict}`">
        <dt>{{ t('analysis.value') }}</dt>
        <dd>{{ usd(value) }}</dd>
        <dd class="verdict">{{ t(`analysis.verdict.${verdict}`, { mos: pct(Math.abs(mos)) }) }}</dd>
      </div>
    </dl>
    <p v-else class="tool__warn loss">{{ t('analysis.noDcf') }}</p>
    <p class="tool__tip">{{ t('analysis.tip') }}</p>
  </div>
</template>

<style scoped>
.sub { margin: 1rem 0 0.4rem; font-size: var(--step-0); font-weight: 500; color: var(--paper-dim); }
.chart { position: relative; height: 200px; }
.checks { list-style: none; margin: 0; padding: 0; display: grid; gap: 0.35rem; }
.checks li { display: grid; grid-template-columns: auto 1fr; gap: 0.55rem; align-items: start; padding: 0.5rem 0.6rem; border-radius: 10px; background: rgba(20, 23, 49, 0.55); }
.checks li div { display: grid; line-height: 1.35; }
.checks small { color: var(--paper-dim); font-size: 0.8rem; }
.checks .ok .q-icon { color: var(--ink-gain); }
.checks .no .q-icon { color: var(--ink-loss); }
.checks .na .q-icon { color: var(--paper-dim); }
.hint { margin: 0 0 0.4rem; color: var(--paper-dim); font-size: 0.85rem; line-height: 1.45; }
.sliders { display: grid; gap: 0.2rem; font-size: 0.85rem; }
.verdict { font-size: 0.9rem !important; font-weight: 400 !important; }
.v-cheap dd:first-of-type { color: var(--ink-gain) !important; }
.v-expensive dd:first-of-type { color: var(--ink-loss) !important; }
</style>
