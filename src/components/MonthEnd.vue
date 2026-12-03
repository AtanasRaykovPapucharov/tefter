<script setup>
/**
 * Closing a month: the income statement, the month's event, and splitting
 * the drawer into envelopes ("pay yourself first").
 */
import { computed, reactive, ref, watch } from 'vue'
import { useGameStore } from 'src/stores/game'
import SpotArt from 'components/SpotArt.vue'
import { useLocalized } from 'src/composables/useLocalized'
import { resolve } from 'src/story/engine'

const game = useGameStore()
const { t, tx, money } = useLocalized()

const pm = computed(() => game.pendingMonth)
const report = computed(() => pm.value?.report)
const event = computed(() => game.monthEvent)
const step = computed(() => pm.value?.step || 'report')
const chosen = computed(() => (event.value?.options && pm.value?.optionIndex != null ? event.value.options[pm.value.optionIndex] : null))

const lines = computed(() =>
  report.value
    ? [
        { key: 'revenue', value: report.value.revenue },
        { key: 'cogs', value: -report.value.cogs },
        { key: 'rent', value: -report.value.rent },
        { key: 'utilities', value: -report.value.utilities },
        ...(report.value.wages ? [{ key: 'wages', value: -report.value.wages }] : []),
      ]
    : [],
)

// What the event changed, so the consequence is visible
function effectList(effects) {
  const e = resolve(effects, {}, game.$state) || {}
  const out = []
  for (const acc of ['cash', 'savings']) if (e[acc]) out.push({ text: `${t(`ledger.${acc}`)}: ${money(e[acc], { sign: true })}`, good: e[acc] > 0 })
  for (const [k, v] of Object.entries(e.shop || {})) {
    if (!v || !['customers', 'stock', 'reputation', 'utilities'].includes(k)) continue
    const label = k === 'utilities' ? t('month.utilities') : t(`shop.${k}`)
    const value = k === 'utilities' ? money(v, { sign: true }) : `${v > 0 ? '+' : '−'}${Math.abs(Math.round(v))}`
    out.push({ text: `${label}: ${value}`, good: k === 'utilities' ? v < 0 : v > 0 })
  }
  if (e.knowledge) out.push({ text: `${t('ledger.knowledge')}: +${e.knowledge}`, good: true })
  return out
}
const eventEffects = computed(() => {
  if (!event.value) return []
  if (event.value.options) return chosen.value ? effectList(chosen.value.effects) : []
  return effectList(event.value.effects)
})

// Envelopes
const STEP = 10
const keys = computed(() => ['savings', 'restock', 'marketing', 'invest', ...(game.debt > 0 ? ['repay'] : [])])
const env = reactive({ savings: 0, restock: 0, marketing: 0, invest: 0, repay: 0 })
const used = computed(() => keys.value.reduce((s, k) => s + env[k], 0))
const left = computed(() => Math.max(0, Math.round((game.cash - used.value) * 100) / 100))
const ICON = { savings: 'savings', restock: 'auto_stories', marketing: 'campaign', invest: 'account_balance', repay: 'money_off' }

function add(k, d) {
  const max = k === 'repay' ? Math.min(game.debt, env[k] + left.value) : env[k] + left.value
  env[k] = Math.max(0, Math.min(Math.floor(max), env[k] + d))
}
function setAmount(k, v) {
  const num = Math.max(0, Math.floor(Number(v) || 0))
  const max = (k === 'repay' ? Math.min(game.debt, env[k] + left.value) : env[k] + left.value)
  env[k] = Math.min(num, Math.floor(max))
}
// Remember this split and fill it in next month (pay yourself first, automatically)
const AUTO_KEY = 'tefter:envelopes'
const remember = ref(false)
let saved = null
try {
  saved = JSON.parse(localStorage.getItem(AUTO_KEY) || 'null')
  remember.value = Boolean(saved)
} catch {
  /* nothing saved */
}
/** Never more than the drawer holds (and never more repayment than the debt). */
function fitToCash() {
  if (env.repay > (game.debt || 0)) env.repay = Math.floor(game.debt || 0)
  let over = keys.value.reduce((sum, k) => sum + env[k], 0) - Math.floor(game.cash)
  for (const k of [...keys.value].reverse()) {
    if (over <= 0) break
    const cut = Math.min(env[k], over)
    env[k] -= cut
    over -= cut
  }
}
// Fill in the remembered split only when the envelopes open: the month's
// event may have changed the drawer in the meantime
watch(
  step,
  (st) => {
    if (st !== 'envelopes' || !saved) return
    for (const k of Object.keys(env)) env[k] = Math.max(0, Math.floor((saved[k] || 0) * game.cash))
    fitToCash()
  },
  { immediate: true },
)
function confirm() {
  fitToCash()
  try {
    if (remember.value && game.cash > 0) localStorage.setItem(AUTO_KEY, JSON.stringify(Object.fromEntries(Object.keys(env).map((k) => [k, env[k] / game.cash]))))
    else if (!remember.value) localStorage.removeItem(AUTO_KEY)
  } catch {
    /* storage unavailable */
  }
  game.allocateMonth({ ...env })
}
</script>

