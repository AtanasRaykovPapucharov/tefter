<script setup>
/**
 * The Ledger: Nella's balance sheet and every money entry, newest first.
 * Gains in green ink, losses in rust; totals double-underlined like a
 * real account book.
 */
import { computed } from 'vue'
import { useGameStore } from 'src/stores/game'
import { useLocalized } from 'src/composables/useLocalized'
import { chapterById } from 'src/story'
import Portrait from 'components/Portrait.vue'

defineEmits(['close'])
defineProps({ closable: { type: Boolean, default: false } })

const game = useGameStore()
const { t, tx, money } = useLocalized()

const rows = computed(() => [
  { key: 'cash', label: t('ledger.cash'), value: game.cash },
  { key: 'savings', label: t('ledger.savings'), value: game.savings },
  { key: 'invested', label: t('ledger.invested'), value: game.invested },
  // shares appear once Nella has ever owned any
  ...(game.stocks || game.ledger.some((e) => e.changes?.some((c) => c.account === 'stocks'))
    ? [{ key: 'stocks', label: t('ledger.stocks'), value: game.stocks }]
    : []),
  ...(game.crypto ? [{ key: 'crypto', label: t('ledger.crypto'), value: game.crypto }] : []),
  ...(game.debt > 0 ? [{ key: 'debt', label: t('ledger.debt'), value: -game.debt }] : []),
])
const shopRows = computed(() => [
  { key: 'customers', value: Math.round(game.shop.customers), max: 250 },
  { key: 'basket', value: game.shop.basket, max: 40, money: true },
  { key: 'stock', value: Math.round(game.shop.stock), max: 100, pct: true },
  { key: 'reputation', value: Math.round(game.shop.reputation), max: 100 },
])
// People appear once Nella has met them
const MET = { odile: 'ch4-start', teo: 'ch2-friend', quill: 'ch1-offer', juno: 'ch6-bait' }
const people = computed(() =>
  Object.entries(MET)
    .filter(([, passage]) => game.visited.includes(passage))
    .map(([who]) => ({ who, value: game.trust?.[who] || 0 })),
)
const entries = computed(() => [...game.ledger].reverse())
const KNOWLEDGE_MAX = 20
const knowledgePct = computed(() => Math.min(100, (game.knowledge / KNOWLEDGE_MAX) * 100))
</script>

<template>
  <section class="ledger ledger-paper" :aria-label="t('ledger.title')">
    <header class="ledger__head">
      <h2 class="ledger__title serif">{{ t('ledger.title') }}</h2>
      <q-btn
        v-if="closable"
        flat
        round
        dense
        icon="close"
        color="secondary"
        :aria-label="t('nav.close')"
        @click="$emit('close')"
      />
    </header>

    <table class="ledger__balance tabular">
      <tbody>
        <tr v-for="r in rows" :key="r.key">
          <th scope="row">{{ r.label }}</th>
          <td :class="{ loss: r.value < 0 }">{{ money(r.value) }}</td>
        </tr>
        <tr class="ledger__total">
          <th scope="row">{{ t('ledger.netWorth') }}</th>
          <td>{{ money(game.netWorth) }}</td>
        </tr>
        <tr v-if="game.paper" class="ledger__paper">
          <th scope="row">
            {{ t('ledger.paper') }}<span class="ledger__note">{{ t('ledger.paperNote') }}</span>
          </th>
          <td>{{ money(game.paper) }}</td>
        </tr>
      </tbody>
    </table>

    <div class="ledger__knowledge">
      <span>{{ t('ledger.knowledge') }}</span>
      <div
        class="ledger__meter"
        role="meter"
        :aria-valuenow="game.knowledge"
        aria-valuemin="0"
        :aria-valuemax="KNOWLEDGE_MAX"
        :aria-label="t('ledger.knowledge')"
      >
        <div class="ledger__meter-fill" :style="{ width: `${knowledgePct}%` }" />
      </div>
      <strong class="tabular">{{ game.knowledge }}</strong>
    </div>

    <h3 class="ledger__sub">{{ t('shop.title') }}</h3>
    <ul class="ledger__shop">
      <li v-for="r in shopRows" :key="r.key">
        <span>{{ t(`shop.${r.key}`) }}</span>
        <span class="ledger__meter" aria-hidden="true"><span class="ledger__meter-fill" :style="{ width: `${Math.min(100, (r.value / r.max) * 100)}%` }" /></span>
        <strong class="tabular">{{ r.money ? money(r.value) : r.pct ? `${r.value}%` : r.value }}</strong>
      </li>
    </ul>

    <template v-if="people.length">
      <h3 class="ledger__sub">{{ t('people.title') }}</h3>
      <ul class="ledger__people">
        <li v-for="p in people" :key="p.who">
          <span class="ledger__person"><Portrait :who="p.who" :size="28" /> {{ t(`people.${p.who}`) }}</span>
          <span class="ledger__trust" :aria-label="`${t(`people.${p.who}`)}: ${p.value}`">
            <q-icon
              v-for="i in 3"
              :key="i"
              size="16px"
              :name="p.value >= i ? 'favorite' : p.value <= -i ? 'heart_broken' : 'favorite_border'"
              :class="p.value <= -i ? 'loss' : p.value >= i ? 'gain' : ''"
            />
          </span>
        </li>
      </ul>
    </template>

    <h3 class="ledger__sub">{{ t('ledger.entries') }}</h3>
    <p v-if="!entries.length" class="ledger__empty">{{ t('ledger.empty') }}</p>
    <ol v-else class="ledger__entries">
      <li v-for="(e, i) in entries" :key="i" class="ledger__entry">
        <span class="ledger__ch tabular">{{ chapterById(e.chapterId)?.number ?? '' }}</span>
        <span class="ledger__text">{{ tx(e.text) }}</span>
        <span class="ledger__amounts tabular">
          <span v-for="c in e.changes" :key="c.account" class="ledger__amount" :class="c.amount >= 0 ? 'gain' : 'loss'">
            {{ money(c.amount, { sign: true }) }}
            <small v-if="e.changes.length > 1 || c.account !== 'cash'">{{ t(`ledger.${c.account}`) }}</small>
          </span>
        </span>
      </li>
    </ol>
  </section>
