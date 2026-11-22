<script setup>
import { ref } from 'vue'
import { useLocalized } from 'src/composables/useLocalized'
import ToolCalculator from 'components/tools/ToolCalculator.vue'
import ToolRMultiple from 'components/tools/ToolRMultiple.vue'
import ToolStopLoss from 'components/tools/ToolStopLoss.vue'
import ToolPositionSize from 'components/tools/ToolPositionSize.vue'
import ToolConsolidation from 'components/tools/ToolConsolidation.vue'
import CompoundPlayground from 'components/CompoundPlayground.vue'

const { t } = useLocalized()
const tab = ref('calc')
const TABS = [
  { id: 'calc', icon: 'calculate' },
  { id: 'compound', icon: 'auto_graph' },
  { id: 'rmult', icon: 'straighten' },
  { id: 'stop', icon: 'do_not_disturb_on' },
  { id: 'size', icon: 'scale' },
  { id: 'range', icon: 'candlestick_chart' },
]
</script>

<template>
  <q-page class="tools">
    <div class="tools__inner">
      <h1 class="tools__title serif">{{ t('tools.title') }}</h1>
      <q-tabs v-model="tab" dense no-caps inline-label outside-arrows mobile-arrows active-color="primary" indicator-color="primary" class="tools__tabs" align="left">
        <q-tab v-for="x in TABS" :key="x.id" :name="x.id" :icon="x.icon" :label="t(`tools.${x.id}`)" />
      </q-tabs>
      <section class="tools__panel">
        <ToolCalculator v-if="tab === 'calc'" />
        <CompoundPlayground v-else-if="tab === 'compound'" with-contributions />
        <ToolRMultiple v-else-if="tab === 'rmult'" />
        <ToolStopLoss v-else-if="tab === 'stop'" />
        <ToolPositionSize v-else-if="tab === 'size'" />
        <ToolConsolidation v-else />
      </section>
    </div>
  </q-page>
</template>

<style scoped>
.tools {
  padding: 1.25rem 1rem 6rem;
}
.tools__inner {
  max-width: 40rem;
  margin: 0 auto;
}
.tools__title {
  margin: 0 0 0.75rem;
  font-size: var(--step-3);
  font-weight: 500;
}
.tools__tabs {
  border-bottom: 1px solid rgba(233, 226, 207, 0.12);
}
.tools__panel {
  padding-top: 1rem;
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
