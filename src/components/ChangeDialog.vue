<script setup>
/**
 * After every purchase, sale or other change: an animated page from the
 * ledger that shows what happened — amounts count from the old value to the
 * new one, rows slide in one after another.
 */
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { useGameStore } from 'src/stores/game'
import { useLocalized } from 'src/composables/useLocalized'
import { useStoryText } from 'src/composables/useStoryText'
import Portrait from 'components/Portrait.vue'

const game = useGameStore()
const { t, tx, money } = useLocalized()
const { st } = useStoryText()

const open = computed({ get: () => Boolean(game.changes), set: (v) => !v && game.dismissChanges() })
const items = computed(() => game.changes?.items || [])
const entries = computed(() => game.changes?.entries || [])
const hasMoney = computed(() => items.value.some((i) => i.kind === 'account'))

const ICON = {
  cash: 'payments', savings: 'savings', invested: 'account_balance', stocks: 'show_chart', crypto: 'currency_bitcoin', paper: 'science', debt: 'credit_card',
  customers: 'groups', basket: 'shopping_basket', stock: 'auto_stories', reputation: 'star', utilities: 'bolt', wages: 'badge', cogsPct: 'percent',
  knowledge: 'school',
}
const label = (i) =>
  i.kind === 'account' ? t(`ledger.${i.key}`) : i.kind === 'shop' ? t(`shop.${i.key}`) : i.kind === 'trust' ? t(`people.${i.key}`) : t('ledger.knowledge')
// Debt going up is bad; costs going up are bad
const good = (i) => (['debt', 'utilities', 'wages', 'cogsPct'].includes(i.key) ? i.delta < 0 : i.delta > 0)
const deltaText = (i) => {
  if (i.kind === 'account' || ['basket', 'utilities', 'wages'].includes(i.key)) return money(i.delta, { sign: true })
  if (i.key === 'stock' || i.key === 'cogsPct') return `${i.delta > 0 ? '+' : '−'}${Math.abs(Math.round(i.delta))}%`
  return `${i.delta > 0 ? '+' : '−'}${Math.abs(Math.round(i.delta))}`
}

// Counting animation for money rows
const shown = ref({})
let raf = 0
function animate() {
  cancelAnimationFrame(raf)
  const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  const start = performance.now()
  const DURATION = reduce ? 0 : 900
  const step = (now) => {
    const p = DURATION ? Math.min(1, (now - start) / DURATION) : 1
    const ease = 1 - (1 - p) ** 3
    shown.value = Object.fromEntries(items.value.filter((i) => i.kind === 'account').map((i) => [i.key, i.from + (i.to - i.from) * ease]))
    if (p < 1) raf = requestAnimationFrame(step)
  }
  raf = requestAnimationFrame(step)
}
watch(
  () => game.changes,
  async (c) => {
    if (c) {
      await nextTick()
      animate()
    }
  },
)
onBeforeUnmount(() => cancelAnimationFrame(raf))
</script>

<template>
  <q-dialog v-model="open" position="bottom" class="change-dialog" transition-show="slide-up" transition-hide="slide-down">
    <div class="sheet ruled" role="dialog" :aria-label="t('change.kicker')">
      <div class="sheet__grip" aria-hidden="true" />
      <div class="sheet__head">
        <div v-if="hasMoney" class="coin" aria-hidden="true"><span>€</span></div>
        <q-icon v-else name="edit_note" size="34px" class="sheet__pen" />
        <div>
          <p class="sheet__kicker">{{ t('change.kicker') }}</p>
          <h2 class="sheet__title serif">{{ st(game.changes?.title || '') }}</h2>
        </div>
      </div>

      <p v-for="(e, i) in entries" :key="`e${i}`" class="sheet__entry serif" :style="{ animationDelay: `${120 + i * 90}ms` }">„{{ tx(e) }}“</p>

      <ul class="rows">
        <li v-for="(i, n) in items" :key="`${i.kind}-${i.key}`" class="row" :style="{ animationDelay: `${250 + n * 130}ms` }">
          <Portrait v-if="i.kind === 'trust'" :who="i.key" :size="34" />
          <span v-else class="row__icon"><q-icon :name="ICON[i.key]" size="20px" /></span>
          <span class="row__label">{{ label(i) }}</span>
          <span v-if="i.kind === 'account'" class="row__value tabular">{{ money(shown[i.key] ?? i.from) }}</span>
          <span v-else-if="i.kind === 'trust'" class="row__hearts" aria-hidden="true">
            <q-icon v-for="h in Math.min(3, Math.abs(i.delta))" :key="h" :name="i.delta > 0 ? 'favorite' : 'heart_broken'" size="16px" />
          </span>
          <span class="row__delta tabular" :class="good(i) ? 'gain' : 'loss'">{{ deltaText(i) }}</span>
        </li>
      </ul>

      <q-btn v-close-popup unelevated color="primary" text-color="dark" :label="t('change.continue')" class="sheet__btn" autofocus />
    </div>
  </q-dialog>
