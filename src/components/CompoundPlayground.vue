<script setup>
/** Try it yourself: how amount, rate, years and fees shape compound growth. */
import { computed, ref } from 'vue'
import { useLocalized } from 'src/composables/useLocalized'
import { compoundWithContributions } from 'src/finance/formulas'

const props = defineProps({ withContributions: { type: Boolean, default: false } })

const { lang, money } = useLocalized()
const amount = ref(1000)
const rate = ref(7)
const years = ref(30)
const fee = ref(0.1)
const monthly = ref(0)

const T = {
  bg: { monthly: 'Месечна вноска', title: 'Опитай сам', amount: 'Сума', rate: 'Годишен ръст', years: 'Години', fee: 'Такса', result: 'Със сложна лихва', simple: 'С проста лихва', lost: 'Изядено от таксата' },
  en: { monthly: 'Monthly contribution', title: 'Try it yourself', amount: 'Amount', rate: 'Yearly growth', years: 'Years', fee: 'Fee', result: 'With compound interest', simple: 'With simple interest', lost: 'Eaten by the fee' },
}
const L = computed(() => T[lang.value] || T.en)

const m = computed(() => (props.withContributions ? monthly.value : 0))
const grow = (ratePct, y) => compoundWithContributions(amount.value, ratePct, y, m.value)
// simple interest: no interest on interest, contributions just add up
const flat = (ratePct, y) => amount.value * (1 + (ratePct / 100) * y) + m.value * 12 * y
const final = computed(() => grow(rate.value - fee.value, years.value))
const noFee = computed(() => grow(rate.value, years.value))
const plain = computed(() => flat(rate.value - fee.value, years.value))

// polyline points for the chart (compound vs simple)
const W = 300, H = 120
const points = (fn) => {
  const max = Math.max(noFee.value, 1)
  return Array.from({ length: years.value + 1 }, (_, y) => `${(y / Math.max(1, years.value)) * W},${H - (fn(y) / max) * (H - 6)}`).join(' ')
}
const compoundLine = computed(() => points((y) => grow(rate.value - fee.value, y)))
const simpleLine = computed(() => points((y) => flat(rate.value - fee.value, y)))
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
    <svg :viewBox="`0 0 ${W} ${H}`" class="play__chart" role="img" :aria-label="`${L.result}: ${money(Math.round(final))}`">
      <polyline :points="simpleLine" fill="none" stroke="#b7b1a0" stroke-width="2" stroke-dasharray="5 5" />
      <polyline :points="compoundLine" fill="none" stroke="#6cbf94" stroke-width="3" />
    </svg>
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
  width: 100%;
  height: 120px;
  margin: 0.75rem 0;
  background: repeating-linear-gradient(180deg, transparent 0 23px, rgba(233, 226, 207, 0.06) 23px 24px);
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
