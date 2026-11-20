<script setup>
import { useLocalized } from 'src/composables/useLocalized'
const { t, locale, locales, setLocale } = useLocalized()
</script>

<template>
  <div class="lang" role="group" :aria-label="t('nav.language')">
    <button
      v-for="l in locales"
      :key="l.code"
      type="button"
      class="lang__btn"
      :class="{ 'lang__btn--on': locale === l.code }"
      :aria-pressed="locale === l.code"
      :lang="l.short"
      :title="l.label"
      @click="setLocale(l.code)"
    >
      {{ l.abbr }}
    </button>
  </div>
</template>

<style scoped>
.lang {
  display: inline-flex;
  border: 1px solid rgba(201, 162, 76, 0.45);
  border-radius: 999px;
  padding: 2px;
}
.lang__btn {
  font: 700 0.78rem/1 var(--sans);
  color: var(--paper-dim);
  background: none;
  border: 0;
  border-radius: 999px;
  padding: 0.4rem 0.6rem;
  cursor: pointer;
  min-width: 2.25rem;
  min-height: 2rem;
}
.lang__btn--on {
  background: var(--brass);
  color: var(--night);
}
</style>
