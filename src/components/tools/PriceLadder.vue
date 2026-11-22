<script setup>
/** Entry, stop and target drawn as a price ladder: red risk zone, green reward zone. */
import { computed } from 'vue'
import { useLocalized } from 'src/composables/useLocalized'

const props = defineProps({
  entry: { type: Number, required: true },
  stop: { type: Number, default: null },
  target: { type: Number, default: null },
  labels: { type: Object, required: true },
})
const { n } = useLocalized()
const H = 170, W = 300, PAD = 14
const values = computed(() => [props.entry, props.stop, props.target].filter((v) => Number.isFinite(v)))
const lo = computed(() => Math.min(...values.value))
const hi = computed(() => Math.max(...values.value))
const y = (v) => {
  const span = hi.value - lo.value || 1
  return PAD + (1 - (v - lo.value) / span) * (H - 2 * PAD)
}
const fmt = (v) => n(v, { maximumFractionDigits: 2 })
</script>

<template>
  <svg :viewBox="`0 0 ${W} ${H}`" class="ladder" role="img" :aria-label="`${labels.entry} ${fmt(entry)}`">
    <rect v-if="Number.isFinite(stop)" x="70" :y="Math.min(y(entry), y(stop))" width="150" :height="Math.abs(y(stop) - y(entry))" fill="rgba(216,112,95,.22)" />
    <rect v-if="Number.isFinite(target)" x="70" :y="Math.min(y(entry), y(target))" width="150" :height="Math.abs(y(target) - y(entry))" fill="rgba(108,191,148,.2)" />
    <g v-for="row in [
      { v: target, label: labels.target, color: '#6cbf94' },
      { v: entry, label: labels.entry, color: '#e9e2cf' },
      { v: stop, label: labels.stop, color: '#d8705f' },
    ].filter((r) => Number.isFinite(r.v))" :key="row.label">
      <line x1="70" :y1="y(row.v)" x2="220" :y2="y(row.v)" :stroke="row.color" stroke-width="2" :stroke-dasharray="row.label === labels.entry ? '' : '6 4'" />
      <text x="62" :y="y(row.v) + 4" text-anchor="end" :fill="row.color" font-size="12" font-family="Alegreya Sans, sans-serif">{{ row.label }}</text>
      <text x="228" :y="y(row.v) + 4" :fill="row.color" font-size="12" font-weight="700" font-family="Alegreya Sans, sans-serif">{{ fmt(row.v) }}</text>
    </g>
  </svg>
</template>

<style scoped>
.ladder {
  display: block;
  width: 100%;
  max-width: 340px;
  height: auto;
  margin: 0.75rem auto 0;
}
</style>
