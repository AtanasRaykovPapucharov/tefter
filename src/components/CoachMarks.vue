<script setup>
/**
 * First steps for a new reader: three short notes on the first page, each
 * pointing at the real thing on the screen (it glows while its note is open).
 * Shown once; "Skip" or Escape ends it. Readers who already played never see it.
 */
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useQuasar } from 'quasar'
import { useGameStore } from 'src/stores/game'
import { useLocalized } from 'src/composables/useLocalized'

const KEY = 'tefter:onboarded'
const route = useRoute()
const $q = useQuasar()
const game = useGameStore()
const { t } = useLocalized()

const done = ref(true)
try {
  done.value = Boolean(localStorage.getItem(KEY))
} catch {
  /* no storage: don't nag */
}
// someone who has played before already knows the way
if (!done.value && (game.history?.length || (game.visited?.length || 0) > 3)) finish()

const wide = computed(() => $q.screen.gt.sm)
const STEPS = computed(() => [
  { target: wide.value ? '.ledger' : '.cash-chip', text: wide.value ? t('coach.ledgerWide') : t('coach.ledger'), icon: 'receipt_long' },
  { target: '.months', text: t('coach.months'), icon: 'calendar_month' },
  { target: '.task, .choices', text: t('coach.choices'), icon: 'touch_app' },
])
const step = ref(0)
const visible = computed(() => !done.value && route.name === 'read' && game.started && !game.reread && !game.pendingMonth)

let lit = null
function light() {
  lit?.classList.remove('coach-ring')
  lit = null
  if (!visible.value) return
  const el = document.querySelector(STEPS.value[step.value].target)
  if (el) {
    el.classList.add('coach-ring')
    el.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
    lit = el
  }
}
watch([visible, step, wide], async () => {
  await nextTick()
  setTimeout(light, 250) // after the page turn
}, { immediate: true })

function next() {
  if (step.value < STEPS.value.length - 1) step.value++
  else finish()
}
function finish() {
  done.value = true
  lit?.classList.remove('coach-ring')
  lit = null
  try {
    localStorage.setItem(KEY, '1')
  } catch {
    /* fine */
  }
}
const onKey = (e) => visible.value && e.key === 'Escape' && finish()
onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKey)
  lit?.classList.remove('coach-ring')
})
</script>

<template>
  <Transition name="coach">
    <aside v-if="visible" :key="step" class="coach" role="dialog" aria-modal="false" :aria-label="t('coach.title')">
      <q-icon :name="STEPS[step].icon" size="22px" class="coach__icon" />
      <p class="coach__text">{{ STEPS[step].text }}</p>
      <div class="coach__foot">
        <span class="coach__dots" aria-hidden="true">
          <span v-for="(s, i) in STEPS" :key="i" :class="{ on: i === step }" />
        </span>
        <button type="button" class="coach__skip" @click="finish">{{ t('coach.skip') }}</button>
        <button type="button" class="coach__next" autofocus @click="next">
          {{ step < STEPS.length - 1 ? t('coach.next') : t('coach.done') }}
        </button>
      </div>
    </aside>
  </Transition>
</template>

<style scoped>
.coach {
  position: fixed;
  z-index: 4000;
  left: 50%;
  bottom: calc(76px + env(safe-area-inset-bottom, 0px));
  width: min(92vw, 26rem);
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 0.5rem 0.75rem;
  padding: 1rem 1.1rem 0.9rem;
  transform: translateX(-50%);
  border-radius: var(--radius-m);
  background:
    radial-gradient(120% 80% at 0% 0%, rgba(232, 190, 100, 0.14), transparent 70%),
    #20245a;
  box-shadow: 0 18px 50px rgba(4, 6, 20, 0.55);
}
@media (min-width: 1024px) {
  .coach {
    left: auto;
    right: 2rem;
    bottom: 2rem;
    transform: none;
  }
}
.coach__icon {
  color: var(--brass);
  margin-top: 0.1rem;
}
.coach__text {
  margin: 0;
  line-height: 1.5;
}
.coach__foot {
  grid-column: 1 / -1;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}
.coach__dots {
  display: inline-flex;
  gap: 5px;
  margin-right: auto;
}
.coach__dots span {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: rgba(233, 226, 207, 0.25);
  transition: background 0.2s var(--ease), width 0.2s var(--ease);
}
.coach__dots span.on {
  width: 16px;
  border-radius: 3px;
  background: var(--brass);
}
.coach__skip,
.coach__next {
  min-height: 40px;
  padding: 0 0.9rem;
  border: 0;
  border-radius: var(--radius-s);
  font: 700 0.92rem var(--sans);
  cursor: pointer;
}
.coach__skip {
  background: transparent;
  color: var(--paper-dim);
}
.coach__next {
  background: var(--brass);
  color: var(--night);
}
.coach-enter-active,
.coach-leave-active {
  transition: opacity 0.2s var(--ease);
}
.coach-enter-from,
.coach-leave-to {
  opacity: 0;
}
</style>
