<script setup>
import { computed, defineAsyncComponent } from 'vue'
// chart-heavy tools load (with lightweight-charts) only when opened
const ToolTrader = defineAsyncComponent(() => import('./ToolTrader.vue'))
const ToolWallet = defineAsyncComponent(() => import('./ToolWallet.vue'))
const ToolAnalysis = defineAsyncComponent(() => import('./ToolAnalysis.vue'))
const ToolBonds = defineAsyncComponent(() => import('./ToolBonds.vue'))
const ToolStrategy = defineAsyncComponent(() => import('./ToolStrategy.vue'))
const ToolConsolidation = defineAsyncComponent(() => import('./ToolConsolidation.vue'))
import { useLocalized } from 'src/composables/useLocalized'
import { toolsWindow, setTab } from 'src/composables/useToolsWindow'
import ToolCalculator from './ToolCalculator.vue'

import ToolRMultiple from './ToolRMultiple.vue'
import ToolStopLoss from './ToolStopLoss.vue'
import ToolPositionSize from './ToolPositionSize.vue'

import CompoundPlayground from 'components/CompoundPlayground.vue'

const { t } = useLocalized()
const tab = computed({ get: () => toolsWindow.tab, set: (v) => setTab(v) })
const TABS = [
  { id: 'calc', icon: 'calculate' },
  { id: 'compound', icon: 'auto_graph' },
  { id: 'rmult', icon: 'straighten' },
  { id: 'stop', icon: 'do_not_disturb_on' },
  { id: 'size', icon: 'scale' },
  { id: 'range', icon: 'candlestick_chart' },
  { id: 'analysis', icon: 'fact_check' },
  { id: 'bonds', icon: 'receipt' },
  { id: 'strategy', icon: 'route' },
  { id: 'wallet', icon: 'account_balance_wallet' },
  { id: 'trader', icon: 'currency_exchange' },
]
</script>

<template>
  <div class="tools">
    <div class="tools__inner">
      <q-tabs v-model="tab" dense no-caps inline-label outside-arrows mobile-arrows active-color="primary" indicator-color="primary" class="tools__tabs" align="left">
        <q-tab v-for="x in TABS" :key="x.id" :name="x.id" :icon="x.icon" :label="t(`tools.${x.id}`)" />
      </q-tabs>
      <section class="tools__panel">
        <ToolCalculator v-if="tab === 'calc'" />
        <CompoundPlayground v-else-if="tab === 'compound'" with-contributions />
        <ToolRMultiple v-else-if="tab === 'rmult'" />
        <ToolStopLoss v-else-if="tab === 'stop'" />
        <ToolPositionSize v-else-if="tab === 'size'" />
        <ToolConsolidation v-else-if="tab === 'range'" />
        <ToolWallet v-else-if="tab === 'wallet'" />
        <ToolAnalysis v-else-if="tab === 'analysis'" />
        <ToolBonds v-else-if="tab === 'bonds'" />
        <ToolStrategy v-else-if="tab === 'strategy'" />
        <ToolTrader v-else />
      </section>
    </div>
  </div>
</template>

<style scoped>
.tools__tabs {
  position: sticky;
  top: 0;
  z-index: 1;
  background: var(--cover);
  border-bottom: 1px solid rgba(233, 226, 207, 0.12);
}
.tools__panel {
  padding: 1rem 1rem 1.25rem;
}
/* shared tool styles */
.tools__panel :deep(.tool__intro) {
  margin: 0 0 0.9rem;
  line-height: 1.55;
  color: var(--paper-dim);
}
.tools__panel :deep(.tool__toggle) {
  margin-bottom: 0.6rem;
  border: 1px solid rgba(233, 226, 207, 0.15);
  border-radius: 10px;
}
.tools__panel :deep(.field-grid) {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.6rem;
}
.tools__panel :deep(.results) {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.6rem;
  margin: 1rem 0 0;
}
.tools__panel :deep(.results div) {
  padding: 0.7rem 0.8rem;
  border-radius: 12px;
  background: var(--cover);
}
.tools__panel :deep(.results .results__main) {
  grid-column: 1 / -1;
  background: var(--brass-soft);
}
.tools__panel :deep(.results .results__main dd) {
  font-size: var(--step-3);
  color: var(--brass);
}
.tools__panel :deep(.results dt) {
  font-size: var(--step--1);
  color: var(--paper-dim);
}
.tools__panel :deep(.results dd) {
  margin: 0.15rem 0 0;
  font-size: var(--step-1);
  font-weight: 700;
}
.tools__panel :deep(.tool__warn) {
  margin: 0.75rem 0 0;
  font-weight: 700;
}
.tools__panel :deep(.tool__tip) {
  margin: 0.75rem 0 0;
  padding: 0.6rem 0.75rem;
  border-left: 3px solid var(--brass);
  background: rgba(201, 162, 76, 0.07);
  border-radius: 0 10px 10px 0;
}
</style>
