<script setup>
/** About the game: the book first, how to play, the tools, then the essay and credits. */
import { useRouter } from 'vue-router'
import { useGameStore } from 'src/stores/game'
import { useLocalized } from 'src/composables/useLocalized'
import { openTools } from 'src/composables/useToolsWindow'
import ChapterArt from 'components/ChapterArt.vue'

const router = useRouter()
const game = useGameStore()
const { t } = useLocalized()

// The original essay, unchanged; saved under its Bulgarian title
const PDF_URL = 'downloads/izprashtam-te-s-usmivka.pdf'
const PDF_NAME = 'Изпращам те с усмивка — Атанас Папучаров.pdf'

const TOOLS = [
  { id: 'calc', icon: 'calculate' },
  { id: 'compound', icon: 'auto_graph' },
  { id: 'rmult', icon: 'straighten' },
  { id: 'stop', icon: 'do_not_disturb_on' },
  { id: 'size', icon: 'scale' },
  { id: 'range', icon: 'candlestick_chart' },
  { id: 'analysis', icon: 'fact_check' },
  { id: 'bonds', icon: 'receipt' },
  { id: 'strategy', icon: 'route' },
  { id: 'wallet', icon: 'account_balance_wallet' },
  { id: 'trader', icon: 'currency_exchange' },
]
const facts = () => t('about.bookFacts').split(' · ')

function readPrologue() {
  // never move a game in progress: the prologue is read as a sandbox
  if (!game.started) game.newGame()
  else if (game.chapter?.id !== 'ch0') game.rereadChapter('ch0')
  router.push('/read')
}
</script>

<template>
  <q-page class="about">
    <div class="about__inner">
      <header class="hero">
        <svg class="hero__book" viewBox="0 0 120 150" aria-hidden="true">
          <rect x="16" y="10" width="84" height="126" rx="6" fill="#1f2350" stroke="#c9a24c" stroke-width="2" />
          <rect x="16" y="10" width="10" height="126" rx="3" fill="#181b40" />
          <path d="M38 40h48M38 50h48M38 112h48" stroke="#c9a24c" stroke-opacity=".4" stroke-width="1.5" />
          <rect x="94" y="64" width="18" height="22" rx="3" fill="#c9a24c" />
          <circle cx="40" cy="124" r="13" fill="#c9a24c" />
          <text x="40" y="129" text-anchor="middle" fill="#141731" font-family="Alegreya, Georgia, serif" font-size="13" font-weight="700">€</text>
        </svg>
        <div>
          <p class="kicker">{{ t('about.kicker') }}</p>
          <h1 class="about__title serif">{{ t('about.title') }}</h1>
        </div>
      </header>

      <section class="card">
        <h2 class="card__title serif">{{ t('about.bookTitle') }}</h2>
        <p class="card__text">{{ t('about.bookText') }}</p>
        <ul class="facts">
          <li v-for="f in facts()" :key="f">{{ f }}</li>
        </ul>
      </section>

      <section class="card">
        <h2 class="card__title serif">{{ t('about.playTitle') }}</h2>
        <ol class="steps">
          <li v-for="i in 5" :key="i">{{ t(`about.play${i}`) }}</li>
        </ol>
      </section>

      <section class="card">
        <h2 class="card__title serif">{{ t('about.toolsTitle') }}</h2>
        <p class="card__text">{{ t('about.toolsIntro') }}</p>
        <ul class="tools">
          <li v-for="tool in TOOLS" :key="tool.id" class="tool">
            <span class="tool__icon"><q-icon :name="tool.icon" size="22px" /></span>
            <div class="tool__body">
              <h3 class="tool__name">{{ t(`tools.${tool.id}`) }}</h3>
              <p class="tool__what">{{ t(`about.tool.${tool.id}.what`) }}</p>
              <p class="tool__when"><strong>{{ t('about.when') }}</strong> {{ t(`about.tool.${tool.id}.when`) }}</p>
            </div>
            <q-btn flat dense no-caps color="primary" :label="t('about.open')" icon-right="open_in_new" class="tool__open" @click="openTools(tool.id)" />
          </li>
        </ul>
      </section>

      <section class="card essay">
        <ChapterArt id="ch0" />
        <p class="kicker">{{ t('about.essayTitle') }}</p>
        <h2 class="essay__name serif">{{ t('about.storyName') }}</h2>
        <p class="essay__meta">{{ t('about.storyMeta') }}</p>
        <p class="card__text">{{ t('about.storyText') }}</p>
        <div class="essay__actions">
          <q-btn unelevated color="primary" text-color="dark" icon="download" :label="t('about.download')" :href="PDF_URL" :download="PDF_NAME" type="a" class="story__btn" />
          <q-btn flat no-caps color="primary" icon="auto_stories" :label="t('about.readPrologue')" @click="readPrologue" />
        </div>
      </section>

      <section class="card small">
        <p class="kicker">{{ t('about.authorTitle') }}</p>
        <p class="card__text"><strong>{{ t('about.author') }}</strong> — {{ t('about.authorText') }}</p>
        <p class="kicker q-mt-md">{{ t('about.creditsTitle') }}</p>
        <ul class="credits">
          <li v-for="i in 4" :key="i">{{ t(`about.credit${i}`) }}</li>
        </ul>
      </section>

      <p class="about__rights">{{ t('about.rights') }}</p>
    </div>
  </q-page>
