<script setup>
/** The market die: shows the odds, then rolls once and reveals the outcome. */
import { computed, ref } from 'vue'
import { useGameStore } from 'src/stores/game'
import { useLocalized } from 'src/composables/useLocalized'
import { successChance } from 'src/story/engine'

const game = useGameStore()
const { t, tx } = useLocalized()

const pending = computed(() => game.pendingRoll)
const roll = computed(() => game.rollChoice?.roll)
const result = computed(() => pending.value?.result)
const chance = computed(() => (roll.value ? successChance(roll.value, game.$state) : 0))
const hasBonus = computed(() => (result.value?.bonus || 0) > 0 || (roll.value?.bonus?.knowledge != null && game.knowledge >= roll.value.bonus.knowledge))

const phase = ref('ready') // ready → rolling → shown
// A mindset card before the roll (Key App's Mindset module)
const tip = computed(() => `mindset.tip${1 + ((game.passageId || '').length % 6)}`)
const reduce = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

function throwDie() {
  phase.value = 'rolling'
  setTimeout(() => (phase.value = 'shown'), reduce ? 0 : 900)
}
function next() {
  phase.value = 'ready'
  game.resolveRoll()
}

// pip positions on a 3×3 grid for faces 1–6
const PIPS = { 1: [5], 2: [1, 9], 3: [1, 5, 9], 4: [1, 3, 7, 9], 5: [1, 3, 5, 7, 9], 6: [1, 3, 4, 6, 7, 9] }
const face = computed(() => (phase.value === 'shown' ? result.value.die : 6))
</script>

<template>
  <section v-if="pending && roll" class="die-box" :aria-label="t('roll.title')">
    <h3 class="die-box__title">{{ t('roll.title') }}</h3>
    <p class="die-box__question serif">{{ tx(roll.label) }}</p>
    <p v-if="phase === 'ready'" class="die-box__mind"><q-icon name="psychology" size="18px" /> {{ t(tip) }}</p>

    <div class="die" :class="{ 'die--rolling': phase === 'rolling' }" aria-hidden="true">
      <span v-for="cell in 9" :key="cell" class="die__cell">
        <i v-if="PIPS[face].includes(cell)" class="die__pip" />
      </span>
    </div>

    <template v-if="phase !== 'shown'">
      <p class="die-box__odds tabular">
        <span>{{ t('roll.chance', { p: chance }) }}</span>
        <span>{{ t('roll.need', { need: roll.need }) }}</span>
        <span v-if="hasBonus" class="gain">{{ t('roll.bonus') }}</span>
      </p>
      <q-btn
        unelevated
        color="primary"
        text-color="dark"
        icon="casino"
        :label="t('roll.roll')"
        :loading="phase === 'rolling'"
        class="die-box__btn"
        @click="throwDie"
      />
    </template>
    <template v-else>
      <p class="die-box__result tabular" role="status">
        {{ t('roll.result', { die: result.die, bonus: result.bonus ? ` + ${result.bonus}` : '', total: result.total }) }}
        <strong :class="result.success ? 'gain' : 'loss'">{{ result.success ? t('roll.success') : t('roll.fail') }}</strong>
      </p>
      <q-btn unelevated color="primary" text-color="dark" :label="t('roll.continue')" class="die-box__btn" @click="next" />
    </template>
  </section>
</template>

<style scoped>
.die-box {
  margin: 2rem 0;
  padding: 1.25rem;
  text-align: center;
  border: 1px solid rgba(201, 162, 76, 0.35);
  border-radius: 14px;
  background: rgba(31, 35, 80, 0.6);
}
.die-box__title {
  margin: 0;
  font: 700 var(--step--1) / 1.4 var(--sans);
  color: var(--brass);
}
.die-box__question {
  margin: 0.25rem 0 1rem;
  font-size: var(--step-1);
}
.die-box__mind { display: flex; gap: 0.4rem; align-items: flex-start; justify-content: center; margin: -0.4rem auto 1rem; max-width: 28rem; font-size: 0.85rem; color: var(--info, #8fb3e8); line-height: 1.45; text-align: left; }
.die {
  display: grid;
  grid-template: repeat(3, 1fr) / repeat(3, 1fr);
  width: 88px;
  height: 88px;
  margin: 0 auto 1rem;
  padding: 10px;
  border-radius: 18px;
  background: linear-gradient(145deg, #e3c272, var(--brass) 55%, #9c7a2e);
  box-shadow: 0 10px 24px rgba(0, 0, 0, 0.35), inset 0 2px 0 rgba(255, 255, 255, 0.35);
}
.die__cell {
  display: grid;
  place-items: center;
}
.die__pip {
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: var(--night);
  box-shadow: inset 0 2px 2px rgba(0, 0, 0, 0.5);
}
.die--rolling {
  animation: tumble 0.9s cubic-bezier(0.3, 0.7, 0.4, 1);
}
@keyframes tumble {
  0% { transform: rotate(0) translateY(0); }
  30% { transform: rotate(200deg) translateY(-26px); }
  60% { transform: rotate(320deg) translateY(4px); }
  100% { transform: rotate(360deg) translateY(0); }
}
.die-box__odds {
  display: grid;
  gap: 0.1rem;
  margin: 0 0 0.75rem;
  color: var(--paper-dim);
}
.die-box__odds span:first-child {
  color: var(--paper);
  font-weight: 700;
}
.die-box__result {
  margin: 0 0 0.75rem;
  font-size: var(--step-1);
}
.die-box__result strong {
  display: block;
  font-family: var(--serif);
  font-size: var(--step-2);
}
.die-box__btn {
  min-width: 12rem;
  min-height: 44px;
  font-weight: 700;
}
</style>
