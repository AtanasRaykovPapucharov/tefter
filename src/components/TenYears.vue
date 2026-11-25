<script setup>
import { computed, ref } from 'vue'
import { useChartJs, axis } from 'src/composables/useChartJs'
import { C } from 'src/composables/chartTheme'
import { useGameStore } from 'src/stores/game'
import { useLocalized } from 'src/composables/useLocalized'
import { tenYears } from 'src/story/epilogue'

const game = useGameStore()
const { t, tx, money, lang } = useLocalized()
const ty = computed(() => tenYears(game.$state))
// Chart.js: now vs. in ten years, and what the leaked money would have become
const now = computed(() => (lang.value === 'bg' ? 'Сега' : 'Now'))
const later = computed(() => (lang.value === 'bg' ? 'След 10 години' : 'In 10 years'))
const barOptions = () => ({
  indexAxis: 'y',
  plugins: {
    legend: { labels: { boxWidth: 12, color: C.dim } },
    tooltip: { callbacks: { label: (i) => ` ${i.dataset.label}: ${money(i.raw)}` } },
  },
  scales: { x: axis({ ticks: { color: C.dim, maxTicksLimit: 4, callback: (v) => money(v) } }), y: axis({ grid: { display: false }, ticks: { color: C.paper } }) },
})
const accCanvas = ref(null)
useChartJs(
  accCanvas,
  () => ({
    type: 'bar',
    data: {
      labels: ty.value.accounts.map((a) => tx(a.label)),
      datasets: [
        { label: now.value, data: ty.value.accounts.map((a) => a.now), backgroundColor: 'rgba(201,162,76,.45)', borderRadius: 4 },
        { label: later.value, data: ty.value.accounts.map((a) => a.later), backgroundColor: C.gain, borderRadius: 4 },
      ],
    },
    options: barOptions(),
  }),
  () => [ty.value, lang.value],
)
const lostCanvas = ref(null)
useChartJs(
  lostCanvas,
  () => ({
    type: 'bar',
    data: {
      labels: ty.value.lost.map((x) => tx(x.label)),
      datasets: [
        { label: now.value, data: ty.value.lost.map((x) => x.amount), backgroundColor: 'rgba(216,112,95,.45)', borderRadius: 4 },
        { label: later.value, data: ty.value.lost.map((x) => x.later), backgroundColor: C.loss, borderRadius: 4 },
      ],
    },
    options: barOptions(),
  }),
  () => [ty.value, lang.value],
)
</script>

<template>
  <section class="ten" :aria-label="t('tenYears.title')">
    <h3 class="ten__title serif">{{ t('tenYears.title') }}</h3>
    <p class="ten__intro">{{ t('tenYears.intro') }}</p>

    <div class="ten__chart" :style="{ height: `${60 + ty.accounts.length * 44}px` }"><canvas ref="accCanvas" role="img" :aria-label="t('tenYears.total')" /></div>
    <dl class="ten__totals tabular">
      <div><dt>{{ t('tenYears.total') }}</dt><dd>{{ money(ty.totalLater) }}</dd></div>
      <div><dt>{{ t('tenYears.real') }}</dt><dd>{{ money(ty.realLater) }}</dd></div>
    </dl>

    <h4 class="ten__sub serif">{{ t('tenYears.leaksTitle') }}</h4>
    <p v-if="!ty.lost.length" class="ten__none gain">{{ t('tenYears.leaksNone') }}</p>
    <template v-else>
      <p class="ten__intro">{{ t('tenYears.leaksIntro') }}</p>
      <div class="ten__chart" :style="{ height: `${60 + ty.lost.length * 44}px` }"><canvas ref="lostCanvas" role="img" :aria-label="t('tenYears.leaksTitle')" /></div>
    </template>
  </section>
</template>

<style scoped>
.ten {
  margin: 2rem 0;
  padding: 1.25rem;
  border-radius: 14px;
  background: linear-gradient(160deg, rgba(31, 35, 80, 0.9), rgba(20, 23, 49, 0.9));
  border: 1px solid rgba(201, 162, 76, 0.3);
}
.ten__title {
  margin: 0;
  font-size: var(--step-2);
  font-weight: 500;
  color: var(--brass);
}
.ten__sub {
  margin: 1.5rem 0 0.25rem;
  font-size: var(--step-1);
  font-weight: 500;
}
.ten__intro {
  margin: 0.4rem 0 0.75rem;
  color: var(--paper-dim);
  line-height: 1.5;
}
.ten__none {
  margin: 0.4rem 0 0;
  font-weight: 700;
}
.ten__chart {
  position: relative;
  margin: 0.5rem 0 0;
}
.ten__totals {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.75rem;
  margin: 1rem 0 0;
}
.ten__totals div {
  padding: 0.75rem;
  border-radius: 10px;
  background: rgba(20, 23, 49, 0.7);
}
.ten__totals dt {
  font-size: var(--step--1);
  color: var(--paper-dim);
}
.ten__totals dd {
  margin: 0.2rem 0 0;
  font-size: var(--step-1);
  font-weight: 700;
  color: var(--brass);
}
</style>