</template>

<style scoped>
.about { padding: 1.25rem 1rem 6rem; }
.about__inner { max-width: 42rem; margin: 0 auto; display: grid; grid-template-columns: minmax(0, 1fr); gap: 1rem; }
/* long button labels wrap instead of stretching the page (large system fonts) */
.about :deep(.q-btn__content) { flex-wrap: nowrap; white-space: normal; text-align: left; }
.hero { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 1rem; align-items: center; }
.hero__book { width: 72px; filter: drop-shadow(0 10px 18px rgba(0, 0, 0, 0.4)); }
.kicker { margin: 0; color: var(--brass); font-size: var(--step--1); font-weight: 700; }
.about__title { margin: 0.1rem 0 0; font-size: var(--step-3); font-weight: 500; line-height: 1.1; }
.card { padding: 1.1rem; border-radius: 16px; background: var(--surface); }
.card__title { margin: 0 0 0.5rem; font-size: var(--step-1); font-weight: 500; }
.card__text { margin: 0.4rem 0 0; line-height: 1.6; }
.facts { list-style: none; margin: 0.8rem 0 0; padding: 0; display: flex; flex-wrap: wrap; gap: 0.4rem; }
.facts li { padding: 0.15rem 0.6rem; border-radius: 999px; background: var(--brass-soft); color: var(--brass); font-size: 0.8rem; }
.steps { margin: 0; padding-left: 1.3rem; display: grid; gap: 0.5rem; line-height: 1.55; }
.steps li::marker { color: var(--brass); font-weight: 700; }
.tools { list-style: none; margin: 0.9rem 0 0; padding: 0; display: grid; gap: 0.6rem; }
.tool { display: grid; grid-template-columns: auto 1fr; grid-template-rows: auto auto; column-gap: 0.75rem; padding: 0.75rem; border-radius: 12px; background: rgba(20, 23, 49, 0.55); }
.tool__icon { grid-row: span 2; display: grid; place-items: center; width: 40px; height: 40px; border-radius: 50%; background: var(--brass-soft); color: var(--brass); }
.tool__name { margin: 0; font: 700 var(--step-0) var(--sans); }
.tool__what { margin: 0.2rem 0 0; line-height: 1.5; font-size: 0.92rem; }
.tool__when { margin: 0.3rem 0 0; line-height: 1.45; font-size: 0.85rem; color: var(--paper-dim); }
.tool__when strong { color: var(--info, #8fb3e8); font-weight: 700; }
.tool__open { grid-column: 2; justify-self: start; margin-top: 0.3rem; }
.essay { border: 1px solid rgba(201, 162, 76, 0.3); }
.essay__name { margin: 0.15rem 0 0; font-size: var(--step-2); font-weight: 500; font-style: italic; }
.essay__meta { margin: 0.2rem 0 0; color: var(--paper-dim); font-size: var(--step--1); }
.essay__actions { display: flex; flex-wrap: wrap; gap: 0.6rem; align-items: center; margin-top: 1rem; }
.story__btn { min-height: 48px; font-weight: 700; }
.small .card__text { font-size: 0.92rem; }
.credits { margin: 0.4rem 0 0; padding-left: 1.1rem; line-height: 1.6; font-size: var(--step--1); }
.about__rights { margin: 0; text-align: center; font-size: var(--step--1); color: var(--paper-dim); }
</style>
