<script setup>
import { useGameStore } from 'src/stores/game'
import { useLocalized } from 'src/composables/useLocalized'
import { LESSONS, LESSON_ORDER } from 'src/story/lessons'
import { STAMPS } from 'src/story/stamps'
import StampGrid from 'components/StampGrid.vue'
import LessonReview from 'components/LessonReview.vue'
import CompoundPlayground from 'components/CompoundPlayground.vue'

const game = useGameStore()
const { t, tx } = useLocalized()
const unlocked = (id) => game.lessons.includes(id)
</script>

<template>
  <q-page class="glossary">
    <div class="glossary__inner">
      <h1 class="glossary__title serif">{{ t('glossary.title') }}</h1>
      <p class="glossary__count">{{ t('glossary.count', { n: game.lessons.length, total: LESSON_ORDER.length }) }}</p>

      <ul class="pages">
        <li v-for="id in LESSON_ORDER" :key="id" class="sheet ruled" :class="{ 'sheet--locked': !unlocked(id) }">
          <template v-if="unlocked(id)">
            <h2 class="sheet__title serif">
              <q-icon :name="LESSONS[id].icon" size="20px" />
              {{ tx(LESSONS[id].title) }}
            </h2>
            <p class="sheet__body">{{ tx(LESSONS[id].body) }}</p>
            <p v-if="LESSONS[id].formula" class="sheet__formula tabular">{{ tx(LESSONS[id].formula) }}</p>
            <CompoundPlayground v-if="id === 'compound'" />
          </template>
          <template v-else>
            <h2 class="sheet__title serif"><q-icon name="lock" size="20px" />· · ·</h2>
            <p class="sheet__body">{{ t('glossary.locked') }}</p>
          </template>
        </li>
      </ul>

      <LessonReview />

      <h2 class="glossary__title glossary__title--stamps serif">{{ t('stamps.title') }}</h2>
      <p class="glossary__count">{{ t('stamps.count', { n: game.stampsEarned.length, total: STAMPS.length }) }}</p>
      <StampGrid />
    </div>
  </q-page>
</template>

<style scoped>
.glossary {
  padding: 1.5rem 1.25rem 3rem;
}
.glossary__inner {
  max-width: 64rem;
  margin: 0 auto;
}
.glossary__title {
  margin: 0;
  font-size: var(--step-3);
  font-weight: 500;
}
.glossary__title--stamps {
  margin-top: 2.5rem;
  font-size: var(--step-2);
}
.glossary__count {
  margin: 0.4rem 0 1.5rem;
  color: var(--paper-dim);
}
.pages {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 19rem), 1fr));
  gap: 1rem;
}
.sheet {
  padding: 0.5rem 1rem 1rem calc(2.25rem + 0.75rem);
  border-radius: 6px 12px 12px 6px;
}
.sheet__title {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  margin: 0;
  font-size: var(--step-1);
  font-weight: 500;
  line-height: calc(var(--line) * 1.5);
  color: var(--brass);
}
.sheet__body {
  margin: 0;
  line-height: var(--line);
}
.sheet__formula {
  margin: 0.5rem 0 0;
  line-height: var(--line);
  font-weight: 700;
  color: var(--brass);
}
.sheet--locked {
  opacity: 0.55;
}
.sheet--locked .sheet__title {
  color: var(--paper-dim);
}
</style>
