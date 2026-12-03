<script setup>
import { computed, ref } from 'vue'
import { useLocalized } from 'src/composables/useLocalized'
import { sizePosition } from 'src/finance/formulas'
import NumField from './NumField.vue'

const { t, n, money } = useLocalized()
const account = ref(5000)
const riskPct = ref(1)
const entry = ref(40)
const stop = ref(37)
const fractional = ref(false)
const r = computed(() => sizePosition({ account: account.value, riskPct: riskPct.value, entry: entry.value, stop: stop.value, decimals: fractional.value ? 6 : 0 }))
const exposure = computed(() => (r.value ? (r.value.value / account.value) * 100 : 0))
</script>

<template>
  <div class="tool">
    <p class="tool__intro">{{ t('tools.sizeIntro') }}</p>
    <div class="field-grid">
      <NumField v-model="account" :label="t('tools.account')" suffix="€" />
      <NumField v-model="riskPct" :label="t('tools.riskPct')" suffix="%" />
      <NumField v-model="entry" :label="t('tools.entry')" suffix="€" />
      <NumField v-model="stop" :label="t('tools.stopPrice')" suffix="€" />
    </div>
    <q-toggle dark v-model="fractional" :label="t('tools.decimals')" color="primary" class="q-mt-sm" />
    <dl v-if="r" class="results tabular">
      <div class="results__main"><dt>{{ t('tools.units') }}</dt><dd>{{ n(r.units, { maximumFractionDigits: 6 }) }}</dd></div>
      <div><dt>{{ t('tools.riskAmount') }}</dt><dd class="loss">{{ money(r.actualRisk) }}</dd></div>
      <div><dt>{{ t('tools.value') }}</dt><dd>{{ money(Math.round(r.value * 100) / 100) }}</dd></div>
      <div><dt>{{ t('tools.exposure') }}</dt><dd :class="{ loss: exposure > 100 }">{{ n(exposure, { maximumFractionDigits: 1 }) }}%</dd></div>
    </dl>
    <p v-if="r && exposure > 100" class="tool__warn loss">{{ t('tools.leverageWarning') }}</p>
  </div>
</template>
