<script setup>
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import { useQuasar } from 'quasar'
import { useLocalized } from 'src/composables/useLocalized'
import { useGameStore } from 'src/stores/game'
import LanguageToggle from 'components/LanguageToggle.vue'
import LedgerPanel from 'components/LedgerPanel.vue'
import ChangeDialog from 'components/ChangeDialog.vue'
import ToolsWindow from 'components/tools/ToolsWindow.vue'
import { toolsWindow, toggleTools } from 'src/composables/useToolsWindow'

const route = useRoute()
const $q = useQuasar()
const game = useGameStore()
const { t } = useLocalized()

const reading = computed(() => route.name === 'read')
const wide = computed(() => $q.screen.gt.sm)
const ledgerOpen = ref(false)
const showLedger = computed({
  get: () => reading.value && (wide.value || ledgerOpen.value),
  set: (v) => (ledgerOpen.value = v),
})

// The main places; on phones they live in the bottom bar within thumb reach
const NAV = computed(() => [
  { name: 'cover', to: '/', icon: 'home', label: t('nav.home') },
  { name: 'read', to: game.started ? '/read' : '/', icon: 'auto_stories', label: t('nav.read') },
  { name: 'contents', to: '/contents', icon: 'menu_book', label: t('nav.contents') },
  { name: 'glossary', to: '/glossary', icon: 'style', label: t('nav.glossary') },
  { name: 'tools', action: toggleTools, icon: 'construction', label: t('nav.tools') },
  { name: 'profile', to: '/profile', icon: 'person', label: t('nav.profile') },
])
const activeNav = computed(() => route.name)
const isOn = (item) => (item.action ? toolsWindow.open : activeNav.value === item.name)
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
        <nav v-if="wide" class="bar__nav" :aria-label="t('nav.contents')">
          <q-btn
            v-for="item in NAV"
            :key="item.name"
            flat
            no-caps
            :to="item.to"
            :icon="item.icon"
            :label="item.label"
            :color="isOn(item) ? 'primary' : 'secondary'"
            :aria-pressed="item.action ? toolsWindow.open : undefined"
            class="bar__link"
            @click="item.action && item.action()"
          />
        </nav>
        <q-btn
          v-if="reading && !wide"
          flat
          round
          icon="receipt_long"
          color="primary"
          :aria-label="t('nav.ledger')"
          class="bar__ledger"
          @click="ledgerOpen = true"
        />
        <LanguageToggle class="q-ml-sm" />
      </q-toolbar>
    </q-header>

    <q-drawer
      v-if="reading"
      v-model="showLedger"
      side="left"
      :width="wide ? 360 : Math.min($q.screen.width, 420)"
      :breakpoint="1023"
      :overlay="!wide"
      class="ledger-drawer"
    >
      <LedgerPanel :closable="!wide" @close="ledgerOpen = false" />
    </q-drawer>

    <q-page-container>
      <router-view />
    </q-page-container>

    <!-- Phones: bottom navigation -->
    <q-footer v-if="!wide" class="tabbar">
      <nav class="tabbar__inner" :aria-label="t('nav.contents')">
        <template v-for="item in NAV" :key="item.name">
          <button
            v-if="item.action"
            type="button"
            class="tabbar__item"
            :class="{ 'tabbar__item--on': isOn(item) }"
            :aria-pressed="toolsWindow.open"
            @click="item.action()"
          >
            <q-icon :name="item.icon" size="24px" />
            <span>{{ item.label }}</span>
          </button>
          <router-link
            v-else
            :to="item.to"
            class="tabbar__item"
            :class="{ 'tabbar__item--on': isOn(item) }"
            :aria-current="isOn(item) ? 'page' : undefined"
          >
            <q-icon :name="item.icon" size="24px" />
            <span>{{ item.label }}</span>
          </router-link>
        </template>
      </nav>
    </q-footer>

    <ChangeDialog />
    <ToolsWindow />
  </q-layout>
</template>

<style scoped>
.bar {
  background: rgba(20, 23, 49, 0.9);
  backdrop-filter: blur(10px);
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
  gap: 0.1rem;
}
.bar__link {
  font-size: 0.95rem;
}
.bar__ledger {
  width: 44px;
  height: 44px;
}
.tabbar {
  background: rgba(20, 23, 49, 0.96);
  backdrop-filter: blur(10px);
  border-top: 1px solid rgba(201, 162, 76, 0.2);
}
.tabbar__inner {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  padding-bottom: env(safe-area-inset-bottom, 0px);
}
.tabbar__item {
  display: grid;
  justify-items: center;
  gap: 2px;
  min-height: 58px;
  padding: 8px 2px 6px;
  color: var(--paper-dim);
  text-decoration: none;
  font-size: 0.68rem;
  line-height: 1.1;
  text-align: center;
  position: relative;
}
button.tabbar__item {
  border: 0;
  background: none;
  font-family: inherit; /* not the `font` shorthand: it would reset the small label size */
  cursor: pointer;
}
.tabbar__item span {
  /* labels follow the screen width, not the system font size, and never spill over */
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: min(0.68rem, 3vw);
}
.tabbar__item .q-icon {
  font-size: min(24px, 6.5vw) !important;
}
.tabbar__item--on {
  color: var(--brass);
}
.tabbar__item--on::before {
  content: '';
  position: absolute;
  top: 0;
  left: 30%;
  right: 30%;
  height: 3px;
  border-radius: 0 0 3px 3px;
  background: var(--brass);
}
.tabbar__item:focus-visible {
  outline: 2px solid var(--brass);
  outline-offset: -4px;
}
.ledger-drawer :deep(.q-drawer) {
  background: var(--night);
}
:deep(.q-drawer__content) {
  padding: 1rem 0.75rem 1rem 1rem;
}
</style>