<template>
  <section v-if="pm" class="month" :aria-label="t('month.title', { n: report.n })">
    <p class="month__kicker">{{ t('month.title', { n: report.n }) }}</p>

    <!-- 1. Income statement -->
    <div class="statement ruled">
      <h2 class="statement__title serif">{{ t('month.statement') }}</h2>
      <table class="statement__table tabular">
        <tbody>
          <tr v-for="l in lines" :key="l.key">
            <th scope="row">{{ t(`month.${l.key}`) }}</th>
            <td :class="l.value < 0 ? 'loss' : 'gain'">{{ money(l.value, { sign: true }) }}</td>
          </tr>
          <tr class="statement__total">
            <th scope="row">{{ t('month.profit') }}</th>
            <td :class="report.profit < 0 ? 'loss' : 'gain'">{{ money(report.profit, { sign: true }) }}</td>
          </tr>
          <tr v-if="report.debtPaid">
            <th scope="row">{{ t('month.debtPaid') }}</th>
            <td class="loss">{{ money(-report.debtPaid, { sign: true }) }}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <q-btn
      v-if="step === 'report'"
      unelevated
      color="primary"
      text-color="dark"
      :label="event ? t('month.toEvent') : t('month.toEnvelopes')"
      icon-right="arrow_forward"
      class="month__btn"
      @click="game.monthStep(event ? 'event' : 'envelopes')"
    />

    <!-- 2. The month's event -->
    <div v-if="event && step !== 'report'" class="event">
      <q-icon :name="event.icon" size="28px" class="event__icon" />
      <div>
        <SpotArt v-if="event.art" :id="event.art" />
        <h3 class="event__title serif">{{ tx(event.title) }}</h3>
        <p class="event__text">{{ tx(event.text) }}</p>
        <div v-if="event.options && !chosen" class="event__options">
          <button v-for="(o, i) in event.options" :key="i" type="button" class="event__option" @click="game.chooseEventOption(i)">
            <span aria-hidden="true">❧</span> {{ tx(o.text) }}
          </button>
        </div>
        <p v-if="chosen" class="event__result serif" role="status">{{ tx(chosen.result) }}</p>
        <ul v-if="eventEffects.length" class="event__effects tabular">
          <li v-for="(x, i) in eventEffects" :key="i" :class="x.good ? 'gain' : 'loss'">{{ x.text }}</li>
        </ul>
      </div>
    </div>
    <q-btn
      v-if="step === 'event' && (!event?.options || chosen)"
      unelevated
      color="primary"
      text-color="dark"
      :label="t('month.toEnvelopes')"
      icon-right="arrow_forward"
      class="month__btn"
      @click="game.monthStep('envelopes')"
    />

    <!-- 3. Envelopes -->
    <div v-if="step === 'envelopes'" class="envelopes">
      <h3 class="envelopes__title serif">{{ t('month.envelopesTitle') }}</h3>
      <p class="envelopes__intro">{{ t('month.envelopesIntro', { cash: money(game.cash) }) }}</p>
      <p v-if="game.shop.stock < 45" class="envelopes__warn loss">{{ t('month.stockWarning') }}</p>
      <ul class="envelopes__list">
        <li v-for="k in keys" :key="k" class="envelope">
          <q-icon :name="ICON[k]" size="22px" class="envelope__icon" />
          <div class="envelope__label">
            <strong>{{ t(`month.${k}`) }}</strong>
            <small>{{ t(`month.${k}Hint`) }}</small>
          </div>
          <div class="envelope__ctrl">
            <q-btn round dense flat icon="remove" :aria-label="`− ${t(`month.${k}`)}`" :disable="!env[k]" @click="add(k, -STEP)" />
            <input
              class="envelope__input tabular"
              inputmode="numeric"
              :value="env[k]"
              :aria-label="t(`month.${k}`)"
              @change="setAmount(k, $event.target.value)"
            />
            <q-btn round dense flat icon="add" :aria-label="`+ ${t(`month.${k}`)}`" :disable="left < 1" @click="add(k, STEP)" />
          </div>
        </li>
      </ul>
      <p class="envelopes__left tabular">
        {{ t('month.leftInCash') }}: <strong>{{ money(left) }}</strong>
      </p>
      <q-toggle v-model="remember" color="primary" :label="t('month.remember')" class="q-mt-sm" />
      <q-btn unelevated color="primary" text-color="dark" icon="check" :label="t('month.confirm')" class="month__btn" @click="confirm" />
    </div>
  </section>
