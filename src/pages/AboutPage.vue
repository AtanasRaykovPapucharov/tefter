<script setup>
/** About the creators — with the original story to download. */
import { useRouter } from 'vue-router'
import { useGameStore } from 'src/stores/game'
import { useLocalized } from 'src/composables/useLocalized'
import ChapterArt from 'components/ChapterArt.vue'
import Portrait from 'components/Portrait.vue'

const router = useRouter()
const game = useGameStore()
const { t } = useLocalized()

// The original PDF, unchanged; saved under its Bulgarian title
const PDF_URL = 'downloads/izprashtam-te-s-usmivka.pdf'
const PDF_NAME = 'Изпращам те с усмивка — Атанас Папучаров.pdf'

function readPrologue() {
  if (!game.started) game.newGame()
  else game.startChapter('ch0')
  router.push('/read')
}
</script>

<template>
  <q-page class="about">
    <div class="about__inner">
      <h1 class="about__title serif">{{ t('about.title') }}</h1>

      <section class="card author">
        <div class="author__seal" aria-hidden="true"><q-icon name="history_edu" size="38px" /></div>
        <div>
          <p class="card__kicker">{{ t('about.authorTitle') }}</p>
          <h2 class="author__name serif">{{ t('about.author') }}</h2>
          <p class="card__text">{{ t('about.authorText') }}</p>
        </div>
      </section>

      <section class="card story">
        <ChapterArt id="ch0" />
        <p class="card__kicker">{{ t('about.storyTitle') }}</p>
        <h2 class="story__name serif">{{ t('about.storyName') }}</h2>
        <p class="story__meta">{{ t('about.storyMeta') }}</p>
        <p class="card__text">{{ t('about.storyText') }}</p>
        <div class="story__actions">
          <q-btn
            unelevated
            color="primary"
            text-color="dark"
            icon="download"
            :label="t('about.download')"
            :href="PDF_URL"
            :download="PDF_NAME"
            type="a"
            class="story__btn"
          />
          <q-btn flat no-caps color="primary" icon="auto_stories" :label="t('about.readPrologue')" @click="readPrologue" />
        </div>
        <div class="story__leon">
          <Portrait who="leon" :size="44" />
          <span class="serif">{{ t('about.leonQuote') }}</span>
        </div>
      </section>

      <section class="card">
        <p class="card__kicker">{{ t('about.bookTitle') }}</p>
        <p class="card__text">{{ t('about.bookText') }}</p>
      </section>

      <section class="card">
        <p class="card__kicker">{{ t('about.creditsTitle') }}</p>
        <ul class="credits">
          <li>{{ t('about.credit1') }}</li>
          <li>{{ t('about.credit2') }}</li>
          <li>{{ t('about.credit3') }}</li>
        </ul>
      </section>

      <p class="about__rights">{{ t('about.rights') }}</p>
    </div>
  </q-page>
</template>

<style scoped>
.about {
  padding: 1.25rem 1rem 6rem;
}
.about__inner {
  max-width: 40rem;
  margin: 0 auto;
  display: grid;
  gap: 1rem;
}
.about__title {
  margin: 0;
  font-size: var(--step-3);
  font-weight: 500;
}
.card {
  padding: 1.1rem;
  border-radius: 16px;
  background: var(--cover);
}
.card__kicker {
  margin: 0;
  color: var(--brass);
  font-size: var(--step--1);
  font-weight: 700;
}
.card__text {
  margin: 0.5rem 0 0;
  line-height: 1.6;
}
.author {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 1rem;
  align-items: start;
  background: linear-gradient(140deg, #262b63, var(--cover));
}
.author__seal {
  display: grid;
  place-items: center;
  width: 68px;
  height: 68px;
  border-radius: 50%;
  background: radial-gradient(circle at 35% 30%, #f1d48a, var(--brass) 55%, #8f6d26);
  color: var(--night);
}
.author__name {
  margin: 0.15rem 0 0;
  font-size: var(--step-2);
  font-weight: 500;
}
.story {
  border: 1px solid rgba(201, 162, 76, 0.3);
}
.story__name {
  margin: 0.15rem 0 0;
  font-size: var(--step-2);
  font-weight: 500;
  font-style: italic;
}
.story__meta {
  margin: 0.2rem 0 0;
  color: var(--paper-dim);
  font-size: var(--step--1);
}
.story__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.6rem;
  align-items: center;
  margin-top: 1rem;
}
.story__btn {
  min-height: 48px;
  font-weight: 700;
}
.story__leon {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  margin-top: 1rem;
  color: var(--paper-dim);
  font-style: italic;
}
.credits {
  margin: 0.5rem 0 0;
  padding-left: 1.1rem;
  line-height: 1.6;
  font-size: var(--step--1);
}
.about__rights {
  margin: 0;
  text-align: center;
  font-size: var(--step--1);
  color: var(--paper-dim);
}
</style>
