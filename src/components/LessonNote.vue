<script setup>
import { LESSONS } from 'src/story/lessons'
import { useLocalized } from 'src/composables/useLocalized'
import CompoundPlayground from 'components/CompoundPlayground.vue'
const props = defineProps({ id: { type: String, required: true } })
const { t, tx } = useLocalized()
const lesson = LESSONS[props.id]
</script>

<template>
  <aside v-if="lesson" class="lesson" :aria-label="t('lesson.newPage')">
    <q-icon :name="lesson.icon" size="22px" class="lesson__icon" />
    <div>
      <p class="lesson__kicker">{{ t('lesson.newPage') }}</p>
      <h3 class="lesson__title serif">{{ tx(lesson.title) }}</h3>
      <p class="lesson__body">{{ tx(lesson.body) }}</p>
      <p v-if="lesson.formula" class="lesson__formula tabular">{{ tx(lesson.formula) }}</p>
      <CompoundPlayground v-if="id === 'compound' || id === 'fundFees'" />
    </div>
  </aside>
</template>

<style scoped>
.lesson {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 0.85rem;
  /* a margin note: no box, just a thin brass line, like a pencil mark */
  margin: 2.25rem 0;
  padding: 0.25rem 0 0.25rem 1.1rem;
  border-left: 2px solid rgba(201, 162, 76, 0.55);
}
.lesson__icon {
  color: var(--brass);
  margin-top: 0.2rem;
}
.lesson__kicker {
  margin: 0;
  color: var(--brass);
  font-size: var(--step--1);
}
.lesson__title {
  margin: 0.15rem 0 0.4rem;
  font-size: var(--step-1);
  font-weight: 500;
  line-height: 1.3;
}
.lesson__body {
  margin: 0;
  line-height: 1.55;
  color: var(--paper);
}
.lesson__formula {
  margin: 0.6rem 0 0;
  padding: 0.4rem 0.6rem;
  background: var(--surface);
  border-radius: var(--radius-s);
  font-weight: 500;
  color: var(--brass);
}
</style>
