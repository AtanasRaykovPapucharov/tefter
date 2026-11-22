<script setup>
/** A plain pocket calculator: + − × ÷ %, decimals, backspace. */
import { computed, ref } from 'vue'
import { useLocalized } from 'src/composables/useLocalized'

const { t, n } = useLocalized()
const current = ref('0')
const acc = ref(null)
const op = ref(null)
const fresh = ref(false)

const display = computed(() => {
  const v = Number(current.value)
  if (!Number.isFinite(v)) return '—'
  const hasDot = current.value.includes('.')
  const decimals = hasDot ? current.value.split('.')[1].length : 0
  const s = n(v, { maximumFractionDigits: 10, minimumFractionDigits: Math.min(decimals, 10) })
  return current.value.endsWith('.') ? s + (n(1.5).includes(',') ? ',' : '.') : s
})

const calc = (a, b, o) => (o === '+' ? a + b : o === '−' ? a - b : o === '×' ? a * b : b === 0 ? NaN : a / b)
function digit(d) {
  if (fresh.value || current.value === '0') current.value = d === '.' ? '0.' : d
  else if (d !== '.' || !current.value.includes('.')) current.value += d
  fresh.value = false
}
function operator(o) {
  if (op.value && !fresh.value) current.value = String(+calc(acc.value, Number(current.value), op.value).toPrecision(12))
  acc.value = Number(current.value)
  op.value = o
  fresh.value = true
}
function equals() {
  if (!op.value) return
  current.value = String(+calc(acc.value, Number(current.value), op.value).toPrecision(12))
  op.value = null
  acc.value = null
  fresh.value = true
}
function percent() {
  // 200 + 10% → 220 ; 50% → 0.5
  const v = Number(current.value)
  current.value = String(op.value && ['+', '−'].includes(op.value) ? (acc.value * v) / 100 : v / 100)
  fresh.value = true
}
function back() {
  current.value = current.value.length > 1 ? current.value.slice(0, -1) : '0'
}
function clear() {
  current.value = '0'
  acc.value = null
  op.value = null
}
const KEYS = ['C', '⌫', '%', '÷', '7', '8', '9', '×', '4', '5', '6', '−', '1', '2', '3', '+', '0', '.', '=']
function press(k) {
  if (/\d/.test(k) || k === '.') digit(k)
  else if (k === 'C') clear()
  else if (k === '⌫') back()
  else if (k === '%') percent()
  else if (k === '=') equals()
  else operator(k)
}
</script>

<template>
  <div class="calc">
    <output class="calc__display tabular" aria-live="polite">
      <small v-if="op">{{ n(acc) }} {{ op }}</small>
      {{ display }}
    </output>
    <div class="calc__keys">
      <button
        v-for="k in KEYS"
        :key="k"
        type="button"
        class="calc__key"
        :class="{ 'calc__key--op': ['÷', '×', '−', '+', '='].includes(k), 'calc__key--wide': k === '0', 'calc__key--fn': ['C', '⌫', '%'].includes(k) }"
        :aria-label="k === 'C' ? t('tools.calcClear') : k"
        @click="press(k)"
      >
        {{ k === '.' ? (n(1.5).includes(',') ? ',' : '.') : k }}
      </button>
    </div>
  </div>
</template>

<style scoped>
.calc {
  max-width: 340px;
  margin: 0 auto;
}
.calc__display {
  display: grid;
  justify-items: end;
  min-height: 84px;
  padding: 0.75rem 1rem;
  border-radius: 14px;
  background: rgba(20, 23, 49, 0.8);
  font: 700 2rem/1.2 var(--sans);
  overflow-wrap: anywhere;
}
.calc__display small {
  font-size: 0.9rem;
  color: var(--paper-dim);
  font-weight: 400;
}
.calc__keys {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 0.5rem;
  margin-top: 0.75rem;
}
.calc__key {
  min-height: 56px;
  border: 0;
  border-radius: 14px;
  background: var(--cover);
  color: var(--paper);
  font: 500 1.35rem var(--sans);
  cursor: pointer;
  transition: transform 0.08s ease, background 0.15s ease;
}
.calc__key:active {
  transform: scale(0.96);
}
.calc__key--fn {
  background: #2a2f63;
  color: var(--brass);
}
.calc__key--op {
  background: var(--brass);
  color: var(--night);
  font-weight: 700;
}
.calc__key--wide {
  grid-column: span 2;
}
</style>
