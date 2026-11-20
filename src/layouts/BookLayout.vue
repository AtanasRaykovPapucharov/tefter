<script setup>
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import { useQuasar } from 'quasar'
import { useLocalized } from 'src/composables/useLocalized'
import LanguageToggle from 'components/LanguageToggle.vue'
import LedgerPanel from 'components/LedgerPanel.vue'

const route = useRoute()
const $q = useQuasar()
const { t } = useLocalized()

const reading = computed(() => route.name === 'read')
const wide = computed(() => $q.screen.gt.sm)
const ledgerOpen = ref(false)
const showLedger = computed({
  get: () => reading.value && (wide.value || ledgerOpen.value),
  set: (v) => (ledgerOpen.value = v),
})
</script>

<template>
  <q-layout view="hHh lpR fFf" class="book">
    <q-header class="bar">
      <q-toolbar class="bar__inner">
        <router-link to="/" class="brand" :aria-label="t('nav.cover')">
          <svg viewBox="0 0 64 64" width="30" height="30" aria-hidden="true">
            <rect x="14" y="10" width="36" height="44" rx="3" fill="#1f2350" stroke="#c9a24c" stroke-width="3" />
            <path d="M20 22h24M20 30h24M20 38h16" stroke="#e9e2cf" stroke-width="2.5" stroke-linecap="round" />
            <circle cx="44" cy="44" r="9" fill="#c9a24c" />
          </svg>
          <span class="brand__name serif">{{ t('app.title') }}</span>
        </router-link>
        <q-space />
        <nav class="bar__nav" :aria-label="t('nav.contents')">
          <q-btn flat round dense icon="menu_book" color="secondary" to="/contents" :aria-label="t('nav.contents')">
            <q-tooltip>{{ t('nav.contents') }}</q-tooltip>
          </q-btn>
          <q-btn flat round dense icon="style" color="secondary" to="/glossary" :aria-label="t('nav.glossary')">
            <q-tooltip>{{ t('nav.glossary') }}</q-tooltip>
          </q-btn>
          <q-btn v-if="$q.screen.gt.xs" flat round dense icon="summarize" color="secondary" to="/report" :aria-label="t('nav.report')">
            <q-tooltip>{{ t('nav.report') }}</q-tooltip>
          </q-btn>
          <q-btn
            v-if="reading && !wide"
            flat
            round
            dense
            icon="receipt_long"
            color="primary"
            :aria-label="t('nav.ledger')"
            @click="ledgerOpen = true"
          />
          <LanguageToggle class="q-ml-sm" />
        </nav>
      </q-toolbar>
    </q-header>

    <q-drawer
      v-if="reading"
      v-model="showLedger"
      side="left"
      :width="wide ? 360 : Math.min($q.screen.width, 400)"
      :breakpoint="1023"
      :overlay="!wide"
      class="ledger-drawer"
    >
      <LedgerPanel :closable="!wide" @close="ledgerOpen = false" />
    </q-drawer>

    <q-page-container>
      <router-view />
    </q-page-container>
  </q-layout>
</template>

<style scoped>
.bar {
  background: rgba(20, 23, 49, 0.88);
  backdrop-filter: blur(8px);
  border-bottom: 1px solid rgba(201, 162, 76, 0.18);
}
.bar__inner {
  min-height: 56px;
  padding-top: env(safe-area-inset-top, 0px);
}
.brand {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  color: var(--paper);
  text-decoration: none;
}
.brand__name {
  font-size: var(--step-1);
  font-weight: 500;
}
.bar__nav {
  display: flex;
  align-items: center;
  gap: 0.25rem;
}
.ledger-drawer :deep(.q-drawer) {
  background: var(--night);
}
:deep(.q-drawer__content) {
  padding: 1rem 0.75rem 1rem 1rem;
}
</style>
