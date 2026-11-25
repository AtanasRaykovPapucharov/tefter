<script setup>
/** Try it yourself: how amount, rate, years and fees shape compound growth. */
import { computed, ref } from 'vue'
import { useLocalized } from 'src/composables/useLocalized'
import { compoundWithContributions } from 'src/finance/formulas'
import { useChartJs, axis } from 'src/composables/useChartJs'
import { C } from 'src/composables/chartTheme'

const props = defineProps({ withContributions: { type: Boolean, default: false } })

const { lang, money } = useLocalized()
const amount = ref(1000)
const rate = ref(7)
const years = ref(30)
const fee = ref(0.1)
const monthly = ref(0)

const T = {
  bg: { noFee: 'Без такса', monthly: 'Месечна вноска', title: 'Опитай сам', amount: 'Сума', rate: 'Годишен ръст', years: 'Години', fee: 'Такса', result: 'Със сложна лихва', simple: 'С проста лихва', lost: 'Изядено от таксата' },
  en: { noFee: 'No fee', monthly: 'Monthly contribution', title: 'Try it yourself', amount: 'Amount', rate: 'Yearly growth', years: 'Years', fee: 'Fee', result: 'With compound interest', simple: 'With simple interest', lost: 'Eaten by the fee' },
}
const L = computed(() => T[lang.value] || T.en)

const m = computed(() => (props.withContributions ? monthly.value : 0))
const grow = (ratePct, y) => compoundWithContributions(amount.value, ratePct, y, m.value)
// simple interest: no interest on interest, contributions just add up
const flat = (ratePct, y) => amount.value * (1 + (ratePct / 100) * y) + m.value * 12 * y
const final = computed(() => grow(rate.value - fee.value, years.value))
const noFee = computed(() => grow(rate.value, years.value))
const plain = computed(() => flat(rate.value - fee.value, years.value))

// Chart.js: compound vs simple growth, year by year
const canvas = ref(null)
const yearsAxis = computed(() => Array.from({ length: years.value + 1 }, (_, y) => y))
useChartJs(
  canvas,
  () => ({
    type: 'line',
    data: {
      labels: yearsAxis.value,
      datasets: [
        { label: L.value.result, data: yearsAxis.value.map((y) => Math.round(grow(rate.value - fee.value, y))), borderColor: C.gain, backgroundColor: 'rgba(108,191,148,.15)', fill: true, tension: 0.25, pointRadius: 0, borderWidth: 3 },
        { label: L.value.simple, data: yearsAxis.value.map((y) => Math.round(flat(rate.value - fee.value, y))), borderColor: C.dim, borderDash: [6, 5], pointRadius: 0, borderWidth: 2 },
        ...(fee.value > 0 ? [{ label: L.value.noFee, data: yearsAxis.value.map((y) => Math.round(grow(rate.value, y))), borderColor: 'rgba(201,162,76,.6)', borderDash: [2, 4], pointRadius: 0, borderWidth: 1.5 }] : []),
      ],
    },
    options: {
      interaction: { mode: 'index', intersect: false },
      plugins: {
        legend: { labels: { boxWidth: 14, boxHeight: 2, color: C.dim } },
        tooltip: { callbacks: { title: (i) => `${L.value.years}: ${i[0].label}`, label: (i) => ` ${i.dataset.label}: ${money(i.raw)}` } },
      },
      scales: { x: axis({ ticks: { color: C.dim, maxTicksLimit: 8 } }), y: axis({ ticks: { color: C.dim, maxTicksLimit: 5, callback: (v) => money(v) } }) },
    },
  }),
  () => [amount.value, rate.value, years.value, fee.value, m.value, lang.value],
)
</script>

<template>
  <section class="play" :aria-label="L.title">
    <h4 class="play__title serif"><q-icon name="tune" /> {{ L.title }}</h4>
    <div class="play__sliders">
      <div class="play__row"><span :id="`play-amount`">{{ L.amount }}: <strong class="tabular">{{ money(amount) }}</strong></span>
        <q-slider v-model="amount" :min="100" :max="10000" :step="100" color="primary" dense :aria-labelledby="`play-amount`" /></div>
      <div class="play__row"><span :id="`play-rate`">{{ L.rate }}: <strong class="tabular">{{ rate }}%</strong></span>
        <q-slider v-model="rate" :min="0" :max="12" :step="0.5" color="primary" dense :aria-labelledby="`play-rate`" /></div>
      <div class="play__row"><span :id="`play-years`">{{ L.years }}: <strong class="tabular">{{ years }}</strong></span>
        <q-slider v-model="years" :min="1" :max="50" :step="1" color="primary" dense :aria-labelledby="`play-years`" /></div>
      <div v-if="withContributions" class="play__row"><span :id="`play-monthly`">{{ L.monthly }}: <strong class="tabular">{{ money(monthly) }}</strong></span>
        <q-slider v-model="monthly" :min="0" :max="500" :step="10" color="primary" dense :aria-labelledby="`play-monthly`" /></div>
      <div class="play__row"><span :id="`play-fee`">{{ L.fee }}: <strong class="tabular">{{ fee }}%</strong></span>
        <q-slider v-model="fee" :min="0" :max="2" :step="0.1" color="negative" dense :aria-labelledby="`play-fee`" /></div>
    </div>
    <div class="play__chart"><canvas ref="canvas" role="img" :aria-label="`${L.result}: ${money(Math.round(final))}`" /></div>
    <dl class="play__out tabular">
      <div><dt class="gain">{{ L.result }}</dt><dd>{{ money(Math.round(final)) }}</dd></div>
      <div><dt>{{ L.simple }}</dt><dd>{{ money(Math.round(plain)) }}</dd></div>
      <div><dt class="loss">{{ L.lost }}</dt><dd>{{ money(Math.round(noFee - final)) }}</dd></div>
    </dl>
  </section>
</template>

<style scoped>
.play {
  margin: 1rem 0 0;
  padding: 1rem;
  border-radius: 12px;
  background: rgba(20, 23, 49, 0.65);
}
.play__title {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  margin: 0 0 0.5rem;
  font-size: var(--step-1);
  font-weight: 500;
  color: var(--brass);
}
.play__sliders {
  display: grid;
  gap: 0.4rem;
}
.play__row {
  font-size: var(--step--1);
}
.play__chart {
  position: relative;
  height: 190px;
  margin: 0.75rem 0;
}
.play__out {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.5rem;
  margin: 0;
}
.play__out dt {
  font-size: 0.75rem;
}
.play__out dd {
  margin: 0.15rem 0 0;
  font-weight: 700;
}
</style>
