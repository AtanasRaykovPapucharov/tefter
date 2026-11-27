<script setup>
/** Bond price vs. market rate: when rates rise, prices fall. */
import { computed, ref } from 'vue'
import { useLocalized } from 'src/composables/useLocalized'
import { useChartJs, axis } from 'src/composables/useChartJs'
import { C } from 'src/composables/chartTheme'
import { bondPrice } from 'src/finance/formulas'
import NumField from './NumField.vue'

const { t, n, money } = useLocalized()
const face = ref(1000)
const coupon = ref(4)
const years = ref(3)
const market = ref(6)
const price = computed(() => bondPrice(face.value, coupon.value, years.value, market.value))
const income = computed(() => (face.value * coupon.value) / 100)
const total = computed(() => income.value * years.value + face.value)

const canvas = ref(null)
const rates = Array.from({ length: 21 }, (_, i) => i * 0.5)
useChartJs(
  canvas,
  () => ({
    type: 'line',
    data: {
      labels: rates.map((r) => `${n(r)}%`),
      datasets: [
        { label: t('bondsTool.price'), data: rates.map((r) => Math.round(bondPrice(face.value, coupon.value, years.value, r))), borderColor: C.brass, backgroundColor: 'rgba(201,162,76,.12)', fill: true, tension: 0.3, pointRadius: rates.map((r) => (r === market.value ? 6 : 0)), pointBackgroundColor: C.paper },
        { label: t('bondsTool.face'), data: rates.map(() => face.value), borderColor: C.dim, borderDash: [5, 5], pointRadius: 0 },
      ],
    },
    options: {
      plugins: { legend: { labels: { boxWidth: 12, color: C.dim } }, tooltip: { callbacks: { title: (i) => `${t('bondsTool.market')}: ${i[0].label}`, label: (i) => ` ${i.dataset.label}: ${money(i.raw)}` } } },
      scales: { x: axis({ ticks: { color: C.dim, maxTicksLimit: 6 } }), y: axis({ ticks: { color: C.dim, maxTicksLimit: 5, callback: (v) => money(v) } }) },
    },
  }),
  () => [face.value, coupon.value, years.value, market.value],
)
</script>

<template>
  <div class="tool">
    <p class="tool__intro">{{ t('bondsTool.intro') }}</p>
    <div class="field-grid">
      <NumField v-model="face" :label="t('bondsTool.face')" suffix="€" />
      <NumField v-model="coupon" :label="t('bondsTool.coupon')" suffix="%" />
      <NumField v-model="years" :label="t('bondsTool.years')" />
      <NumField v-model="market" :label="t('bondsTool.market')" suffix="%" />
    </div>
    <dl class="results tabular">
      <div class="results__main"><dt>{{ t('bondsTool.price') }}</dt><dd :class="price < face ? 'loss' : 'gain'">{{ money(Math.round(price * 100) / 100) }}</dd></div>
      <div><dt>{{ t('bondsTool.income') }}</dt><dd>{{ money(income) }}</dd></div>
      <div><dt>{{ t('bondsTool.toMaturity') }}</dt><dd class="gain">{{ money(total) }}</dd></div>
    </dl>
    <div class="chart"><canvas ref="canvas" role="img" :aria-label="t('bondsTool.price')" /></div>
    <p class="tool__tip">{{ t('bondsTool.tip') }}</p>
  </div>
</template>

<style scoped>
.chart { position: relative; height: 190px; margin-top: 0.8rem; }
</style>
