<script setup>
/** Numeric input that accepts "12,5" and "12.5"; keeps the keyboard numeric on phones. */
const model = defineModel({ type: Number, default: 0 })
defineProps({ label: { type: String, required: true }, suffix: { type: String, default: '' } })
function onInput(v) {
  const num = Number(String(v ?? '').replace(/\s/g, '').replace(',', '.'))
  if (Number.isFinite(num)) model.value = num
}
</script>

<template>
  <q-input
    :model-value="String(model)"
    dark
    filled
    dense
    inputmode="decimal"
    :label="label"
    :suffix="suffix"
    class="num-field"
    @update:model-value="onInput"
  />
</template>

<style scoped>
.num-field :deep(input) {
  font-variant-numeric: tabular-nums;
  font-weight: 700;
}
</style>