</template>

<style scoped>
.month__kicker {
  margin: 0 0 0.75rem;
  color: var(--brass);
  font-weight: 700;
}
.statement {
  padding: 0.5rem 1rem 0.75rem 1.25rem;
  border-radius: 10px;
}
.statement__title {
  margin: 0;
  font-size: var(--step-1);
  font-weight: 500;
  line-height: calc(var(--line) * 1.5);
}
.statement__table {
  width: 100%;
  border-collapse: collapse;
}
.statement__table th,
.statement__table td {
  height: var(--line);
  padding: 0;
  font-weight: 400;
  text-align: left;
}
.statement__table td {
  text-align: right;
  font-weight: 700;
}
.statement__total th {
  font-weight: 700;
  color: var(--brass);
}
.statement__total td {
  border-bottom: 3px double var(--brass);
}
.month__btn {
  margin-top: 1rem;
  min-height: 48px;
  font-weight: 700;
}
.event {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 0.75rem;
  margin-top: 1.5rem;
  padding: 1.15rem 1.25rem;
  border-radius: var(--radius-m);
  /* the month's news, lit a little warmer than the rest */
  background: linear-gradient(160deg, rgba(201, 162, 76, 0.1), rgba(126, 138, 230, 0.06));
}
.event__icon {
  color: var(--brass);
}
.event__title {
  margin: 0 0 0.3rem;
  font-size: var(--step-1);
  font-weight: 500;
}
.event__text {
  margin: 0;
  line-height: 1.55;
}
.event__options {
  display: grid;
  gap: 0.5rem;
  margin-top: 0.75rem;
}
.event__option {
  padding: 0.7rem 0.9rem;
  min-height: 48px;
  text-align: left;
  color: var(--paper);
  background: var(--surface);
  border: 0;
  border-radius: var(--radius-s);
  font: 1rem/1.35 var(--serif);
  cursor: pointer;
  transition: background 0.18s var(--ease), transform 0.18s var(--ease);
}
.event__option:hover {
  background: var(--surface-2);
  transform: translateX(3px);
}
.event__option span {
  color: var(--brass);
  margin-right: 0.4rem;
}
.event__effects {
  list-style: none;
  margin: 0.6rem 0 0;
  padding: 0;
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem 1rem;
  font-weight: 700;
  font-size: var(--step--1);
}
.event__result {
  margin: 0.75rem 0 0;
  font-style: italic;
}
.envelopes {
  margin-top: 1.5rem;
}
.envelopes__title {
  margin: 0;
  font-size: var(--step-2);
  font-weight: 500;
}
.envelopes__intro {
  margin: 0.4rem 0 0.75rem;
  line-height: 1.55;
}
.envelopes__warn {
  margin: 0 0 0.75rem;
  font-weight: 700;
}
.envelopes__list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 0.5rem;
}
.envelope {
  display: grid;
  grid-template-columns: auto 1fr auto;
  gap: 0.6rem;
  align-items: center;
  padding: 0.6rem 0.75rem;
  background: var(--surface);
  border-radius: 10px;
}
.envelope__icon {
  color: var(--brass);
}
.envelope__label {
  display: grid;
  line-height: 1.25;
}
.envelope__label small {
  color: var(--paper-dim);
}
.envelope__ctrl {
  display: flex;
  align-items: center;
  gap: 0.15rem;
}
.envelope__input {
  width: 4.5rem;
  min-height: 36px;
  text-align: center;
  color: var(--paper);
  background: rgba(20, 23, 49, 0.7);
  border: 1px solid rgba(233, 226, 207, 0.2);
  border-radius: 8px;
  font: 700 1rem var(--sans);
}
.envelopes__left {
  margin: 0.75rem 0 0;
  font-size: var(--step-1);
}
@media (max-width: 380px) {
  .envelope {
    grid-template-columns: auto 1fr;
  }
  .envelope__ctrl {
    grid-column: 1 / -1;
    justify-content: flex-end;
  }
}
</style>
