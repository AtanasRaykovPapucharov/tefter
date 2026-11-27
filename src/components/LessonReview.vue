<script setup>
/** Review: which idea is this? Questions built from the lessons already unlocked. */
import { computed, ref } from 'vue'
import { useGameStore } from 'src/stores/game'
import { useLocalized } from 'src/composables/useLocalized'
import { LESSONS, LESSON_ORDER } from 'src/story/lessons'

const game = useGameStore()
const { t, tx } = useLocalized()
const ROUND = 5
const pool = computed(() => game.lessons.filter((id) => LESSONS[id]))
const started = ref(false)
const qs = ref([])
const i = ref(0)
const picked = ref(null)
const score = ref(0)

const shuffle = (a) => a.map((x) => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map((p) => p[1])
const firstSentence = (txt) => txt.split(/(?<=[.!?])\s/)[0]

function start() {
  const ids = shuffle(pool.value).slice(0, ROUND)
  qs.value = ids.map((id) => {
    const wrong = shuffle(LESSON_ORDER.filter((x) => x !== id)).slice(0, 3)
    return { id, options: shuffle([id, ...wrong]) }
  })
  i.value = 0
  score.value = 0
  picked.value = null
  started.value = true
}
function pick(id) {
  if (picked.value) return
  picked.value = id
  if (id === qs.value[i.value].id) score.value++
}
function next() {
  picked.value = null
  i.value++
}
const q = computed(() => qs.value[i.value])
const done = computed(() => started.value && i.value >= qs.value.length)
</script>

<template>
  <section class="review ruled">
    <h2 class="review__title serif"><q-icon name="quiz" /> {{ t('review.title') }}</h2>
    <p v-if="pool.length < 4" class="review__muted">{{ t('review.locked', { n: 4 - pool.length }) }}</p>
    <template v-else-if="!started || done">
      <p v-if="done" class="review__score" :class="score === qs.length ? 'gain' : ''">{{ t('review.score', { n: score, total: qs.length }) }}</p>
      <p v-else class="review__muted">{{ t('review.intro') }}</p>
      <q-btn unelevated no-caps color="primary" text-color="dark" icon="play_arrow" :label="done ? t('review.again') : t('review.start')" @click="start" />
    </template>
    <template v-else>
      <p class="review__count tabular">{{ i + 1 }} / {{ qs.length }}</p>
      <p class="review__q serif">„{{ firstSentence(tx(LESSONS[q.id].body)) }}“</p>
      <div class="review__opts">
        <button
          v-for="o in q.options"
          :key="o"
          type="button"
          class="opt"
          :class="{ 'opt--ok': picked && o === q.id, 'opt--no': picked === o && o !== q.id }"
          :disabled="!!picked"
          @click="pick(o)"
        >
          {{ tx(LESSONS[o].title) }}
        </button>
      </div>
      <q-btn v-if="picked" unelevated no-caps color="primary" text-color="dark" :label="t('review.next')" class="q-mt-sm" @click="next" />
    </template>
  </section>
</template>

<style scoped>
.review { margin-top: 1.5rem; padding: 0.75rem 1rem 1rem calc(2.25rem + 0.75rem); border-radius: 12px; }
.review__title { display: flex; gap: 0.4rem; align-items: center; margin: 0; font-size: var(--step-1); font-weight: 500; color: var(--brass); line-height: calc(var(--line) * 1.4); }
.review__muted { color: var(--paper-dim); margin: 0.3rem 0 0.6rem; }
.review__score { font-size: var(--step-1); font-weight: 700; margin: 0.3rem 0 0.6rem; }
.review__count { margin: 0.2rem 0 0; color: var(--paper-dim); font-size: 0.8rem; }
.review__q { margin: 0.3rem 0 0.7rem; font-size: var(--step-0); line-height: 1.55; }
.review__opts { display: grid; gap: 0.4rem; }
.opt { min-height: 44px; padding: 0.5rem 0.75rem; text-align: left; border-radius: 10px; border: 1px solid rgba(233, 226, 207, 0.18); background: var(--cover); color: var(--paper); font: 500 0.95rem var(--sans); cursor: pointer; }
.opt--ok { border-color: var(--ink-gain); background: rgba(108, 191, 148, 0.15); }
.opt--no { border-color: var(--ink-loss); background: rgba(216, 112, 95, 0.15); }
</style>
