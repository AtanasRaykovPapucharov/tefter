<script setup>
/** The reader's profile: name, badge, totals across games and the history. */
import { computed, ref } from 'vue'
import { useChartJs, axis } from 'src/composables/useChartJs'
import { C } from 'src/composables/chartTheme'
import { useQuasar } from 'quasar'
import { useGameStore } from 'src/stores/game'
import { useLocalized } from 'src/composables/useLocalized'
import { ENDINGS } from 'src/story'
import { STAMPS } from 'src/story/stamps'
import Portrait from 'components/Portrait.vue'
import { wallets } from 'src/composables/useAccounts'

const game = useGameStore()
const $q = useQuasar()
const { t, tx, n, money, locale } = useLocalized()

const AVATARS = ['auto_stories', 'savings', 'rocket_launch', 'psychology', 'local_florist', 'sailing', 'nightlight', 'coffee']
const ENDING_ICON = { owner: 'key', cafe: 'coffee', thrive: 'local_florist', survive: 'balance', sold: 'handshake', close: 'door_front' }
const GOOD = ['owner', 'cafe', 'thrive']

const name = computed({ get: () => game.profile.name, set: (v) => game.saveProfile({ name: String(v || '').slice(0, 30) }) })
const history = computed(() => game.history)
const best = computed(() => (history.value.length ? Math.max(...history.value.map((h) => h.netWorth)) : 0))
const avgKnowledge = computed(() => (history.value.length ? Math.round(history.value.reduce((s, h) => s + h.knowledge, 0) / history.value.length) : 0))
const avgFirst = computed(() => (history.value.length ? Math.round(history.value.reduce((s, h) => s + h.firstTry, 0) / history.value.length) : 0))
const date = (iso) => new Intl.DateTimeFormat(locale.value, { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(iso))

// Chart.js: net worth across games, oldest → newest, each point coloured by its ending
const sparkCanvas = ref(null)
const ordered = computed(() => [...history.value].reverse())
useChartJs(
  sparkCanvas,
  () => ({
    type: 'line',
    data: {
      labels: ordered.value.map((h) => date(h.date)),
      datasets: [{
        data: ordered.value.map((h) => h.netWorth),
        borderColor: C.brass,
        backgroundColor: 'rgba(201,162,76,.12)',
        fill: true,
        tension: 0.3,
        pointRadius: 5,
        pointHoverRadius: 7,
        pointBackgroundColor: ordered.value.map((h) => (GOOD.includes(h.ending) ? C.gain : h.ending === 'close' ? C.loss : C.brass)),
        pointBorderColor: '#141731',
      }],
    },
    options: {
      plugins: {
        legend: { display: false },
        tooltip: { callbacks: { label: (i) => ` ${t(`ending.${ordered.value[i.dataIndex].ending}`)}: ${money(i.raw)}` } },
      },
      scales: { x: axis({ ticks: { color: C.dim, maxTicksLimit: 5 } }), y: axis({ ticks: { color: C.dim, maxTicksLimit: 4, callback: (v) => money(v) } }) },
    },
  }),
  () => [history.value, locale.value],
)

// Practice trading (Key App's DailyPNL idea): results across both accounts
const trades = computed(() =>
  [...wallets.crypto.value.history, ...wallets.stocks.value.history].filter((h) => h.side === 'sell' && h.pnl != null).sort((a, b) => a.time - b.time),
)
const tradeStats = computed(() => {
  const list = trades.value
  const wins = list.filter((h) => h.pnl > 0).length
  return {
    count: list.length,
    winRate: list.length ? Math.round((wins / list.length) * 100) : 0,
    total: list.reduce((s, h) => s + h.pnl, 0),
    best: list.length ? Math.max(...list.map((h) => h.pnl)) : 0,
    worst: list.length ? Math.min(...list.map((h) => h.pnl)) : 0,
  }
})
const journal = computed(() =>
  [...wallets.crypto.value.history, ...wallets.stocks.value.history].filter((h) => h.why).sort((a, b) => b.time - a.time).slice(0, 5),
)
const usd = (v) => `${v < 0 ? '−' : ''}${n(Math.abs(v), { maximumFractionDigits: 2, minimumFractionDigits: 2 })} $`
const pnlCanvas = ref(null)
useChartJs(
  pnlCanvas,
  () => {
    let sum = 0
    const pts = trades.value.map((h) => (sum += h.pnl))
    return {
      type: 'line',
      data: {
        labels: pts.map((_, i) => i + 1),
        datasets: [{ data: pts.map((v) => Math.round(v * 100) / 100), borderColor: sum >= 0 ? C.gain : C.loss, backgroundColor: sum >= 0 ? 'rgba(108,191,148,.12)' : 'rgba(216,112,95,.12)', fill: true, tension: 0.25, pointRadius: 3 }],
      },
      options: {
        plugins: { legend: { display: false }, tooltip: { callbacks: { title: (i) => `${t('profile.trade')} ${i[0].label}`, label: (i) => ` ${usd(i.raw)}` } } },
        scales: { x: axis({ ticks: { color: C.dim, maxTicksLimit: 6 } }), y: axis({ ticks: { color: C.dim, maxTicksLimit: 4, callback: (v) => usd(v) } }) },
      },
    }
  },
  () => [trades.value.length],
)

function clearAll() {
  $q.dialog({
    title: t('profile.clear'),
    message: t('profile.clearConfirm'),
    dark: true,
    cancel: { label: t('reset.cancel'), flat: true, color: 'secondary' },
    ok: { label: t('profile.clear'), color: 'negative' },
  }).onOk(() => game.clearHistory())
}
</script>

<template>
  <q-page class="profile">
    <div class="profile__inner">
      <section class="card hero">
        <div class="hero__badge" aria-hidden="true">
          <q-icon :name="game.profile.avatar" size="40px" />
        </div>
        <div class="hero__body">
          <q-input v-model="name" dark borderless dense :placeholder="t('profile.namePlaceholder')" :aria-label="t('profile.name')" class="hero__name serif" maxlength="30" />
          <div class="hero__avatars" role="radiogroup" :aria-label="t('profile.avatar')">
            <button
              v-for="a in AVATARS"
              :key="a"
              type="button"
              role="radio"
              :aria-checked="game.profile.avatar === a"
              class="hero__avatar"
              :class="{ 'hero__avatar--on': game.profile.avatar === a }"
              @click="game.saveProfile({ avatar: a })"
            >
              <q-icon :name="a" size="20px" />
            </button>
          </div>
        </div>
      </section>

      <dl class="stats tabular">
        <div><dt>{{ t('profile.games') }}</dt><dd>{{ game.profile.played || 0 }}</dd></div>
        <div><dt>{{ t('profile.finished') }}</dt><dd>{{ history.length }}</dd></div>
        <div><dt>{{ t('profile.best') }}</dt><dd>{{ money(best) }}</dd></div>
        <div><dt>{{ t('profile.avgKnowledge') }}</dt><dd>{{ avgKnowledge }}</dd></div>
        <div><dt>{{ t('profile.firstTry') }}</dt><dd>{{ avgFirst }}%</dd></div>
        <div><dt>{{ t('ending.found', { n: game.endingsSeen.length, total: ENDINGS.length }).split(':')[0] }}</dt><dd>{{ game.endingsSeen.length }} / {{ ENDINGS.length }}</dd></div>
        <div><dt>{{ t('stamps.title') }}</dt><dd>{{ game.stampsEarned.length }} / {{ STAMPS.length }}</dd></div>
        <div class="stats__about">
          <q-btn flat dense no-caps color="primary" icon="history_edu" :label="t('nav.about')" to="/about" class="stats__link" />
        </div>
      </dl>

      <section v-if="game.started && !game.ending" class="card current">
        <h2 class="card__title serif">{{ t('profile.current') }}</h2>
        <div class="current__row">
          <Portrait who="nella" :size="44" />
          <div>
            <p class="current__chapter">{{ t('chapter.label', { n: game.chapter?.number }) }}: {{ tx(game.chapter?.title) }}</p>
            <p class="current__meta tabular">{{ t('ledger.netWorth') }}: <strong>{{ money(game.netWorth) }}</strong></p>
            <p class="current__meta">{{ t(`level.${game.difficulty}`) }}</p>
          </div>
        </div>
      </section>

      <section class="card">
        <h2 class="card__title serif">{{ t('profile.trading') }}</h2>
        <p v-if="!tradeStats.count" class="muted">{{ t('profile.noTrades') }}</p>
        <template v-else>
          <dl class="stats tabular">
            <div><dt>{{ t('profile.trades') }}</dt><dd>{{ tradeStats.count }}</dd></div>
            <div><dt>{{ t('profile.winRate') }}</dt><dd>{{ tradeStats.winRate }}%</dd></div>
            <div><dt>{{ t('profile.totalPnl') }}</dt><dd :class="tradeStats.total >= 0 ? 'gain' : 'loss'">{{ usd(tradeStats.total) }}</dd></div>
            <div><dt>{{ t('profile.bestWorst') }}</dt><dd class="small-dd"><span class="gain">{{ usd(tradeStats.best) }}</span> / <span class="loss">{{ usd(tradeStats.worst) }}</span></dd></div>
          </dl>
          <div class="spark"><canvas ref="pnlCanvas" role="img" :aria-label="t('profile.totalPnl')" /></div>
        </template>
        <template v-if="journal.length">
          <h3 class="card__sub serif">{{ t('profile.journal') }}</h3>
          <ul class="journal">
            <li v-for="(j, i) in journal" :key="i">
              <span class="tag">{{ t(`trader.${j.side}`) }} {{ j.coin }}</span>
              <em>„{{ j.why }}“</em>
              <small v-if="j.pnl != null" :class="j.pnl >= 0 ? 'gain' : 'loss'">{{ usd(j.pnl) }}</small>
            </li>
          </ul>
        </template>
      </section>

      <section class="card">
        <h2 class="card__title serif">{{ t('profile.history') }}</h2>
        <div v-if="history.length > 1" class="spark"><canvas ref="sparkCanvas" role="img" :aria-label="t('profile.worth')" /></div>
        <p v-if="!history.length" class="muted">{{ t('profile.empty') }}</p>
        <ol v-else class="games">
          <li v-for="(h, i) in history" :key="i" class="game" :class="GOOD.includes(h.ending) ? 'game--good' : h.ending === 'close' ? 'game--bad' : ''">
            <q-icon :name="ENDING_ICON[h.ending]" size="22px" class="game__icon" />
            <div class="game__body">
              <strong>{{ t(`ending.${h.ending}`) }}</strong>
              <small>{{ date(h.date) }}</small>
              <span class="game__tags">
                <span class="tag">{{ t(`level.${h.level}`) }}</span>
                <span v-if="h.route" class="tag">{{ t(`contents.${h.route}`) }}</span>
              </span>
            </div>
            <div class="game__nums tabular">
              <strong>{{ money(h.netWorth) }}</strong>
              <small>{{ t('profile.knowledge') }}: {{ h.knowledge }}</small>
              <small>{{ t('profile.firstTry') }}: {{ h.firstTry }}%</small>
            </div>
          </li>
        </ol>
        <q-btn v-if="history.length" flat no-caps color="negative" icon="delete_outline" :label="t('profile.clear')" class="q-mt-sm" @click="clearAll" />
      </section>
    </div>
  </q-page>
</template>

<style scoped>
.profile {
  padding: 1.25rem 1rem 6rem;
}
.profile__inner {
  max-width: 40rem;
  margin: 0 auto;
  display: grid;
  gap: 1rem;
}
.card {
  padding: 1rem;
  border-radius: 16px;
  background: var(--surface);
}
.card__title {
  margin: 0 0 0.6rem;
  font-size: var(--step-1);
  font-weight: 500;
}
.hero {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 1rem;
  align-items: center;
  background: linear-gradient(140deg, #262b63, var(--cover));
}
.hero__badge {
  display: grid;
  place-items: center;
  width: 72px;
  height: 72px;
  border-radius: 50%;
  background: radial-gradient(circle at 35% 30%, #f1d48a, var(--brass) 55%, #8f6d26);
  color: var(--night);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.35);
}
.hero__name :deep(input) {
  font-size: var(--step-2);
  font-family: var(--serif);
  color: var(--paper);
}
.hero__avatars {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
  margin-top: 0.35rem;
}
.hero__avatar {
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  border: 1px solid rgba(233, 226, 207, 0.2);
  background: transparent;
  color: var(--paper-dim);
  cursor: pointer;
}
.hero__avatar--on {
  border-color: var(--brass);
  background: var(--brass-soft);
  color: var(--brass);
}
.stats {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(9rem, 1fr));
  gap: 0.6rem;
  margin: 0;
}
.stats div {
  padding: 0.7rem 0.8rem;
  border-radius: 12px;
  background: var(--surface);
}
.stats dt {
  font-size: var(--step--1);
  color: var(--paper-dim);
}
.stats dd {
  margin: 0.2rem 0 0;
  font-size: var(--step-1);
  font-weight: 700;
  color: var(--brass);
}
.stats .stats__about {
  /* just the link (icon + label), not a tile */
  display: flex;
  align-items: center;
  justify-content: center;
  background: transparent;
}
.current__row {
  display: flex;
  gap: 0.75rem;
  align-items: center;
}
.current__chapter,
.current__meta {
  margin: 0;
}
.current__meta {
  color: var(--paper-dim);
  font-size: var(--step--1);
}
.spark {
  position: relative;
  height: 160px;
  margin-bottom: 0.75rem;
}
.games {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 0.5rem;
}
.game {
  display: grid;
  grid-template-columns: auto 1fr auto;
  gap: 0.75rem;
  align-items: center;
  padding: 0.65rem 0.75rem;
  border-radius: 12px;
  background: rgba(20, 23, 49, 0.55);
  border-left: 3px solid var(--brass);
}
.game--good {
  border-left-color: var(--ink-gain);
}
.game--bad {
  border-left-color: var(--ink-loss);
}
.game__icon {
  color: var(--brass);
}
.game__body,
.game__nums {
  display: grid;
  line-height: 1.3;
}
.game__nums {
  text-align: right;
}
.game small {
  color: var(--paper-dim);
  font-size: 0.78rem;
}
.game__tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem;
  margin-top: 0.2rem;
}
.tag {
  padding: 0.05rem 0.45rem;
  border-radius: 999px;
  font-size: 0.72rem;
  background: rgba(233, 226, 207, 0.08);
  color: var(--paper-dim);
}
.card__sub { margin: 1rem 0 0.4rem; font-size: var(--step-0); font-weight: 500; color: var(--paper-dim); }
.small-dd { font-size: 0.85rem !important; }
.journal { list-style: none; margin: 0; padding: 0; display: grid; gap: 0.35rem; font-size: 0.85rem; }
.journal li { display: flex; flex-wrap: wrap; gap: 0.4rem; align-items: baseline; }
.journal em { color: var(--paper); }
.muted {
  color: var(--paper-dim);
}
</style>
