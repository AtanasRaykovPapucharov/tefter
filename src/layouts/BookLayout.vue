<script setup>
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useQuasar } from 'quasar'
import { useLocalized } from 'src/composables/useLocalized'
import { useGameStore } from 'src/stores/game'
import LanguageToggle from 'components/LanguageToggle.vue'
import ThemeToggle from 'components/ThemeToggle.vue'
import LedgerPanel from 'components/LedgerPanel.vue'
import ChangeDialog from 'components/ChangeDialog.vue'
import ToolsWindow from 'components/tools/ToolsWindow.vue'
import CoachMarks from 'components/CoachMarks.vue'
import 'src/composables/useReading' // the reader's own settings, applied at start
import { toolsWindow, toggleTools } from 'src/composables/useToolsWindow'

const route = useRoute()
const $q = useQuasar()
const game = useGameStore()
const { t, money } = useLocalized()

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

// The drawer, always in sight while reading: the amount counts to its new
// value and glows green or rust for a moment
const shownCash = ref(game.cash || 0)
const cashMood = ref('')
let raf = 0
let moodTimer = 0
watch(
  () => game.cash,
  (to, from) => {
    cancelAnimationFrame(raf)
    clearTimeout(moodTimer)
    const start = performance.now()
    const a = shownCash.value
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    const step = (now) => {
      const p = reduce ? 1 : Math.min(1, (now - start) / 700)
      shownCash.value = a + (to - a) * (1 - (1 - p) ** 3)
      if (p < 1) raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    cashMood.value = to > from ? 'up' : to < from ? 'down' : ''
    moodTimer = setTimeout(() => (cashMood.value = ''), 1400)
  },
)
onBeforeUnmount(() => {
  cancelAnimationFrame(raf)
  clearTimeout(moodTimer)
})

// Six months to prove the shop can live: where are we?
const MONTHS = 6
const monthNow = computed(() => Math.min(MONTHS, (game.month || 0) + 1))
const isOn = (item) => (item.action ? toolsWindow.open : activeNav.value === item.name)
</script>

<template>
  <q-layout view="hHh lpR fFf" class="book">
    <q-header class="bar">
      <q-toolbar class="bar__inner">
        <!-- обратно към Game Book Hub (на телефон – само логото) -->
        <gbh-hub-link class="q-mr-sm" style="flex: none"></gbh-hub-link>
        <router-link to="/" class="brand" :class="{ 'brand--compact': reading && !wide }" :aria-label="t('nav.cover')">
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
        <button
          v-if="reading && !wide"
          type="button"
          class="cash-chip tabular"
          :class="cashMood && `cash-chip--${cashMood}`"
          :aria-label="`${t('nav.ledger')}: ${t('ledger.cash')} ${money(game.cash)}`"
          @click="ledgerOpen = true"
        >
          <q-icon name="receipt_long" size="18px" />
          {{ money(Math.round(shownCash)) }}
        </button>
        <ThemeToggle class="q-ml-sm" />
        <LanguageToggle class="q-ml-sm" />
      </q-toolbar>
      <!-- the six months, while reading -->
      <div
        v-if="reading && game.started"
        class="months"
        role="progressbar"
        :aria-valuenow="monthNow"
        aria-valuemin="1"
        :aria-valuemax="MONTHS"
        :aria-label="t('progress.month', { n: monthNow, total: MONTHS })"
      >
        <span
          v-for="m in MONTHS"
          :key="m"
          class="months__seg"
          :class="{ 'months__seg--done': m < monthNow, 'months__seg--now': m === monthNow }"
        />
        <span class="months__label">{{ t('progress.month', { n: monthNow, total: MONTHS }) }}</span>
      </div>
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
            <span class="tabbar__pill"><q-icon :name="item.icon" size="22px" /></span>
            <span>{{ item.label }}</span>
          </button>
          <router-link
            v-else
            :to="item.to"
            class="tabbar__item"
            :class="{ 'tabbar__item--on': isOn(item) }"
            :aria-current="isOn(item) ? 'page' : undefined"
          >
            <span class="tabbar__pill"><q-icon :name="item.icon" size="22px" /></span>
            <span>{{ item.label }}</span>
          </router-link>
        </template>
      </nav>
    </q-footer>

    <ChangeDialog />
    <ToolsWindow />
    <CoachMarks />
  </q-layout>
</template>

<style scoped>
.bar {
  background: linear-gradient(180deg, rgba(20, 23, 49, 0.92), rgba(20, 23, 49, 0.72));
  backdrop-filter: blur(14px) saturate(1.2);
  box-shadow: 0 1px 0 var(--hairline);
}
.bar__inner {
  min-height: 58px;
  padding-top: env(safe-area-inset-top, 0px);
  gap: 0.25rem;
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
/* narrow phones while reading: the drawer's amount needs the room, the logo stays */
@media (max-width: 380px) {
  .brand--compact .brand__name {
    display: none;
  }
}
.bar__nav {
  display: flex;
  align-items: center;
  gap: 0.1rem;
}
.bar__link {
  font-size: 0.95rem;
  border-radius: 999px;
}

/* the drawer's amount, always in sight while reading */
.cash-chip {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  min-height: 38px;
  padding: 0 0.8rem;
  border: 0;
  border-radius: 999px;
  background: rgba(201, 162, 76, 0.14);
  color: var(--brass);
  font: 700 0.95rem var(--sans);
  cursor: pointer;
  transition: background 0.3s var(--ease), color 0.3s var(--ease), box-shadow 0.3s var(--ease);
}
.cash-chip--up {
  background: rgba(127, 207, 159, 0.2);
  color: var(--ink-gain);
  box-shadow: 0 0 0 4px rgba(127, 207, 159, 0.08);
}
.cash-chip--down {
  background: rgba(229, 138, 117, 0.2);
  color: var(--ink-loss);
  box-shadow: 0 0 0 4px rgba(229, 138, 117, 0.08);
}

/* six months */
.months {
  display: flex;
  align-items: center;
  gap: 4px;
  max-width: 38rem;
  margin: 0 auto;
  padding: 0 1.25rem 0.55rem;
}
.months__seg {
  flex: 1;
  height: 3px;
  border-radius: 2px;
  background: rgba(233, 226, 207, 0.12);
  transition: background 0.4s var(--ease);
}
.months__seg--done {
  background: var(--brass);
}
.months__seg--now {
  background: linear-gradient(90deg, var(--brass), rgba(201, 162, 76, 0.25));
}
.months__label {
  flex: none;
  margin-left: 0.5rem;
  font-size: 0.75rem;
  color: var(--paper-dim);
}

/* phones: the bottom bar is frosted glass; the current place sits on a pill */
.tabbar {
  background: rgba(20, 23, 49, 0.78);
  backdrop-filter: blur(16px) saturate(1.2);
  box-shadow: 0 -1px 0 var(--hairline);
}
.tabbar__inner {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  padding: 4px 4px env(safe-area-inset-bottom, 0px);
}
.tabbar__item {
  display: grid;
  justify-items: center;
  align-content: center;
  gap: 3px;
  min-height: 60px;
  padding: 6px 2px;
  color: var(--paper-dim);
  text-decoration: none;
  font-size: 0.68rem;
  line-height: 1.1;
  text-align: center;
  -webkit-tap-highlight-color: transparent;
}
button.tabbar__item {
  border: 0;
  background: none;
  font-family: inherit; /* not the `font` shorthand: it would reset the small label size */
  cursor: pointer;
}
.tabbar__pill {
  display: grid;
  place-items: center;
  width: min(52px, 13vw);
  height: 30px;
  border-radius: 999px;
  transition: background 0.25s var(--ease), transform 0.25s var(--ease);
}
.tabbar__item:active .tabbar__pill {
  transform: scale(0.92);
}
.tabbar__item span:not(.tabbar__pill) {
  /* labels follow the screen width, not the system font size, and never spill over */
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: min(0.68rem, 3vw);
}
.tabbar__item .q-icon {
  font-size: min(22px, 6vw) !important;
}
.tabbar__item--on {
  color: var(--brass);
}
.tabbar__item--on .tabbar__pill {
  background: rgba(201, 162, 76, 0.18);
}
.tabbar__item:focus-visible {
  outline: 2px solid var(--brass);
  outline-offset: -4px;
  border-radius: var(--radius-s);
}
.ledger-drawer :deep(.q-drawer) {
  background: transparent;
}
/* on phones the drawer slides over the page: give it the night */
.ledger-drawer :deep(.q-drawer--mobile) {
  background: var(--night);
}
:deep(.q-drawer__content) {
  padding: 1.25rem 0.75rem 1.25rem 1.25rem;
}
</style>
