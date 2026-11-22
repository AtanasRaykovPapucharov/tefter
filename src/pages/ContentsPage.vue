<script setup>
import { useRouter } from 'vue-router'
import { useGameStore } from 'src/stores/game'
import { useLocalized } from 'src/composables/useLocalized'
import { CHAPTERS } from 'src/story'
import ChapterArt from 'components/ChapterArt.vue'

const game = useGameStore()
const router = useRouter()
const { t, tx } = useLocalized()

const pagesOf = (c) => Object.keys(c.passages)
const discovered = (c) => pagesOf(c).filter((id) => game.pagesSeen.includes(id)).length
const status = (c) =>
  game.chapter?.id === c.id && game.started ? 'current' : game.finishedChapters.includes(c.id) ? 'done' : discovered(c) ? 'seen' : 'open'

function read(c) {
  if (status(c) !== 'current') game.startChapter(c.id)
  router.push('/read')
}
</script>

<template>
  <q-page class="contents">
    <div class="contents__inner">
      <h1 class="contents__title serif">{{ t('contents.title') }}</h1>
      <ol class="toc">
        <li v-for="c in CHAPTERS" :key="c.id" class="toc__item" :class="[`toc__item--${status(c)}`, { 'toc__item--route': c.route }]">
          <ChapterArt :id="c.id" class="toc__art" />
          <div class="toc__body">
            <p class="toc__num">
              {{ c.number === 0 ? t('chapter.prologue') : t('chapter.label', { n: c.number }) }}
              <span v-if="c.route"> — {{ t('contents.path') }}: {{ t(`contents.${c.route}`) }}</span>
            </p>
            <h2 class="toc__name serif">{{ tx(c.title) }}</h2>
            <p class="toc__topic">{{ tx(c.topic) }}</p>
            <p class="toc__found tabular">{{ t('contents.discovered', { n: discovered(c), total: pagesOf(c).length }) }}</p>
          </div>
          <q-btn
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
  max-width: 46rem;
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
  grid-template-columns: auto 1fr auto;
  gap: 0.75rem;
  align-items: center;
  padding: 1rem 0;
  border-bottom: 1px dashed rgba(233, 226, 207, 0.18);
}
.toc__item--route {
  margin-left: 1.25rem;
  padding-left: 0.75rem;
  border-left: 2px solid rgba(201, 162, 76, 0.4);
}
.toc__art {
  width: 72px !important;
  height: 48px !important;
  margin: 0 !important;
}
.toc__num {
  margin: 0;
  font-size: var(--step--1);
  color: var(--brass);
  font-weight: 700;
}
.toc__name {
  margin: 0.1rem 0 0;
  font-size: var(--step-1);
  font-weight: 500;
  line-height: 1.25;
}
.toc__topic,
.toc__found {
  margin: 0.2rem 0 0;
  font-size: var(--step--1);
  color: var(--paper-dim);
}
.toc__btn {
  min-height: 40px;
  padding: 0 0.75rem;
}
@media (max-width: 480px) {
  .toc__item {
    grid-template-columns: 1fr auto;
  }
  .toc__art {
    display: none !important;
  }
}
</style>
