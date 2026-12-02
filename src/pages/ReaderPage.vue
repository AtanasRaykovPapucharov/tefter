<script setup>
import { computed, nextTick, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useGameStore } from 'src/stores/game'
import { useLocalized } from 'src/composables/useLocalized'
import { useStoryText } from 'src/composables/useStoryText'
import { meets, nextChapterId } from 'src/story/engine'
import { chapterById, isPlayable, PASSAGES, ENDINGS } from 'src/story'
import { LESSON_ORDER } from 'src/story/lessons'
import { earnedStamps } from 'src/story/stamps'
import ChapterArt from 'components/ChapterArt.vue'
import LessonNote from 'components/LessonNote.vue'
import TaskCard from 'components/TaskCard.vue'
import DieRoll from 'components/DieRoll.vue'
import ChoiceList from 'components/ChoiceList.vue'
import MonthEnd from 'components/MonthEnd.vue'
import { openTools } from 'src/composables/useToolsWindow'
import TenYears from 'components/TenYears.vue'
import StampGrid from 'components/StampGrid.vue'

const ENDING_ICON = { owner: 'key', cafe: 'coffee', thrive: 'local_florist', survive: 'balance', sold: 'handshake', close: 'door_front' }

const game = useGameStore()
const router = useRouter()
const { t, tx, money } = useLocalized()
const { st } = useStoryText()

if (!game.started) game.newGame()

const p = computed(() => game.passage)
const chapter = computed(() => game.chapter)
const isChapterStart = computed(() => chapter.value?.start === p.value?.id)
const extras = computed(() => (p.value?.extra || []).filter((x) => meets(game.$state, x.if)))
const nextChapter = computed(() => (p.value?.end ? chapterById(nextChapterId(game.$state, p.value.end)) : null))
const ending = computed(() => p.value?.end?.ending || null)
const stampsThisGame = computed(() => (ending.value ? earnedStamps(game.$state) : []))
const totalPages = Object.keys(PASSAGES).length

function backToGame() {
  game.endReread()
  window.scrollTo({ top: 0 })
}

watch(
  () => [game.passageId, game.pendingMonth?.step],
  async () => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
    await nextTick()
    document.getElementById('page-text')?.focus({ preventScroll: true })
  },
)
</script>

