<script setup>
import { useGameStore } from 'src/stores/game'
import { useLocalized } from 'src/composables/useLocalized'
import { useStoryText } from 'src/composables/useStoryText'

const game = useGameStore()
const { t, money } = useLocalized()
const { st } = useStoryText()

const reasonText = (c) => (c.reason === 'task' ? t('choice.needTask') : c.reason === 'cash' ? t('choice.needCash', { amount: money(c.minCash) }) : '')
</script>

<template>
  <ol class="choices">
    <li v-for="(c, i) in game.choices" :key="i">
      <button type="button" class="choice" :disabled="c.disabled" @click="game.choose(c)">
        <span class="choice__mark" aria-hidden="true">❧</span>
        <span class="choice__text serif">{{ st(c.text, game.passageVars) }}</span>
        <q-icon v-if="c.roll" name="casino" size="18px" class="choice__die" />
      </button>
      <p v-if="c.disabled" class="choice__reason">{{ reasonText(c) }}</p>
    </li>
  </ol>
</template>

<style scoped>
.choices {
  list-style: none;
  margin: 2rem 0 0;
  padding: 0;
  display: grid;
  gap: 0.6rem;
}
.choice {
  width: 100%;
  display: grid;
  grid-template-columns: auto 1fr auto;
  gap: 0.75rem;
  align-items: center;
  padding: 0.85rem 1rem;
  min-height: 52px;
  text-align: left;
  color: var(--paper);
  background: var(--cover);
  border: 1px solid rgba(233, 226, 207, 0.12);
  border-left: 3px solid var(--brass);
  border-radius: 4px 12px 12px 4px;
  cursor: pointer;
  transition: background 0.15s ease, border-color 0.15s ease;
}
.choice:hover:not(:disabled) {
  background: #272b5e;
  border-color: rgba(201, 162, 76, 0.5);
}
.choice:disabled {
  opacity: 0.45;
  cursor: not-allowed;
  border-left-color: var(--paper-dim);
}
.choice__mark {
  color: var(--brass);
  font-size: 1.1rem;
}
.choice__text {
  font-size: var(--step-1);
  line-height: 1.35;
}
.choice__die {
  color: var(--brass);
}
.choice__reason {
  margin: 0.25rem 0 0 2.6rem;
  font-size: var(--step--1);
  color: var(--paper-dim);
}
</style>
