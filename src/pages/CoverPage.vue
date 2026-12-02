<script setup>
import { computed, ref } from 'vue'
import { ENDINGS } from 'src/story'
import { STAMPS } from 'src/story/stamps'
import MoneyQuiz from 'components/MoneyQuiz.vue'
import Portrait from 'components/Portrait.vue'

const CAST = ['nella', 'odile', 'teo', 'quill', 'juno']
import { useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import { useGameStore } from 'src/stores/game'
import { useLocalized } from 'src/composables/useLocalized'

const game = useGameStore()
const router = useRouter()
const $q = useQuasar()
const { t, tx } = useLocalized()
const castLine = (who, i) => t(`cover.cast.${who}.${i}`)

const canContinue = computed(() => game.started && game.visited.length > 0)
const where = computed(() => {
  const c = game.chapter
  if (!c || game.ending) return ''
  const label = c.number === 0 ? t('chapter.prologue') : t('chapter.label', { n: c.number })
  return t('cover.where', { chapter: `${label}: ${tx(c.title)}`, month: Math.min(6, (game.month || 0) + 1) })
})
// Anyone who has played (now or before) already knows the prologue
const hasPlayed = computed(() => canContinue.value || game.history.length > 0)
const level = ref(game.difficulty || 'normal')

// The seven money questions: before a new game, or early in the one being read
const quizOpen = ref(false)
const canQuiz = computed(() => !canContinue.value || (!game.quiz?.pre && !game.finishedChapters.some((c) => c !== 'ch0')))
function quizDone(answers) {
  if (canContinue.value) return game.takeQuiz('pre', answers)
  game.newGame(level.value)
  game.takeQuiz('pre', answers)
  router.push('/read')
}

function start(skipPrologue = false) {
  game.newGame(level.value, { skipPrologue })
  router.push('/read')
}
function startWithoutPrologue() {
  if (!canContinue.value) return start(true)
  // a game in progress would be lost: ask first
  $q.dialog({
    title: t('reset.title'),
    message: t('reset.message'),
    dark: true,
    cancel: { label: t('reset.cancel'), flat: true, color: 'secondary' },
    ok: { label: t('cover.restartNoPrologue'), color: 'negative' },
  }).onOk(() => start(true))
}
function restart() {
  $q.dialog({
    title: t('reset.title'),
    message: t('reset.message'),
    dark: true,
    cancel: { label: t('reset.cancel'), flat: true, color: 'secondary' },
    ok: { label: t('reset.ok'), color: 'negative' },
  }).onOk(() => start(false))
}
</script>

<template>
  <q-page class="cover">
    <div class="cover__inner">
      <svg class="cover__art" viewBox="0 0 240 300" role="img" :aria-label="t('app.title')">
        <!-- the closed ledger -->
        <rect x="34" y="24" width="168" height="252" rx="10" fill="#161a43" />
        <rect x="40" y="18" width="168" height="252" rx="10" fill="#1f2350" stroke="#c9a24c" stroke-width="2" />
        <rect x="40" y="18" width="18" height="252" rx="6" fill="#181b40" />
        <g stroke="#c9a24c" stroke-opacity="0.35" stroke-width="1.5">
          <path d="M78 66h104M78 84h104" />
          <path d="M78 228h104" />
        </g>
        <text x="130" y="152" text-anchor="middle" fill="#e9e2cf" font-family="Alegreya, Georgia, serif" font-size="22" font-style="italic">
          {{ t('app.title') }}
        </text>
        <!-- brass clasp -->
        <rect x="190" y="128" width="34" height="40" rx="6" fill="#c9a24c" />
        <rect x="200" y="140" width="14" height="16" rx="3" fill="#141731" />
        <!-- a coin resting on the cover -->
        <g class="cover__coin">
          <circle cx="78" cy="250" r="26" fill="#c9a24c" />
          <circle cx="78" cy="250" r="20" fill="none" stroke="#9c7a2e" stroke-width="2" />
          <text x="78" y="258" text-anchor="middle" fill="#141731" font-family="Alegreya, Georgia, serif" font-size="22" font-weight="700">€</text>
        </g>
      </svg>

      <div class="cover__text">
        <div class="cover__head">
          <h1 class="cover__title serif">{{ t('app.title') }}</h1>
          <q-btn flat dense no-caps color="primary" icon="history_edu" :label="t('cover.about')" to="/about" class="cover__about" />
        </div>
        <p class="cover__subtitle">{{ t('app.subtitle') }}</p>
        <p class="cover__tagline serif">{{ t('cover.tagline') }}</p>

        <fieldset class="level">
          <legend class="level__title">{{ t('level.title') }}</legend>
          <label v-for="l in ['easy', 'normal']" :key="l" class="level__opt" :class="{ 'level__opt--on': level === l }">
            <input v-model="level" type="radio" name="level" :value="l" class="level__radio" />
            <strong>{{ t(`level.${l}`) }}</strong>
            <small>{{ t(`level.${l}Hint`) }}</small>
          </label>
        </fieldset>

        <div class="cover__actions">
          <!-- starting over: one row, above "continue" -->
          <div v-if="canContinue || hasPlayed" class="cover__restart">
            <q-btn
              v-if="canContinue"
              outline
              no-caps
              color="warning"
              icon="restart_alt"
              :label="t('cover.restart')"
              class="cover__restart-btn"
              @click="restart"
            />
            <q-btn
              v-if="hasPlayed"
              outline
              no-caps
              color="info"
              icon="skip_next"
              :label="t('cover.restartNoPrologue')"
              class="cover__restart-btn cover__skip"
              @click="startWithoutPrologue"
            />
          </div>
          <q-btn
            v-if="canContinue"
            unelevated
            color="primary"
            text-color="dark"
            icon="auto_stories"
            :label="t('cover.continue')"
            to="/read"
            class="cover__btn"
          />
          <q-btn
            v-else
            unelevated
            color="primary"
            text-color="dark"
            icon="auto_stories"
            :label="t('cover.start')"
            class="cover__btn"
            @click="start(false)"
          />
          <!-- where the game waits -->
          <p v-if="canContinue && where" class="cover__where">{{ where }}</p>
          <button v-if="canQuiz" type="button" class="cover__quiz" @click="quizOpen = true">
            <q-icon name="quiz" size="18px" />{{ t('quiz.offer') }}
          </button>
          <MoneyQuiz v-model="quizOpen" kind="pre" @done="quizDone" />
        </div>

        <p v-if="game.endingsSeen.length" class="cover__endings">
          {{ t('cover.endings', { n: game.endingsSeen.length, total: ENDINGS.length }) }}
          <br />
          {{ t('cover.stamps', { n: game.stampsEarned.length, total: STAMPS.length }) }}
        </p>

        <section class="cast" aria-labelledby="cast-title">
          <h2 id="cast-title" class="cover__how-title serif">{{ t('cover.castTitle') }}</h2>
          <ul class="cast__list">
            <li v-for="who in CAST" :key="who" class="cast__item">
              <Portrait :who="who" :size="52" />
              <strong>{{ castLine(who, 0) }}</strong>
              <small>{{ castLine(who, 1) }}</small>
            </li>
          </ul>
        </section>

        <section class="cover__how" :aria-labelledby="'how-title'">
          <h2 id="how-title" class="cover__how-title serif">{{ t('cover.howTitle') }}</h2>
          <ul>
            <li><q-icon name="alt_route" size="20px" />{{ t('cover.how1') }}</li>
            <li><q-icon name="calculate" size="20px" />{{ t('cover.how2') }}</li>
            <li><q-icon name="casino" size="20px" />{{ t('cover.how3') }}</li>
          </ul>
        </section>

      </div>
    </div>
  </q-page>
</template>

<style scoped>
.cover {
  display: grid;
  place-items: center;
  padding: 2rem 1.25rem calc(2rem + env(safe-area-inset-bottom, 0px));
}
.cover__inner {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 2rem;
  align-items: center;
  width: 100%;
  max-width: 980px;
}
.cover__art {
  width: min(62vw, 260px);
  justify-self: center;
  filter: drop-shadow(0 24px 40px rgba(0, 0, 0, 0.45));
}
.cover__coin {
  transform-origin: 78px 250px;
  animation: settle 1.2s cubic-bezier(0.2, 0.9, 0.3, 1.2) both 0.2s;
}
@keyframes settle {
  from { transform: translateY(-60px) rotate(-30deg); opacity: 0; }
  to { transform: none; opacity: 1; }
}
.cover__head {
  display: flex;
  flex-wrap: wrap; /* with large system fonts the link moves below instead of pushing the page sideways */
  align-items: center;
  justify-content: space-between;
  gap: 0.25rem 0.75rem;
}
.cover__about {
  flex: none;
  margin-left: auto;
  white-space: nowrap;
}
.cover__title {
  margin: 0;
  font-size: var(--step-4);
  font-weight: 500;
  line-height: 1;
  letter-spacing: -0.01em;
  color: var(--paper);
}
.cover__subtitle {
  margin: 0.75rem 0 0;
  font-size: var(--step-1);
  color: var(--brass);
}
.cover__tagline {
  max-width: 34em;
  margin: 1.25rem 0 0;
  font-size: var(--step-1);
  line-height: 1.6;
  color: var(--paper);
}
.cover__actions {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  max-width: 30rem;
  gap: 0.75rem;
  align-items: center;
  margin-top: 1.75rem;
}
.cover__quiz {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.4rem;
  min-height: 44px;
  margin: 0 auto;
  padding: 0 0.75rem;
  border: 0;
  background: none;
  color: var(--moon);
  font: 600 var(--step--1) var(--sans);
  text-decoration: underline;
  text-underline-offset: 3px;
  cursor: pointer;
}
.cover__where {
  margin: -0.25rem 0 0;
  font-size: var(--step--1);
  color: var(--paper-dim);
  text-align: center;
}
.cover__restart {
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: minmax(0, 1fr);
  gap: 0.5rem;
}
.cover__restart-btn {
  min-height: 44px;
  font-size: 0.85rem;
  line-height: 1.15;
}
.cover__restart-btn :deep(.q-btn__content) {
  flex-wrap: nowrap;
  white-space: normal;
  text-align: left;
}
.cover__btn {
  width: 100%;
  min-height: 48px;
  padding: 0 1.25rem;
  font-weight: 700;
  font-size: var(--step-0);
}
.level {
  margin: 1.5rem 0 0;
  padding: 0;
  border: 0;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.6rem;
  max-width: 30rem;
}
.level__title {
  margin-bottom: 0.4rem;
  color: var(--paper-dim);
  font-size: var(--step--1);
}
.level__opt {
  display: grid;
  gap: 0.1rem;
  padding: 0.7rem 0.85rem;
  border-radius: var(--radius-s);
  background: var(--surface);
  box-shadow: inset 0 0 0 1px transparent;
  cursor: pointer;
  transition: background 0.18s var(--ease), box-shadow 0.18s var(--ease);
}
.level__opt:hover {
  background: var(--surface-2);
}
.level__opt--on {
  background: var(--brass-soft);
  box-shadow: inset 0 0 0 1px rgba(201, 162, 76, 0.6);
}
.level__opt small {
  color: var(--paper-dim);
}
.level__radio {
  position: absolute;
  opacity: 0;
  pointer-events: none;
}
.level__opt:focus-within {
  outline: 2px solid var(--brass);
  outline-offset: 2px;
}
.cover__endings {
  margin: 1rem 0 0;
  color: var(--brass);
}
.cast {
  margin-top: 2rem;
}
.cast__list {
  list-style: none;
  /* horizontal scrolling also clips vertically: leave room for the brass rings */
  margin: 0 -6px;
  padding: 8px 6px 6px;
  display: flex;
  align-items: flex-start;
  gap: 0.9rem;
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  scroll-padding-inline: 6px;
}
.cast__item {
  flex: 0 0 auto;
  width: 88px;
  display: grid;
  align-content: start; /* names on one line, whatever the length of the description */
  justify-items: center;
  gap: 0.2rem;
  text-align: center;
  scroll-snap-align: start;
}
.cast__item strong {
  font-size: 0.9rem;
}
.cast__item small {
  font-size: 0.72rem;
  color: var(--paper-dim);
  line-height: 1.2;
}
.cover__how {
  margin-top: 2rem;
  max-width: 34em;
}
.cover__how-title {
  margin: 0 0 0.5rem;
  font-size: var(--step-1);
  font-weight: 500;
  color: var(--paper-dim);
}
.cover__how ul {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 0.6rem;
}
.cover__how li {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 0.6rem;
  line-height: 1.45;
}
.cover__how .q-icon {
  color: var(--brass);
  margin-top: 0.1rem;
}
@media (min-width: 900px) {
  .cover__inner {
    grid-template-columns: 300px minmax(0, 1fr);
    gap: 4rem;
  }
  .cover__art {
    width: 300px;
  }
}
</style>
