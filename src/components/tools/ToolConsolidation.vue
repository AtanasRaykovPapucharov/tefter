<script setup>
import { computed, ref, watch } from 'vue'
import { useLightweight } from 'src/composables/useLightweight'
import { C } from 'src/composables/chartTheme'
import { useLocalized } from 'src/composables/useLocalized'
import { findConsolidations, samplePrices } from 'src/finance/formulas'

const { t, n } = useLocalized()
const seed = ref(7)
const window = ref(8)
const maxRange = ref(6)
const prices = computed(() => samplePrices(seed.value, 120))
const zones = computed(() => findConsolidations(prices.value, window.value, maxRange.value))

// TradingView lightweight-charts: price line, band lines for each zone, breakout markers
const chartEl = ref(null)
const DAY = 86400
const T0 = Math.floor(Date.UTC(2026, 0, 1) / 1000)
let priceSeries = null
let markers = null
let bands = []
const { chart } = useLightweight(
  chartEl,
  (ch, lib) => {
    priceSeries = ch.addSeries(lib.LineSeries, { color: C.paper, lineWidth: 2, priceLineVisible: false, lastValueVisible: false })
    markers = lib.createSeriesMarkers(priceSeries, [])
    draw(lib)
  },
  { timeVisible: false, priceFormatter: (v) => n(v, { maximumFractionDigits: 2 }) },
)
let libRef = null
function draw(lib = libRef) {
  libRef = lib
  if (!priceSeries || !lib) return
  priceSeries.setData(prices.value.map((p, i) => ({ time: T0 + i * DAY, value: p })))
  bands.forEach((b) => chart.value.removeSeries(b))
  bands = []
  const band = (z, value, color) => {
    const sr = chart.value.addSeries(lib.LineSeries, { color, lineWidth: 1, lineStyle: 2, priceLineVisible: false, lastValueVisible: false, crosshairMarkerVisible: false })
    sr.setData([{ time: T0 + z.start * DAY, value }, { time: T0 + z.end * DAY, value }])
    bands.push(sr)
  }
  for (const z of zones.value) {
    band(z, z.high, C.brass)
    band(z, z.low, C.brass)
  }
  markers.setMarkers(
    zones.value
      .filter((z) => z.breakout && z.end + 1 < prices.value.length)
      .map((z) => ({
        time: T0 + (z.end + 1) * DAY,
        position: z.breakout === 'up' ? 'belowBar' : 'aboveBar',
        color: z.breakout === 'up' ? C.gain : C.loss,
        shape: z.breakout === 'up' ? 'arrowUp' : 'arrowDown',
      })),
  )
  chart.value.timeScale().fitContent()
}
watch([prices, zones], () => draw())
</script>

<template>
  <div class="tool">
    <p class="tool__intro">{{ t('tools.rangeIntro') }}</p>
    <div ref="chartEl" class="range-chart" role="img" :aria-label="t('tools.zones', { n: zones.length })" />
    <div class="range-ctrl">
      <div>{{ t('tools.window') }}: <strong class="tabular">{{ window }}</strong>
        <q-slider dark v-model="window" :min="5" :max="25" :step="1" color="primary" dense :aria-label="t('tools.window')" /></div>
      <div>{{ t('tools.maxRange') }}: <strong class="tabular">{{ maxRange }}%</strong>
        <q-slider dark v-model="maxRange" :min="2" :max="15" :step="0.5" color="primary" dense :aria-label="t('tools.maxRange')" /></div>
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
  height: 220px;
  border-radius: 12px;
  background: rgba(20, 23, 49, 0.7);
  overflow: hidden;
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