</template>

<style scoped>
.sheet {
  width: min(100vw, 560px);
  max-height: 85vh;
  overflow: auto;
  padding: 0.5rem 1.35rem calc(1.35rem + env(safe-area-inset-bottom, 0px));
  border-radius: var(--radius-l) var(--radius-l) 0 0;
  /* a sheet of the ledger, lit by the lamp (opaque: the page under it stays quiet) */
  background:
    radial-gradient(120% 70% at 50% 0%, rgba(232, 190, 100, 0.12), transparent 70%),
    #1d2150;
  box-shadow: 0 -24px 60px rgba(4, 6, 20, 0.55);
}
.sheet__grip {
  width: 44px;
  height: 4px;
  margin: 0.25rem auto 0.75rem;
  border-radius: 2px;
  background: rgba(233, 226, 207, 0.25);
}
.sheet__head {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 0.9rem;
  align-items: center;
}
.sheet__kicker {
  margin: 0;
  color: var(--brass);
  font-size: var(--step--1);
  font-weight: 700;
}
.sheet__title {
  margin: 0.1rem 0 0;
  font-size: var(--step-1);
  font-weight: 500;
  line-height: 1.3;
}
.sheet__pen {
  color: var(--brass);
}
.coin {
  display: grid;
  place-items: center;
  width: 46px;
  height: 46px;
  border-radius: 50%;
  background: radial-gradient(circle at 35% 30%, #f1d48a, var(--brass) 55%, #8f6d26);
  box-shadow: 0 6px 14px rgba(0, 0, 0, 0.35), inset 0 0 0 3px rgba(143, 109, 38, 0.6);
  color: var(--night);
  font: 700 1.3rem var(--serif);
  animation: coin-drop 0.9s cubic-bezier(0.2, 0.9, 0.3, 1.25) both;
}
@keyframes coin-drop {
  0% { transform: translateY(-40px) rotateY(0deg); opacity: 0; }
  60% { transform: translateY(4px) rotateY(540deg); opacity: 1; }
  100% { transform: translateY(0) rotateY(720deg); }
}
.sheet__entry {
  margin: 0.9rem 0 0;
  font-style: italic;
  color: var(--paper);
  animation: row-in 0.45s ease both;
}
.rows {
  list-style: none;
  margin: 0.75rem 0 0;
  padding: 0;
  display: grid;
  gap: 0.35rem;
}
.row {
  display: grid;
  grid-template-columns: auto 1fr auto auto;
  gap: 0.6rem;
  align-items: center;
  min-height: 44px;
  padding: 0.35rem 0.6rem;
  border-radius: var(--radius-s);
  background: var(--surface);
  animation: row-in 0.45s var(--ease) both;
}
@keyframes row-in {
  from { opacity: 0; transform: translateX(18px); }
  to { opacity: 1; transform: none; }
}
.row__icon {
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: var(--brass-soft);
  color: var(--brass);
}
.row__label {
  font-size: var(--step-0);
}
.row__value {
  font-weight: 700;
}
.row__hearts {
  display: inline-flex;
  gap: 2px;
  color: var(--ink-loss);
}
.row__delta {
  min-width: 4.2rem;
  text-align: right;
  font-weight: 700;
}
.sheet__btn {
  width: 100%;
  min-height: 48px;
  margin-top: 1rem;
  font-weight: 700;
}
</style>
