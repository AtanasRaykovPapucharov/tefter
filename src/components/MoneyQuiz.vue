<script setup>
/**
 * Seven questions about money, one at a time. Before the book the answers stay
 * hidden (the same questions come back at the end); after it the reader sees
 * each answer, the score before and after, and the lesson behind each question.
 */
import { computed, ref, watch } from 'vue'
import { QUIZ, quizScore } from 'src/story/quiz'
import { LESSONS } from 'src/story/lessons'
import { useLocalized } from 'src/composables/useLocalized'

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  kind: { type: String, default: 'pre' }, // 'pre' | 'post'
  before: { type: Number, default: null }, // the score before the book, if there was one
})
const emit = defineEmits(['update:modelValue', 'done'])
const { t, tx } = useLocalized()

const answers = ref([])
const step = ref(0)
const finished = computed(() => answers.value.length === QUIZ.length)
const score = computed(() => quizScore(answers.value))
watch(
  () => props.modelValue,
  (open) => {
    if (open) {
      answers.value = []
      step.value = 0
    }
  },
)

function pick(i) {
  answers.value = [...answers.value.slice(0, step.value), i]
  if (step.value < QUIZ.length - 1) step.value++
}
function back() {
  if (step.value > 0) step.value--
}
// the result is kept even if the dialog is closed by tapping outside
function onHide() {
  if (finished.value) emit('done', answers.value)
}
</script>

<template>
  <q-dialog :model-value="modelValue" :maximized="$q.screen.lt.sm" transition-show="fade" transition-hide="fade" @update:model-value="emit('update:modelValue', $event)" @hide="onHide">
    <div class="quiz" role="document">
      <header class="quiz__head">
        <h2 class="quiz__title serif">{{ kind === 'pre' ? t('quiz.preTitle') : t('quiz.postTitle') }}</h2>
        <q-btn flat round dense icon="close" :aria-label="t('quiz.close')" @click="emit('update:modelValue', false)" />
      </header>

      <template v-if="!finished">
        <p class="quiz__count tabular">{{ t('quiz.count', { n: step + 1, total: QUIZ.length }) }}</p>
        <div class="quiz__bar" aria-hidden="true"><span :style="{ width: `${(step / QUIZ.length) * 100}%` }" /></div>
        <Transition name="quiz-q" mode="out-in">
          <fieldset :key="step" class="quiz__q">
            <legend class="quiz__prompt">{{ tx(QUIZ[step].q) }}</legend>
            <button
              v-for="(o, i) in QUIZ[step].options"
              :key="i"
              type="button"
              class="quiz__opt"
              :class="{ 'quiz__opt--on': answers[step] === i }"
              @click="pick(i)"
            >
              {{ tx(o) }}
            </button>
          </fieldset>
        </Transition>
        <q-btn v-if="step > 0" flat no-caps color="secondary" icon="arrow_back" :label="t('quiz.back')" class="quiz__back" @click="back" />
      </template>

      <template v-else>
        <p class="quiz__score serif tabular">
          <template v-if="kind === 'post' && before !== null">
            <span class="quiz__before">{{ before }}</span>
            <q-icon name="east" size="0.7em" />
          </template>
          <strong>{{ score }}</strong> / {{ QUIZ.length }}
        </p>
        <p class="quiz__note">
          {{
            kind === 'pre'
              ? t('quiz.preNote')
              : before === null
                ? t('quiz.postNote')
                : score > before
                  ? t('quiz.better', { n: score - before })
                  : t('quiz.same')
          }}
        </p>
        <ol v-if="kind === 'post'" class="quiz__review">
          <li v-for="(q, i) in QUIZ" :key="q.id" :class="answers[i] === q.correct ? 'gain' : 'loss'">
            <q-icon :name="answers[i] === q.correct ? 'check' : 'close'" size="18px" />
            <div>
              <p class="quiz__rq">{{ tx(q.q) }}</p>
              <p class="quiz__ra"><strong>{{ tx(q.options[q.correct]) }}</strong>. {{ tx(q.why) }}</p>
              <small>{{ t('quiz.lesson') }}: {{ tx(LESSONS[q.lesson].title) }}</small>
            </div>
          </li>
        </ol>
        <q-btn
          unelevated
          color="primary"
          text-color="dark"
          :label="kind === 'pre' ? t('quiz.toBook') : t('quiz.close')"
          class="quiz__done"
          @click="emit('update:modelValue', false)"
        />
      </template>
    </div>
  </q-dialog>
</template>

<style scoped>
.quiz {
  width: min(94vw, 34rem);
  max-height: 92vh;
  overflow-y: auto;
  padding: 1.1rem 1.25rem 1.4rem;
  border-radius: var(--radius-l);
  background:
    radial-gradient(120% 70% at 0% 0%, rgba(232, 190, 100, 0.1), transparent 70%),
    #1d2152;
  color: var(--paper);
}
.q-dialog__inner--maximized .quiz {
  width: 100%;
  max-height: none;
  min-height: 100%;
  border-radius: 0;
}
.quiz__head {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}
.quiz__title {
  flex: 1;
  margin: 0;
  font-size: var(--step-1);
  color: var(--brass);
}
.quiz__count {
  margin: 0.9rem 0 0.35rem;
  font-size: var(--step--1);
  color: var(--paper-dim);
}
.quiz__bar {
  height: 4px;
  border-radius: 2px;
  background: var(--surface-2);
  overflow: hidden;
}
.quiz__bar span {
  display: block;
  height: 100%;
  background: var(--brass);
  transition: width 0.3s var(--ease);
}
.quiz__q {
  margin: 1.1rem 0 0;
  padding: 0;
  border: 0;
  display: grid;
  gap: 0.6rem;
}
.quiz__prompt {
  margin-bottom: 0.9rem;
  font-size: var(--step-0);
  line-height: 1.5;
}
.quiz__opt {
  min-height: 48px;
  padding: 0.7rem 1rem;
  border: 1px solid var(--hairline);
  border-radius: var(--radius-m);
  background: var(--surface);
  color: var(--paper);
  font: inherit;
  text-align: left;
  cursor: pointer;
  transition: background 0.15s var(--ease), border-color 0.15s var(--ease);
}
.quiz__opt:hover,
.quiz__opt:focus-visible {
  background: var(--surface-2);
  border-color: var(--moon);
}
.quiz__opt--on {
  border-color: var(--brass);
}
.quiz__back {
  margin-top: 0.75rem;
}
.quiz__score {
  margin: 1.4rem 0 0.25rem;
  font-size: 2.4rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}
.quiz__score strong {
  color: var(--brass);
}
.quiz__before {
  color: var(--paper-dim);
}
.quiz__note {
  margin: 0 0 1rem;
  line-height: 1.5;
}
.quiz__review {
  list-style: none;
  margin: 0 0 1.2rem;
  padding: 0;
  display: grid;
  gap: 0.9rem;
}
.quiz__review li {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  gap: 0.6rem;
}
.quiz__review p {
  margin: 0;
  color: var(--paper);
  line-height: 1.45;
}
.quiz__rq {
  color: var(--paper-dim) !important;
  font-size: var(--step--1);
}
.quiz__review small {
  color: var(--moon);
}
.quiz__done {
  width: 100%;
  min-height: 48px;
}
.quiz-q-enter-active,
.quiz-q-leave-active {
  transition: opacity 0.18s var(--ease), transform 0.18s var(--ease);
}
.quiz-q-enter-from {
  opacity: 0;
  transform: translateX(12px);
}
.quiz-q-leave-to {
  opacity: 0;
  transform: translateX(-12px);
}
</style>
