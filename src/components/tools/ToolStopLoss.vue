<script setup>
import { computed, ref } from 'vue'
import { useLocalized } from 'src/composables/useLocalized'
import { stopPrice } from 'src/finance/formulas'
import NumField from './NumField.vue'
import PriceLadder from './PriceLadder.vue'

const { t, money } = useLocalized()
const side = ref('long')
const method = ref('percent')
const entry = ref(100)
const percent = ref(5)
const atr = ref(2.5)
const multiplier = ref(2)
const level = ref(94)
const buffer = ref(0.5)
const stop = computed(() => stopPrice({ entry: entry.value, method: method.value, percent: percent.value, atr: atr.value, multiplier: multiplier.value, level: level.value, buffer: buffer.value, side: side.value }))
const loss = computed(() => Math.abs(entry.value - stop.value))
</script>

<template>
  <div class="tool">
    <p class="tool__intro">{{ t('tools.stopIntro') }}</p>
    <q-btn-toggle v-model="side" spread no-caps unelevated toggle-color="primary" toggle-text-color="dark" color="dark" text-color="secondary"
      :options="[{ label: t('tools.long'), value: 'long' }, { label: t('tools.short'), value: 'short' }]" class="tool__toggle" />
    <q-btn-toggle v-model="method" spread no-caps unelevated toggle-color="primary" toggle-text-color="dark" color="dark" text-color="secondary"
      :options="[{ label: t('tools.byPercent'), value: 'percent' }, { label: 'ATR', value: 'atr' }, { label: t('tools.level'), value: 'level' }]" class="tool__toggle" />
    <div class="field-grid">
      <NumField v-model="entry" :label="t('tools.entry')" suffix="€" />
      <NumField v-if="method === 'percent'" v-model="percent" :label="t('tools.percent')" suffix="%" />
      <template v-if="method === 'atr'">
        <NumField v-model="atr" :label="t('tools.atr')" suffix="€" />
        <NumField v-model="multiplier" :label="t('tools.multiplier')" suffix="×" />
      </template>
      <template v-if="method === 'level'">
        <NumField v-model="level" :label="t('tools.level')" suffix="€" />
        <NumField v-model="buffer" :label="t('tools.buffer')" suffix="%" />
      </template>
    </div>
    <dl class="results tabular">
      <div><dt>{{ t('tools.stopResult') }}</dt><dd class="loss">{{ money(Math.round(stop * 100) / 100) }}</dd></div>
      <div><dt>{{ t('tools.lossPerUnit') }}</dt><dd>{{ money(Math.round(loss * 100) / 100) }}</dd></div>
    </dl>
    <PriceLadder :entry="entry" :stop="stop" :labels="{ entry: t('tools.entry'), stop: t('tools.stopPrice'), target: t('tools.target') }" />
  </div>
</template>
