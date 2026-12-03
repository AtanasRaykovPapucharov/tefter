<script setup>
/** Two modes only: night (dark) and day (light). One tap switches. */
import { computed } from 'vue'
import { reading } from 'src/composables/useReading'
import { useLocalized } from 'src/composables/useLocalized'

const { t } = useLocalized()
const label = computed(() => (reading.light ? t('theme.toDark') : t('theme.toLight')))
</script>

<template>
  <button type="button" class="theme-toggle" :aria-label="label" :title="label" :aria-pressed="reading.light" @click="reading.light = !reading.light">
    <q-icon :name="reading.light ? 'dark_mode' : 'light_mode'" size="20px" />
  </button>
</template>

<style scoped>
.theme-toggle {
  width: 40px;
  height: 40px;
  flex: none;
  display: grid;
  place-items: center;
  border: 1px solid var(--hairline);
  border-radius: 50%;
  background: transparent;
  color: var(--brass);
  cursor: pointer;
  transition: background 0.15s var(--ease);
}
.theme-toggle:hover,
.theme-toggle:focus-visible {
  background: var(--surface-2);
}
</style>