</template>

<style scoped>
.ledger {
  /* a floating sheet of the ledger, only as tall as what's written in it */
  --pad: 1rem;
  padding: 0.5rem var(--pad) 1.25rem calc(2.25rem + 0.75rem);
  border-radius: var(--radius-m);
  box-shadow: 0 18px 40px rgba(4, 6, 20, 0.35);
}
.ledger__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: calc(var(--line) * 2);
}
.ledger__title {
  margin: 0;
  font-size: var(--step-2);
  font-weight: 500;
  line-height: var(--line);
  color: var(--brass);
}
.ledger__balance {
  width: 100%;
  table-layout: fixed; /* the table never grows wider than the panel */
  border-collapse: collapse;
  font-size: var(--step-0);
}
.ledger__balance th,
.ledger__balance td {
  height: var(--line); /* a minimum in tables: rows grow if a label wraps */
  padding: 0;
  font-weight: 400;
  text-align: left;
}
.ledger__balance th {
  width: 58%;
  padding-right: 0.4rem;
  overflow-wrap: anywhere;
}
.ledger__balance td {
  text-align: right;
  white-space: nowrap;
}
.ledger__total th,
.ledger__total td {
  font-weight: 700;
  color: var(--brass);
}
.ledger__total td {
  /* the accountant's double underline */
  border-bottom: 3px double var(--brass);
}
.ledger__paper th,
.ledger__paper td {
  color: var(--paper-dim);
  font-style: italic;
}
.ledger__note {
  margin-left: 0.4rem;
  font-size: 0.75rem;
}
.ledger__knowledge {
  display: grid;
  grid-template-columns: auto minmax(2rem, 1fr) auto;
  align-items: center;
  gap: 0.6rem;
  height: calc(var(--line) * 2);
}
.ledger__meter {
  height: 6px;
  background: rgba(233, 226, 207, 0.12);
  border-radius: 3px;
  overflow: hidden;
}
.ledger__meter-fill {
  height: 100%;
  background: var(--brass);
  transition: width 0.6s ease;
}
.ledger__shop,
.ledger__people {
  list-style: none;
  margin: 0 0 0.25rem;
  padding: 0;
}
.ledger__shop li {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(2rem, 4.5rem) auto;
  gap: 0.5rem;
  align-items: center;
  min-height: var(--line);
  font-size: var(--step--1);
}
.ledger__shop strong {
  min-width: 3.2rem;
  text-align: right;
}
.ledger__people li {
  display: flex;
  justify-content: space-between;
  align-items: center;
  min-height: calc(var(--line) * 1.4);
  font-size: var(--step--1);
}
.ledger__person {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
}
.ledger__trust {
  display: inline-flex;
  gap: 2px;
  color: var(--paper-dim);
}
.ledger__sub {
  margin: 0;
  font: 500 var(--step-0) / var(--line) var(--serif);
  color: var(--paper-dim);
}
.ledger__empty {
  margin: 0;
  line-height: var(--line);
  color: var(--paper-dim);
  font-size: var(--step--1);
}
.ledger__entries {
  list-style: none;
  margin: 0;
  padding: 0;
}
.ledger__entry {
  display: grid;
  grid-template-columns: 1.25rem 1fr auto;
  gap: 0.5rem;
  align-items: baseline;
  min-height: var(--line);
  line-height: var(--line);
  font-size: var(--step--1);
}
.ledger__ch {
  /* chapter number sits in the red margin, like a handwritten date */
  margin-left: -2.5rem;
  color: var(--ink-loss);
  opacity: 0.8;
  text-align: right;
}
.ledger__amounts {
  display: grid;
  justify-items: end;
}
.ledger__amount {
  font-weight: 700;
  white-space: nowrap;
}
.ledger__amount small {
  margin-left: 0.3rem;
  font-weight: 400;
  font-size: 0.72rem;
  color: var(--paper-dim);
}
</style>
