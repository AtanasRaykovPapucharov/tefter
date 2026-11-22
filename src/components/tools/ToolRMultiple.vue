<script setup>
import { computed, ref } from 'vue'
import { useLocalized } from 'src/composables/useLocalized'
import { rMultiple } from 'src/finance/formulas'
import NumField from './NumField.vue'
import PriceLadder from './PriceLadder.vue'

const { t, n, money } = useLocalized()
const side = ref('long')
const entry = ref(50)
const stop = ref(45)
const target = ref(65)
const exit = ref(0)
const r = computed(() => rMultiple({ entry: entry.value, stop: stop.value, target: target.value, exit: exit.value || null, side: side.value }))
const fmtR = (v) => `${v > 0 ? '+' : v < 0 ? '−' : ''}${n(Math.abs(v), { maximumFractionDigits: 2 })}R`
</script>

<template>
  <div class="tool">
    <p class="tool__intro">{{ t('tools.rmultIntro') }}</p>
    <q-btn-toggle v-model="side" spread no-caps unelevated toggle-color="primary" toggle-text-color="dark" color="dark" text-color="secondary"
      :options="[{ label: t('tools.long'), value: 'long' }, { label: t('tools.short'), value: 'short' }]" class="tool__toggle" />
    <div class="field-grid">
      <NumField v-model="entry" :label="t('tools.entry')" suffix="€" />
      <NumField v-model="stop" :label="t('tools.stopPrice')" suffix="€" />
      <NumField v-model="target" :label="t('tools.target')" suffix="€" />
      <NumField v-model="exit" :label="t('tools.exit')" suffix="€" />
    </div>
    <p v-if="!r" class="tool__warn loss">{{ t('tools.rmultInvalid') }}</p>
    <template v-else>
      <dl class="results tabular">
        <div><dt>{{ t('tools.riskPerUnit') }}</dt><dd class="loss">{{ money(r.risk) }} = 1R</dd></div>
        <div><dt>{{ t('tools.rewardPerUnit') }}</dt><dd class="gain">{{ money(r.reward) }}</dd></div>
        <div><dt>{{ t('tools.rr') }}</dt><dd>{{ n(r.rr, { maximumFractionDigits: 2 }) }} : 1</dd></div>
        <div v-if="r.breakEvenWinRate != null"><dt>{{ t('tools.breakEven') }}</dt><dd>{{ n(r.breakEvenWinRate * 100, { maximumFractionDigits: 1 }) }}%</dd></div>
        <div v-if="r.result != null"><dt>{{ t('tools.result') }}</dt><dd :class="r.result >= 0 ? 'gain' : 'loss'">{{ fmtR(r.result) }}</dd></div>
      </dl>
      <PriceLadder :entry="entry" :stop="stop" :target="target" :labels="{ entry: t('tools.entry'), stop: t('tools.stopPrice'), target: t('tools.target') }" />
    </template>
  </div>
</template>
