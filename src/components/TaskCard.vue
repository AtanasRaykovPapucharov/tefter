<script setup>
/** A calculation from the story. After 3 wrong tries the solution is shown. */
import { computed, ref } from 'vue'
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

    <div class="task__tools">
      <q-btn outline dense no-caps color="primary" icon="calculate" :label="t('tools.calc')" @click="openTools('calc')" />
      <q-btn v-if="task.tool" outline dense no-caps color="info" icon="construction" :label="t(`tools.${task.tool}`)" @click="openTools(task.tool)" />
    </div>

    <div v-if="!done" class="task__hint">
      <q-btn
        flat
        dense
        no-caps
        color="primary"
        :icon="showHint ? 'expand_less' : 'lightbulb'"
        :label="showHint ? t('task.hideHint') : t('task.hint')"
        @click="showHint = !showHint"
      />
      <p v-if="showHint" class="task__hint-text">{{ st(task.hint, vars) }}</p>
    </div>

    <div v-if="done" class="task__explain">
      <p v-if="state.revealed && !state.solved" class="task__kicker">
        {{ t('task.revealed') }}: <strong class="tabular">{{ formattedAnswer }} {{ unit }}</strong>
      </p>
      <p class="serif">{{ st(task.explain, vars) }}</p>
    </div>
  </section>
</template>

<style scoped>
.task {
  margin: 1.75rem 0;
  padding: 0.75rem 1rem 1rem calc(2.25rem + 0.75rem);
  border-radius: 10px;
}
.task__title {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  margin: 0;
  font: 700 var(--step-0) / var(--line) var(--sans);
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
  margin: 0.25rem 0 0.75rem;
  font-size: var(--step-1);
  line-height: var(--line);
}
.task__form {
  display: flex;
  gap: 0.5rem;
  align-items: flex-start;
  flex-wrap: wrap;
}
.task__input {
  flex: 1 1 10rem;
  font-variant-numeric: tabular-nums;
}
.task__check {
  min-height: 40px;
  font-weight: 700;
}
.task__feedback {
  margin: 0.6rem 0 0;
  font-weight: 700;
}
.task__tries {
  display: block;
  font-weight: 400;
  color: var(--paper-dim);
}
.task__tools {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-top: 0.6rem;
}
.task__hint {
  margin-top: 0.25rem;
}
.task__hint-text {
  margin: 0.25rem 0 0;
  color: var(--paper-dim);
}
.task__explain p {
  margin: 0.5rem 0 0;
  line-height: 1.6;
}
.task__kicker {
  color: var(--paper-dim);
}
</style>
