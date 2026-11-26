<script setup>
/**
 * Two linked amounts, like Key App's CryptoConverter: type in either field,
 * the other follows at the current rate (minus the fee); ⇅ swaps the direction.
 *   from / to — asset codes (e.g. EUR → USDC, ORB → USDC)
 *   rate      — how many `to` one `from` is worth
 *   v-model   — the amount in `from`
 */
import { computed, ref, watch } from 'vue'
import { useLocalized } from 'src/composables/useLocalized'
import { FEE_RATE } from 'src/finance/trader'

const props = defineProps({
  from: { type: String, required: true },
  to: { type: String, required: true },
  rate: { type: Number, required: true },
  withFee: { type: Boolean, default: true },
  noSwap: { type: Boolean, default: false },
  decimalsFrom: { type: Number, default: 2 },
  decimalsTo: { type: Number, default: 2 },
})
const emit = defineEmits(['swap'])
const amount = defineModel({ type: Number, default: 0 })
const { t, n } = useLocalized()

const factor = computed(() => props.rate * (props.withFee ? 1 - FEE_RATE : 1))
const toAmount = computed(() => amount.value * factor.value)
const fmt = (v, d) => n(v, { maximumFractionDigits: d, useGrouping: false })

// local text, so typing "12," isn't reformatted under the cursor
const fromText = ref(fmt(amount.value, props.decimalsFrom))
const toText = ref(fmt(toAmount.value, props.decimalsTo))
let editing = null
watch([amount, factor], () => {
  if (editing !== 'from') fromText.value = fmt(amount.value, props.decimalsFrom)
  if (editing !== 'to') toText.value = fmt(toAmount.value, props.decimalsTo)
})
const parse = (v) => Number(String(v ?? '').replace(/\s/g, '').replace(',', '.'))
function onFrom(v) {
  editing = 'from'
  fromText.value = v
  const x = parse(v)
  if (Number.isFinite(x)) amount.value = x
  editing = null
  toText.value = fmt(toAmount.value, props.decimalsTo)
}
function onTo(v) {
  editing = 'to'
  toText.value = v
  const x = parse(v)
  if (Number.isFinite(x)) amount.value = Math.floor((x / factor.value) * 10 ** props.decimalsFrom) / 10 ** props.decimalsFrom
  editing = null
  fromText.value = fmt(amount.value, props.decimalsFrom)
}
</script>

<template>
  <div class="conv">
    <label class="conv__row">
      <span class="conv__label">{{ t('wallet.youGive') }}</span>
      <input class="conv__input tabular" inputmode="decimal" :value="fromText" :aria-label="`${t('wallet.youGive')} ${from}`" @input="onFrom($event.target.value)" />
      <strong class="conv__asset">{{ from }}</strong>
    </label>
    <div class="conv__mid">
      <span class="conv__rate tabular">1 {{ from }} = {{ n(rate, { maximumFractionDigits: rate < 1 ? 6 : 4 }) }} {{ to }}</span>
      <q-btn v-if="!noSwap" round dense unelevated color="primary" text-color="dark" icon="swap_vert" :aria-label="t('wallet.swap')" @click="emit('swap')" />
    </div>
    <label class="conv__row">
      <span class="conv__label">{{ t('wallet.youGet') }}</span>
      <input class="conv__input tabular" inputmode="decimal" :value="toText" :aria-label="`${t('wallet.youGet')} ${to}`" @input="onTo($event.target.value)" />
      <strong class="conv__asset">{{ to }}</strong>
    </label>
    <small v-if="withFee" class="conv__fee">{{ t('wallet.feeNote', { fee: n(FEE_RATE * 100, { maximumFractionDigits: 4 }) }) }}</small>
  </div>
</template>

<style scoped>
.conv { display: grid; gap: 0.35rem; padding: 0.75rem; border-radius: 14px; background: rgba(20, 23, 49, 0.6); border: 1px solid rgba(201, 162, 76, 0.25); }
.conv__row { display: grid; grid-template-columns: 1fr auto; grid-template-rows: auto auto; column-gap: 0.5rem; padding: 0.45rem 0.65rem; border-radius: 10px; background: var(--cover); cursor: text; }
.conv__label { grid-column: 1 / -1; font-size: 0.75rem; color: var(--paper-dim); }
.conv__input { min-width: 0; border: 0; background: transparent; color: var(--paper); font: 700 1.35rem var(--sans); outline: none; }
.conv__asset { align-self: center; padding: 0.15rem 0.55rem; border-radius: 999px; background: var(--brass-soft); color: var(--brass); font-size: 0.85rem; }
.conv__row:focus-within { outline: 2px solid var(--brass); outline-offset: -2px; }
.conv__mid { display: flex; justify-content: space-between; align-items: center; padding: 0 0.3rem; }
.conv__rate { font-size: 0.8rem; color: var(--info, #8fb3e8); }
.conv__fee { color: var(--paper-dim); font-size: 0.72rem; text-align: right; }
</style>
