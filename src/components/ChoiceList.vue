<script setup>
import { onBeforeUnmount, onMounted } from 'vue'
import { useGameStore } from 'src/stores/game'
import { useLocalized } from 'src/composables/useLocalized'
import { useStoryText } from 'src/composables/useStoryText'

const game = useGameStore()
const { t, money } = useLocalized()
const { st } = useStoryText()

// Keyboard: 1–9 picks a choice (shown as small numbers where there's a keyboard and a mouse)
function onKey(e) {
  if (e.altKey || e.ctrlKey || e.metaKey || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName)) return
  if (document.querySelector('.q-dialog') || e.target?.closest?.('.tw')) return // a dialog or the tools have the keys
  const i = Number(e.key) - 1
  const c = game.choices[i]
  if (Number.isInteger(i) && c && !c.disabled) {
    e.preventDefault()
    game.choose(c)
  }
}
onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))

const reasonText = (c) => (c.reason === 'task' ? t('choice.needTask') : c.reason === 'cash' ? t('choice.needCash', { amount: money(c.minCash) }) : '')
</script>

<template>
  <ol class="choices">
    <li v-for="(c, i) in game.choices" :key="i">
      <button type="button" class="choice" :disabled="c.disabled" @click="game.choose(c)">
        <span class="choice__mark" aria-hidden="true">
          <span class="choice__glyph">❧</span>
          <kbd class="choice__key">{{ i + 1 }}</kbd>
        </span>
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
  margin: 2.25rem 0 0;
  padding: 0;
  display: grid;
  gap: 0.5rem;
}
.choice {
  width: 100%;
  display: grid;
  grid-template-columns: 1.75rem 1fr auto;
  gap: 0.6rem;
  align-items: center;
  padding: 0.95rem 1.1rem 0.95rem 0.8rem;
  min-height: 56px;
  text-align: left;
  color: var(--paper);
  background: var(--surface);
  border: 0;
  border-radius: var(--radius-m);
  cursor: pointer;
  transition: background 0.18s var(--ease), transform 0.18s var(--ease);
}
.choice:hover:not(:disabled) {
  background: var(--surface-2);
  transform: translateX(3px);
}
.choice:active:not(:disabled) {
  transform: translateX(3px) scale(0.99);
}
.choice:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}
.choice__mark {
  display: grid;
  place-items: center;
  color: var(--brass);
}
.choice__glyph {
  font-size: 1.15rem;
  line-height: 1;
}
/* number keys: only where there is a mouse and a keyboard */
.choice__key {
  display: none;
  min-width: 1.5rem;
  padding: 0.05rem 0.3rem;
  border-radius: 6px;
  background: rgba(201, 162, 76, 0.14);
  color: var(--brass);
  font: 700 0.8rem var(--sans);
  text-align: center;
}
@media (hover: hover) and (pointer: fine) {
  .choice__glyph {
    display: none;
  }
  .choice__key {
    display: inline-block;
  }
}
.choice__text {
  font-size: var(--step-1);
  line-height: 1.4;
}
.choice__die {
  color: var(--brass);
  opacity: 0.85;
}
.choice__reason {
  margin: 0.35rem 0 0.25rem 3.2rem;
  font-size: var(--step--1);
  color: var(--paper-dim);
}
</style>
