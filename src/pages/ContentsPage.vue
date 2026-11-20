<script setup>
import { useRouter } from 'vue-router'
import { useGameStore } from 'src/stores/game'
import { useLocalized } from 'src/composables/useLocalized'
import { CHAPTERS, isPlayable } from 'src/story'

const game = useGameStore()
const router = useRouter()
const { t, tx } = useLocalized()

const status = (c) =>
  !isPlayable(c) ? 'soon' : game.chapter?.id === c.id && game.started ? 'current' : game.finishedChapters.includes(c.id) ? 'done' : 'open'

function read(c) {
  if (status(c) === 'current') router.push('/read')
  else {
    game.startChapter(c.id)
    router.push('/read')
  }
}
</script>

<template>
  <q-page class="contents">
    <div class="contents__inner">
      <h1 class="contents__title serif">{{ t('contents.title') }}</h1>
      <ol class="toc">
        <li v-for="c in CHAPTERS" :key="c.id" class="toc__item" :class="`toc__item--${status(c)}`">
          <span class="toc__num serif tabular">{{ c.number }}</span>
          <div class="toc__body">
            <h2 class="toc__name serif">{{ tx(c.title) }}</h2>
            <p class="toc__topic">{{ tx(c.topic) }}</p>
          </div>
          <span v-if="status(c) === 'soon'" class="toc__soon">{{ t('contents.soon') }}</span>
          <q-btn
            v-else
            :flat="status(c) !== 'current'"
            :unelevated="status(c) === 'current'"
            :color="status(c) === 'current' ? 'primary' : 'secondary'"
            :text-color="status(c) === 'current' ? 'dark' : undefined"
            no-caps
            dense
            :label="status(c) === 'current' ? t('contents.current') : status(c) === 'done' ? t('contents.replay') : t('contents.read')"
            :icon="status(c) === 'done' ? 'check' : undefined"
            class="toc__btn"
            @click="read(c)"
          />
        </li>
      </ol>
    </div>
  </q-page>
</template>

<style scoped>
.contents {
  padding: 1.5rem 1.25rem 3rem;
}
.contents__inner {
  max-width: 44rem;
  margin: 0 auto;
}
.contents__title {
  margin: 0 0 1.5rem;
  font-size: var(--step-3);
  font-weight: 500;
}
.toc {
  list-style: none;
  margin: 0;
  padding: 0;
}
.toc__item {
  display: grid;
  grid-template-columns: 2.5rem 1fr auto;
  gap: 0.75rem;
  align-items: center;
  padding: 1rem 0;
  border-bottom: 1px dashed rgba(233, 226, 207, 0.18);
}
.toc__num {
  font-size: var(--step-2);
  color: var(--brass);
  text-align: right;
}
.toc__name {
  margin: 0;
  font-size: var(--step-1);
  font-weight: 500;
  line-height: 1.25;
}
.toc__topic {
  margin: 0.2rem 0 0;
  font-size: var(--step--1);
  color: var(--paper-dim);
}
.toc__item--soon .toc__num,
.toc__item--soon .toc__name {
  color: var(--paper-dim);
  opacity: 0.6;
}
.toc__soon {
  font-size: var(--step--1);
  color: var(--paper-dim);
  font-style: italic;
}
.toc__btn {
  min-height: 40px;
  padding: 0 0.75rem;
}
</style>
