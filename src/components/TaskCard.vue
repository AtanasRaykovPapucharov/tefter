<script setup>
/** A calculation from the story. After 3 wrong tries the solution is shown. */
import { computed, nextTick, ref, watch } from 'vue'
import { useGameStore } from 'src/stores/game'
import { useLocalized } from 'src/composables/useLocalized'
import { ATTEMPTS, taskAnswer } from 'src/story/engine'
import { useStoryText } from 'src/composables/useStoryText'
import { openTools } from 'src/composables/useToolsWindow'

const props = defineProps({ task: { type: Object, required: true } })
const game = useGameStore()
const { t, tx, n } = useLocalized()
const { st } = useStoryText()
const vars = computed(() => game.passageVars)

const value = ref('')
const showHint = ref(false)
const feedback = ref(null) // { kind: 'correct' | 'wrong' | 'invalid', text }

const state = computed(() => game.taskState(props.task.id))
const done = computed(() => state.value.solved || state.value.revealed)
const triesLeft = computed(() => Math.max(0, (ATTEMPTS[game.difficulty] || ATTEMPTS.normal) - state.value.attempts))
const unit = computed(() => tx(props.task.unit))
const formattedAnswer = computed(() => n(taskAnswer(props.task, vars.value, game.$state), { maximumFractionDigits: 2 }))

// once solved (or shown), bring the explanation and the way on into view
const explainEl = ref(null)
watch(done, async (d) => {
  if (!d) return
  await nextTick()
  explainEl.value?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
})

function check() {
  const res = game.answer(props.task, value.value)
  if (!res.valid) feedback.value = { kind: 'invalid', text: t('task.invalid') }
  else if (res.correct) {
    const reward = props.task.reward?.knowledge
    const earned = state.value.attempts > 1 && reward ? Math.max(1, Math.floor(reward / 2)) : reward
    feedback.value = { kind: 'correct', text: earned ? t('task.correct', { n: earned }) : t('task.correctNoReward') }
  } else feedback.value = { kind: 'wrong', text: t('task.wrong') }
}
</script>

<template>
  <section class="task ruled" :aria-labelledby="`task-${task.id}`">
    <h3 :id="`task-${task.id}`" class="task__title">
      <q-icon name="calculate" size="20px" />
      {{ t('task.title') }}
      <span v-if="state.solved" class="task__badge gain">
        <q-icon name="check" size="16px" /> {{ t('task.solved') }}
      </span>
    </h3>
    <p class="task__prompt serif">{{ st(task.prompt, vars) }}</p>

    <form v-if="!done" class="task__form" @submit.prevent="check">
      <q-input
        v-model="value"
        dark
        filled
        dense
        inputmode="decimal"
        autocomplete="off"
        :label="t('task.answer')"
        :suffix="unit"
        class="task__input"
        @update:model-value="feedback = null"
      />
      <q-btn type="submit" unelevated color="primary" text-color="dark" :label="t('task.check')" class="task__check" />
    </form>

    <p
      v-if="feedback"
      class="task__feedback"
      :class="{ gain: feedback.kind === 'correct', loss: feedback.kind !== 'correct' }"
      role="status"
    >
      {{ feedback.text }}
      <span v-if="feedback.kind === 'wrong' && triesLeft > 0" class="task__tries">{{ t('task.triesLeft', { n: triesLeft }) }}</span>
    </p>

    <!-- help, in one quiet row: calculator, the matching tool, a hint -->
    <div class="task__help">
      <button type="button" class="chip" @click="openTools('calc')"><q-icon name="calculate" size="16px" /> {{ t('tools.calc') }}</button>
      <button v-if="task.tool" type="button" class="chip" @click="openTools(task.tool)"><q-icon name="construction" size="16px" /> {{ t(`tools.${task.tool}`) }}</button>
      <button v-if="!done" type="button" class="chip chip--hint" :aria-expanded="showHint" @click="showHint = !showHint">
        <q-icon :name="showHint ? 'expand_less' : 'lightbulb'" size="16px" /> {{ showHint ? t('task.hideHint') : t('task.hint') }}
      </button>
    </div>
    <Transition name="unfold">
      <p v-if="showHint && !done" class="task__hint-text">{{ st(task.hint, vars) }}</p>
    </Transition>

    <div v-if="done" ref="explainEl" class="task__explain">
      <p v-if="state.revealed && !state.solved" class="task__kicker">
        {{ t('task.revealed') }}: <strong class="tabular">{{ formattedAnswer }} {{ unit }}</strong>
      </p>
      <p class="serif">{{ st(task.explain, vars) }}</p>
    </div>
  </section>
</template>

<style scoped>
.task {
  margin: 2rem 0;
  padding: 1.25rem 1.35rem 1.35rem;
  border-radius: var(--radius-m);
}
.task__title {
  display: flex;
  align-items: center;
  gap: 0.45rem;
  margin: 0;
  font: 700 var(--step--1) / 1.4 var(--sans);
  color: var(--brass);
}
.task__badge {
  margin-left: auto;
  display: inline-flex;
  align-items: center;
  gap: 0.2rem;
  font-size: var(--step--1);
}
.task__prompt {
  margin: 0.5rem 0 1rem;
  font-size: var(--step-1);
  line-height: 1.5;
}
.task__form {
  display: flex;
  gap: 0.5rem;
  align-items: stretch;
  flex-wrap: wrap;
}
.task__input {
  flex: 1 1 10rem;
  font-variant-numeric: tabular-nums;
}
.task__input :deep(.q-field__control) {
  border-radius: var(--radius-s);
}
.task__check {
  min-height: 48px;
  padding: 0 1.25rem;
  border-radius: var(--radius-s);
  font-weight: 700;
}
.task__feedback {
  margin: 0.75rem 0 0;
  font-weight: 700;
  animation: pop 0.25s var(--ease);
}
@keyframes pop {
  from {
    opacity: 0;
    transform: translateY(4px);
  }
}
.task__tries {
  display: block;
  font-weight: 400;
  color: var(--paper-dim);
}
.task__help {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
  margin-top: 0.9rem;
}
.chip {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  min-height: 36px;
  padding: 0 0.8rem;
  border: 0;
  border-radius: 999px;
  background: rgba(169, 185, 236, 0.1);
  color: var(--moon);
  font: 500 0.88rem var(--sans);
  cursor: pointer;
  transition: background 0.15s var(--ease);
}
.chip:hover {
  background: rgba(169, 185, 236, 0.18);
}
.chip--hint {
  background: rgba(201, 162, 76, 0.1);
  color: var(--brass);
}
.chip--hint:hover {
  background: rgba(201, 162, 76, 0.18);
}
.task__hint-text {
  margin: 0.7rem 0 0;
  padding: 0.7rem 0.9rem;
  border-radius: var(--radius-s);
  background: rgba(201, 162, 76, 0.07);
  color: var(--paper);
  line-height: 1.5;
}
.unfold-enter-active,
.unfold-leave-active {
  transition: opacity 0.2s var(--ease), transform 0.2s var(--ease);
}
.unfold-enter-from,
.unfold-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}
.task__explain {
  margin-top: 1rem;
  padding-top: 1rem;
  border-top: 1px solid var(--hairline);
}
.task__explain p {
  margin: 0.4rem 0 0;
  line-height: 1.65;
}
.task__kicker {
  color: var(--paper-dim);
}
</style>