<template>
  <q-page class="reader">
    <!-- End of month: statement, event, envelopes -->
    <article v-if="game.pendingMonth" class="page">
      <MonthEnd />
    </article>

    <article v-else-if="p" :key="p.id" class="page">
      <!-- Re-reading a finished chapter: a sandbox, the real game waits unchanged -->
      <div v-if="game.reread" class="reread" role="status">
        <q-icon name="history" size="20px" />
        <span>{{ t('reread.banner') }}</span>
        <q-btn flat dense no-caps color="primary" :label="t('reread.back')" @click="backToGame" />
      </div>
      <header class="page__head">
        <ChapterArt v-if="isChapterStart" :id="chapter.id" />
        <p class="page__chapter">{{ chapter.number === 0 ? t('chapter.prologue') : t('chapter.label', { n: chapter.number }) }}</p>
        <h1 v-if="isChapterStart" class="page__title serif">{{ tx(chapter.title) }}</h1>
        <p v-else class="page__title page__title--small serif">{{ tx(chapter.title) }}</p>
      </header>

      <div id="page-text" class="page__text serif" :class="{ 'page__text--opening': isChapterStart }" tabindex="-1">
        <p v-for="(para, i) in p.text" :key="i" :class="{ verse: para.kind === 'verse' }">{{ st(para, game.passageVars) }}</p>
        <p v-for="(x, i) in extras" :key="`x${i}`" :class="{ verse: x.text.kind === 'verse' }">{{ st(x.text, game.passageVars) }}</p>
      </div>

      <div v-if="p.tools" class="page__tools">
        <q-btn v-for="tool in p.tools" :key="tool" outline no-caps color="info" icon="construction" :label="`${t('tools.open')}: ${t(`tools.${tool}`)}`" @click="openTools(tool)" />
      </div>

      <LessonNote v-if="p.lesson" :id="p.lesson" />
      <TaskCard v-if="p.task" :task="p.task" />

      <DieRoll v-if="game.pendingRoll" />
      <ChoiceList v-else-if="!p.end" />

      <section v-if="p.end" class="chapter-end" :class="ending && `chapter-end--${ending}`">
        <template v-if="game.reread">
          <p class="chapter-end__label">{{ ending ? t('ending.label') : t('reread.end') }}</p>
          <h2 v-if="ending" class="ending__title serif">
            <q-icon :name="ENDING_ICON[ending]" size="1.1em" />
            {{ t(`ending.${ending}`) }}
          </h2>
          <p class="chapter-end__body">{{ t('reread.note') }}</p>
          <q-btn unelevated color="primary" text-color="dark" icon="undo" :label="t('reread.back')" class="chapter-end__btn" @click="backToGame" />
        </template>

        <!-- The finale -->
        <template v-else-if="ending">
          <p class="chapter-end__label">{{ t('ending.label') }}</p>
          <h2 class="ending__title serif">
            <q-icon :name="ENDING_ICON[ending]" size="1.1em" />
            {{ t(`ending.${ending}`) }}
          </h2>
          <dl class="chapter-end__stats tabular">
            <div><dt>{{ t('ending.finalWorth') }}</dt><dd>{{ money(game.netWorth) }}</dd></div>
            <div><dt>{{ t('ledger.knowledge') }}</dt><dd>{{ game.knowledge }}</dd></div>
            <div><dt>{{ t('ending.pages') }}</dt><dd>{{ game.lessons.length }} / {{ LESSON_ORDER.length }}</dd></div>
          </dl>

          <TenYears />

          <template v-if="stampsThisGame.length">
            <h3 class="ending__sub serif">{{ t('ending.stampsNew') }}</h3>
            <StampGrid :only="stampsThisGame" />
          </template>

          <p class="ending__found">{{ t('ending.found', { n: game.endingsSeen.length, total: ENDINGS.length }) }}</p>
          <ul class="ending__list">
            <li v-for="e in ENDINGS" :key="e" :class="{ 'ending__item--seen': game.endingsSeen.includes(e) }">
              <q-icon :name="game.endingsSeen.includes(e) ? ENDING_ICON[e] : 'lock'" size="18px" />
              <span>{{ game.endingsSeen.includes(e) ? t(`ending.${e}`) : '· · ·' }}</span>
            </li>
          </ul>
          <p class="ending__map">{{ t('ending.map', { n: game.pagesSeen.length, total: totalPages }) }}</p>
          <p v-if="game.endingsSeen.length < ENDINGS.length" class="chapter-end__body">{{ t('ending.others') }}</p>
          <div class="ending__actions">
            <q-btn unelevated color="primary" text-color="dark" icon="replay" :label="t('ending.again')" class="chapter-end__btn" @click="game.newGame()" />
            <q-btn flat no-caps color="primary" icon="style" :label="t('ending.glossary')" @click="router.push('/glossary')" />
            <q-btn flat no-caps color="primary" icon="summarize" :label="t('ending.report')" @click="router.push('/report')" />
          </div>
        </template>

        <template v-else-if="isPlayable(nextChapter)">
          <p class="chapter-end__label">{{ chapter.number === 0 ? t('chapter.prologueEnd') : t('chapter.end', { n: chapter.number }) }}</p>
          <q-btn
            unelevated
            color="primary"
            text-color="dark"
            icon-right="arrow_forward"
            :label="`${t('chapter.next', { n: nextChapter.number })}: ${tx(nextChapter.title)}`"
            class="chapter-end__btn"
            @click="game.nextChapter()"
          />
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
  /* "Chapter 3": a small label, like in a printed book */
  margin: 0;
  color: var(--paper-dim);
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}
.page__title {
  /* the chapter title: smaller than before and in brass, so the text leads */
  margin: 0.3rem 0 1.25rem;
  font-size: var(--step-2);
  font-weight: 500;
  line-height: 1.15;
  color: var(--brass);
  text-wrap: balance;
}
.page__title--small {
  /* later pages: a quiet running head */
  margin-bottom: 1rem;
  padding-bottom: 0.45rem;
  border-bottom: 1px solid rgba(201, 162, 76, 0.2);
  font-size: var(--step-0);
  font-style: italic;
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
/* verses and the letter: italic, line by line, set in from the margin */
.page__text p.verse {
  white-space: pre-line;
  font-style: italic;
  padding-left: 1.25rem;
  border-left: 2px solid rgba(201, 162, 76, 0.4);
  color: var(--paper);
}
.page__text--opening p:first-child::first-letter {
  float: left;
  font-size: 3.6em;
  line-height: 0.85;
  padding: 0.08em 0.1em 0 0;
  color: var(--brass);
  font-weight: 500;
}
.page__tools {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin: 0 0 1rem;
}
.reread {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.4rem 0.6rem;
  margin: 0 0 1.25rem;
  padding: 0.55rem 0.75rem;
  border-radius: 12px;
  background: rgba(143, 179, 232, 0.12);
  color: var(--info, #8fb3e8);
  font-size: 0.88rem;
  line-height: 1.4;
}
.reread span {
  flex: 1 1 12rem;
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
.chapter-end__body {
  margin: 0 0 1rem;
  line-height: 1.6;
}
.chapter-end__stats {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.75rem;
  margin: 0 0 1rem;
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
.chapter-end--thrive .ending__title,
.chapter-end--owner .ending__title,
.chapter-end--cafe .ending__title {
  color: var(--ink-gain);
}
.chapter-end--survive .ending__title,
.chapter-end--sold .ending__title {
  color: var(--brass);
}
.chapter-end--close .ending__title {
  color: var(--ink-loss);
}
.ending__sub {
  margin: 1.5rem 0 0.6rem;
  font-size: var(--step-1);
  font-weight: 500;
}
.ending__found {
  margin: 1.5rem 0 0.5rem;
  font-weight: 700;
}
.ending__list {
  list-style: none;
  margin: 0 0 0.75rem;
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
.ending__map {
  margin: 0 0 0.75rem;
  color: var(--paper-dim);
}
.ending__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  align-items: center;
}
</style>
