<script setup>
import { computed, nextTick, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useGameStore } from 'src/stores/game'
import { useLocalized } from 'src/composables/useLocalized'
import { meets } from 'src/story/engine'
import { CHAPTERS, chapterById, isPlayable } from 'src/story'
import { LESSON_ORDER } from 'src/story/lessons'

const ENDINGS = ['thrive', 'survive', 'close']
const ENDING_ICON = { thrive: 'local_florist', survive: 'balance', close: 'door_front' }
import LessonNote from 'components/LessonNote.vue'
import TaskCard from 'components/TaskCard.vue'
import DieRoll from 'components/DieRoll.vue'
import ChoiceList from 'components/ChoiceList.vue'

const game = useGameStore()
const router = useRouter()
const { t, tx, money } = useLocalized()

if (!game.started) game.newGame()

const p = computed(() => game.passage)
const chapter = computed(() => game.chapter)
const isChapterStart = computed(() => chapter.value?.start === p.value?.id)
const extras = computed(() => (p.value?.extra || []).filter((x) => meets(game.$state, x.if)))
const nextChapter = computed(() => (p.value?.end ? chapterById(p.value.end.next) : null))
const lessonsTotal = computed(() => game.lessons.length)
const ending = computed(() => p.value?.end?.ending || null)

function playAgain() {
  game.newGame()
}

function goNext() {
  if (isPlayable(nextChapter.value)) game.startChapter(nextChapter.value.id)
}

// New passage → back to the top of the page, focus the text for screen readers
watch(
  () => game.passageId,
  async () => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
    await nextTick()
    document.getElementById('page-text')?.focus({ preventScroll: true })
  },
)
</script>

<template>
  <q-page class="reader">
    <article v-if="p" class="page" :key="p.id">
      <header class="page__head">
        <p class="page__chapter">{{ t('chapter.label', { n: chapter.number }) }}</p>
        <h1 v-if="isChapterStart" class="page__title serif">{{ tx(chapter.title) }}</h1>
        <p v-else class="page__title page__title--small serif">{{ tx(chapter.title) }}</p>
      </header>

      <div id="page-text" class="page__text serif" :class="{ 'page__text--opening': isChapterStart }" tabindex="-1">
        <p v-for="(para, i) in p.text" :key="i">{{ tx(para) }}</p>
        <p v-for="(x, i) in extras" :key="`x${i}`">{{ tx(x.text) }}</p>
      </div>

      <LessonNote v-if="p.lesson" :id="p.lesson" />
      <TaskCard v-if="p.task" :task="p.task" />

      <DieRoll v-if="game.pendingRoll" />
      <ChoiceList v-else-if="!p.end" />

      <!-- End of chapter -->
      <section v-if="p.end" class="chapter-end" :class="ending && `chapter-end--${ending}`">
        <!-- The finale: which ending, the final numbers, endings found so far -->
        <template v-if="ending">
          <p class="chapter-end__label">{{ t('ending.label') }}</p>
          <h2 class="ending__title serif">
            <q-icon :name="ENDING_ICON[ending]" size="1.1em" />
            {{ t(`ending.${ending}`) }}
          </h2>
          <dl class="chapter-end__stats tabular">
            <div><dt>{{ t('ending.finalWorth') }}</dt><dd>{{ money(game.netWorth) }}</dd></div>
            <div><dt>{{ t('ledger.knowledge') }}</dt><dd>{{ game.knowledge }}</dd></div>
            <div><dt>{{ t('ending.pages') }}</dt><dd>{{ lessonsTotal }} / {{ LESSON_ORDER.length }}</dd></div>
          </dl>
          <p class="ending__found">{{ t('ending.found', { n: game.endingsSeen.length, total: ENDINGS.length }) }}</p>
          <ul class="ending__list">
            <li v-for="e in ENDINGS" :key="e" :class="{ 'ending__item--seen': game.endingsSeen.includes(e) }">
              <q-icon :name="game.endingsSeen.includes(e) ? ENDING_ICON[e] : 'lock'" size="18px" />
              <span>{{ game.endingsSeen.includes(e) ? t(`ending.${e}`) : '· · ·' }}</span>
            </li>
          </ul>
          <p v-if="game.endingsSeen.length < ENDINGS.length" class="chapter-end__body">{{ t('ending.others') }}</p>
          <div class="ending__actions">
            <q-btn unelevated color="primary" text-color="dark" icon="replay" :label="t('ending.again')" class="chapter-end__btn" @click="playAgain" />
            <q-btn flat no-caps color="primary" icon="style" :label="t('ending.glossary')" @click="router.push('/glossary')" />
          </div>
        </template>

        <template v-else-if="isPlayable(nextChapter)">
          <p class="chapter-end__label">{{ t('chapter.end', { n: chapter.number }) }}</p>
          <q-btn
            unelevated
            color="primary"
            text-color="dark"
            icon-right="arrow_forward"
            :label="`${t('chapter.next', { n: nextChapter.number })}: ${tx(nextChapter.title)}`"
            class="chapter-end__btn"
            @click="goNext"
          />
        </template>
        <template v-else>
          <p class="chapter-end__label">{{ t('chapter.end', { n: chapter.number }) }}</p>
          <h2 class="chapter-end__title serif">{{ t('chapter.soonTitle') }}</h2>
          <p class="chapter-end__body">{{ t('chapter.soonBody') }}</p>
          <dl class="chapter-end__stats tabular">
            <div><dt>{{ t('ledger.netWorth') }}</dt><dd>{{ money(game.netWorth) }}</dd></div>
            <div><dt>{{ t('ledger.knowledge') }}</dt><dd>{{ game.knowledge }}</dd></div>
            <div><dt>{{ t('nav.glossary') }}</dt><dd>{{ lessonsTotal }}</dd></div>
          </dl>
          <ul class="chapter-end__soon">
            <li v-for="c in CHAPTERS.filter((x) => !isPlayable(x))" :key="c.id">
              <strong>{{ t('chapter.label', { n: c.number }) }}: {{ tx(c.title) }}</strong>
              <span>{{ tx(c.topic) }}</span>
            </li>
          </ul>
          <q-btn flat no-caps color="primary" :label="t('chapter.toContents')" @click="router.push('/contents')" />
        </template>
      </section>
    </article>
  </q-page>
