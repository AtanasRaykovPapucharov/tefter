<script setup>
import { computed, ref } from 'vue'
import { useLocalized } from 'src/composables/useLocalized'
import { findConsolidations, samplePrices } from 'src/finance/formulas'

const { t, n } = useLocalized()
const seed = ref(7)
const window = ref(8)
const maxRange = ref(6)
const prices = computed(() => samplePrices(seed.value, 120))
const zones = computed(() => findConsolidations(prices.value, window.value, maxRange.value))

const W = 340, H = 180, PAD = 8
const lo = computed(() => Math.min(...prices.value))
const hi = computed(() => Math.max(...prices.value))
const x = (i) => PAD + (i / (prices.value.length - 1)) * (W - 2 * PAD)
const y = (v) => PAD + (1 - (v - lo.value) / (hi.value - lo.value || 1)) * (H - 2 * PAD)
const line = computed(() => prices.value.map((p, i) => `${x(i).toFixed(1)},${y(p).toFixed(1)}`).join(' '))
</script>

<template>
  <div class="tool">
    <p class="tool__intro">{{ t('tools.rangeIntro') }}</p>
    <svg :viewBox="`0 0 ${W} ${H}`" class="range-chart" role="img" :aria-label="t('tools.zones', { n: zones.length })">
      <g v-for="(z, i) in zones" :key="i">
        <rect :x="x(z.start)" :y="y(z.high)" :width="x(z.end) - x(z.start)" :height="Math.max(2, y(z.low) - y(z.high))" fill="rgba(201,162,76,.18)" stroke="#c9a24c" stroke-dasharray="4 3" />
        <path v-if="z.breakout === 'up'" :d="`M${x(z.end) + 3},${y(z.high) - 2} l6,-8 l6,8`" stroke="#6cbf94" stroke-width="2" fill="none" />
        <path v-if="z.breakout === 'down'" :d="`M${x(z.end) + 3},${y(z.low) + 2} l6,8 l6,-8`" stroke="#d8705f" stroke-width="2" fill="none" />
      </g>
      <polyline :points="line" fill="none" stroke="#e9e2cf" stroke-width="1.6" />
    </svg>
    <div class="range-ctrl">
      <div>{{ t('tools.window') }}: <strong class="tabular">{{ window }}</strong>
        <q-slider v-model="window" :min="5" :max="25" :step="1" color="primary" dense :aria-label="t('tools.window')" /></div>
      <div>{{ t('tools.maxRange') }}: <strong class="tabular">{{ maxRange }}%</strong>
        <q-slider v-model="maxRange" :min="2" :max="15" :step="0.5" color="primary" dense :aria-label="t('tools.maxRange')" /></div>
    </div>
    <div class="range-row">
      <strong>{{ t('tools.zones', { n: zones.length }) }}</strong>
      <q-btn flat no-caps dense color="primary" icon="refresh" :label="t('tools.newChart')" @click="seed = seed + 1" />
    </div>
    <ul class="range-list tabular">
      <li v-for="(z, i) in zones" :key="i">
        <span>{{ n(z.low, { maximumFractionDigits: 2 }) }} – {{ n(z.high, { maximumFractionDigits: 2 }) }} €</span>
        <span :class="z.breakout === 'up' ? 'gain' : z.breakout === 'down' ? 'loss' : ''">
          {{ z.breakout === 'up' ? t('tools.breakoutUp') : z.breakout === 'down' ? t('tools.breakoutDown') : t('tools.breakoutNone') }}
        </span>
      </li>
    </ul>
    <p class="tool__tip">{{ t('tools.rangeTip') }}</p>
  </div>
</template>

<style scoped>
.range-chart {
  width: 100%;
  height: auto;
  border-radius: 12px;
  background: repeating-linear-gradient(180deg, transparent 0 29px, rgba(233, 226, 207, 0.06) 29px 30px), rgba(20, 23, 49, 0.7);
}
.range-ctrl {
  display: grid;
  gap: 0.25rem;
  margin-top: 0.75rem;
  font-size: var(--step--1);
}
.range-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 0.5rem;
}
.range-list {
  list-style: none;
  margin: 0.25rem 0 0;
  padding: 0;
  font-size: var(--step--1);
}
.range-list li {
  display: flex;
  justify-content: space-between;
  padding: 0.35rem 0;
  border-bottom: 1px dashed rgba(233, 226, 207, 0.12);
}
</style>
