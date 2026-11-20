<script setup>
import { computed } from 'vue'
import { useGameStore } from 'src/stores/game'
import { useLocalized } from 'src/composables/useLocalized'
import { tenYears } from 'src/story/epilogue'

const game = useGameStore()
const { t, tx, money } = useLocalized()
const ty = computed(() => tenYears(game.$state))
const maxBar = computed(() => Math.max(1, ...ty.value.accounts.map((a) => a.later), ...ty.value.lost.map((x) => x.later)))
const pct = (v) => `${Math.max(2, (v / maxBar.value) * 100)}%`
</script>

<template>
  <section class="ten" :aria-label="t('tenYears.title')">
    <h3 class="ten__title serif">{{ t('tenYears.title') }}</h3>
    <p class="ten__intro">{{ t('tenYears.intro') }}</p>

    <ul class="bars">
      <li v-for="a in ty.accounts" :key="a.key" class="bar">
        <span class="bar__label">{{ tx(a.label) }}</span>
        <span class="bar__track"><span class="bar__fill" :style="{ width: pct(a.later) }" /></span>
        <span class="bar__value tabular">{{ money(a.now) }} → <strong>{{ money(a.later) }}</strong></span>
      </li>
    </ul>
    <dl class="ten__totals tabular">
      <div><dt>{{ t('tenYears.total') }}</dt><dd>{{ money(ty.totalLater) }}</dd></div>
      <div><dt>{{ t('tenYears.real') }}</dt><dd>{{ money(ty.realLater) }}</dd></div>
    </dl>

    <h4 class="ten__sub serif">{{ t('tenYears.leaksTitle') }}</h4>
    <p v-if="!ty.lost.length" class="ten__none gain">{{ t('tenYears.leaksNone') }}</p>
    <template v-else>
      <p class="ten__intro">{{ t('tenYears.leaksIntro') }}</p>
      <ul class="bars">
        <li v-for="x in ty.lost" :key="x.id" class="bar bar--lost">
          <span class="bar__label">{{ tx(x.label) }}</span>
          <span class="bar__track"><span class="bar__fill" :style="{ width: pct(x.later) }" /></span>
          <span class="bar__value tabular">{{ money(x.amount) }} → <strong>{{ money(x.later) }}</strong></span>
        </li>
      </ul>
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
.bars {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 0.75rem;
}
.bar {
  display: grid;
  grid-template-columns: 1fr;
  gap: 0.25rem;
}
.bar__label {
  font-size: var(--step--1);
}
.bar__track {
  height: 10px;
  border-radius: 5px;
  background: rgba(233, 226, 207, 0.1);
  overflow: hidden;
}
.bar__fill {
  display: block;
  height: 100%;
  border-radius: 5px;
  background: var(--ink-gain);
  transition: width 1s ease;
}
.bar--lost .bar__fill {
  background: var(--ink-loss);
}
.bar__value {
  font-size: var(--step--1);
  color: var(--paper-dim);
}
.bar__value strong {
  color: var(--paper);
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