</template>

<style scoped>
.reader {
  padding: 1.5rem 1.25rem calc(3rem + env(safe-area-inset-bottom, 0px));
}
.page {
  max-width: 38rem;
  margin: 0 auto;
}
.page__chapter {
  margin: 0;
  color: var(--brass);
  font-size: var(--step--1);
  font-weight: 700;
}
.page__title {
  margin: 0.25rem 0 1.5rem;
  font-size: var(--step-3);
  font-weight: 500;
  line-height: 1.1;
}
.page__title--small {
  font-size: var(--step-1);
  color: var(--paper-dim);
  margin-bottom: 1.25rem;
}
.page__text {
  font-size: 1.2rem;
  line-height: 1.75;
  color: var(--paper);
  outline: none;
}
.page__text p {
  margin: 0 0 1.1em;
  text-wrap: pretty;
}
/* the opening paragraph of a chapter gets a brass initial */
.page__text--opening p:first-child::first-letter {
  float: left;
  font-size: 3.6em;
  line-height: 0.85;
  padding: 0.08em 0.1em 0 0;
  color: var(--brass);
  font-weight: 500;
}
.chapter-end {
  margin-top: 2.5rem;
  padding-top: 1.5rem;
  border-top: 1px solid rgba(201, 162, 76, 0.3);
}
.chapter-end__label {
  margin: 0 0 1rem;
  color: var(--paper-dim);
  font-family: var(--serif);
  font-style: italic;
}
.chapter-end__btn {
  min-height: 48px;
  font-weight: 700;
  white-space: normal;
}
.chapter-end__title {
  margin: 0 0 0.5rem;
  font-size: var(--step-2);
  font-weight: 500;
}
.chapter-end__body {
  margin: 0 0 1rem;
  line-height: 1.6;
}
.chapter-end__stats {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.75rem;
  margin: 0 0 1.5rem;
}
.chapter-end__stats div {
  padding: 0.75rem;
  background: var(--cover);
  border-radius: 10px;
}
.chapter-end__stats dt {
  font-size: var(--step--1);
  color: var(--paper-dim);
}
.chapter-end__stats dd {
  margin: 0.2rem 0 0;
  font-size: var(--step-1);
  font-weight: 700;
  color: var(--brass);
}
.ending__title {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin: 0 0 1.25rem;
  font-size: var(--step-3);
  font-weight: 500;
  line-height: 1.1;
}
.chapter-end--thrive .ending__title {
  color: var(--ink-gain);
}
.chapter-end--survive .ending__title {
  color: var(--brass);
}
.chapter-end--close .ending__title {
  color: var(--ink-loss);
}
.ending__found {
  margin: 0 0 0.5rem;
  font-weight: 700;
}
.ending__list {
  list-style: none;
  margin: 0 0 1rem;
  padding: 0;
  display: grid;
  gap: 0.35rem;
}
.ending__list li {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: var(--paper-dim);
}
.ending__list .ending__item--seen {
  color: var(--paper);
}
.ending__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  align-items: center;
}
.chapter-end__soon {
  list-style: none;
  margin: 0 0 1rem;
  padding: 0;
  display: grid;
  gap: 0.6rem;
}
.chapter-end__soon li {
  display: grid;
  gap: 0.1rem;
  padding-left: 0.75rem;
  border-left: 2px solid rgba(233, 226, 207, 0.2);
}
.chapter-end__soon span {
  color: var(--paper-dim);
  font-size: var(--step--1);
}
</style>
