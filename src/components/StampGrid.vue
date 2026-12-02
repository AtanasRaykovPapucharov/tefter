<script setup>
import { computed } from 'vue'
import { useGameStore } from 'src/stores/game'
import { useLocalized } from 'src/composables/useLocalized'
import { STAMPS } from 'src/story/stamps'

const props = defineProps({ only: { type: Array, default: null } })
const game = useGameStore()
const { tx } = useLocalized()
const list = computed(() => (props.only ? STAMPS.filter((s) => props.only.includes(s.id)) : STAMPS))
const has = (id) => game.stampsEarned.includes(id)
</script>

<template>
  <ul class="stamps">
    <li v-for="s in list" :key="s.id" class="stamp" :class="{ 'stamp--on': has(s.id) }">
      <span class="stamp__seal" aria-hidden="true"><q-icon :name="has(s.id) ? s.icon : 'lock'" size="22px" /></span>
      <span class="stamp__text">
        <strong>{{ tx(s.title) }}</strong>
        <small>{{ tx(s.desc) }}</small>
      </span>
    </li>
  </ul>
</template>

<style scoped>
.stamps {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 16rem), 1fr));
  gap: 0.6rem;
}
.stamp {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 0.6rem;
  align-items: center;
  padding: 0.6rem 0.75rem;
  border-radius: 12px;
  background: var(--surface);
  opacity: 0.55;
}
.stamp--on {
  opacity: 1;
}
.stamp__seal {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  border: 2px dashed rgba(233, 226, 207, 0.35);
  color: var(--paper-dim);
}
.stamp--on .stamp__seal {
  /* an ink stamp, slightly rotated */
  border: 2px solid var(--ink-loss);
  color: var(--ink-loss);
  transform: rotate(-8deg);
}
.stamp__text {
  display: grid;
  line-height: 1.3;
}
.stamp__text small {
  color: var(--paper-dim);
}
</style>
