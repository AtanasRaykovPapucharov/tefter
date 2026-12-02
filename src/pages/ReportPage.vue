<script setup>
/** A summary for teachers: tasks, tries, lessons and the ending. Printable. */
import { computed } from 'vue'
import { useQuasar } from 'quasar'
import { useGameStore } from 'src/stores/game'
import { useLocalized } from 'src/composables/useLocalized'
import { useStoryText } from 'src/composables/useStoryText'
import { PASSAGES, CHAPTERS } from 'src/story'
import { LESSONS, LESSON_ORDER } from 'src/story/lessons'
import { QUIZ } from 'src/story/quiz'

const game = useGameStore()
const $q = useQuasar()
const { t, tx, money } = useLocalized()
const { st } = useStoryText()

const tasks = computed(() =>
  Object.values(PASSAGES)
    .filter((p) => p.task && game.tasks[p.task.id])
    .map((p) => {
      const s = game.tasks[p.task.id]
      const result = s.solved && s.attempts === 1 ? 'firstTry' : s.solved ? 'later' : 'revealed'
      return { id: p.task.id, prompt: st(p.task.prompt, game.vars?.[p.id] || {}), attempts: s.attempts, result }
    }),
)
const counts = computed(() => ({
  firstTry: tasks.value.filter((x) => x.result === 'firstTry').length,
  later: tasks.value.filter((x) => x.result === 'later').length,
  revealed: tasks.value.filter((x) => x.result === 'revealed').length,
}))
const chapters = computed(() => CHAPTERS.filter((c) => game.finishedChapters.includes(c.id)))

function asText() {
  const lines = [
    `${t('report.title')} — ${t('app.title')}`,
    `${t('report.player')}: ${t(`level.${game.difficulty}`)}`,
    `${t('report.chapters')}: ${chapters.value.map((c) => `${c.number}. ${tx(c.title)}`).join('; ')}`,
    `${t('report.tasks')}: ${counts.value.firstTry} ${t('report.firstTry')}, ${counts.value.later} ${t('report.later')}, ${counts.value.revealed} ${t('report.revealed')}`,
    ...tasks.value.map((x) => `  - ${x.prompt} (${t('report.attempts')}: ${x.attempts}, ${t(`report.${x.result}`)})`),
    `${t('report.lessons')}: ${game.lessons.length}/${LESSON_ORDER.length} — ${game.lessons.map((l) => tx(LESSONS[l].title)).join(', ')}`,
    ...(game.quiz?.pre || game.quiz?.post ? [`${t('quiz.report')}: ${quizLine.value}`] : []),
    `${t('report.endingLabel')}: ${game.ending ? t(`ending.${game.ending}`) : t('report.noEnding')} (${money(game.netWorth)})`,
  ]
  return lines.join('\n')
}
const quizLine = computed(() => {
  const q = game.quiz || {}
  const f = (x) => (x ? `${x.score} / ${QUIZ.length}` : '—')
  return `${t('quiz.beforeLabel')} ${f(q.pre)}, ${t('quiz.afterLabel')} ${f(q.post)}`
})
const print = () => window.print()

async function copy() {
  try {
    await navigator.clipboard.writeText(asText())
    $q.notify({ type: 'positive', message: t('report.copied') })
  } catch {
    /* clipboard blocked */
  }
}
</script>

<template>
  <q-page class="report">
    <div class="report__inner">
      <h1 class="report__title serif">{{ t('report.title') }}</h1>
      <p class="report__intro">{{ t('report.intro') }}</p>
      <div class="report__actions no-print">
        <q-btn unelevated color="primary" text-color="dark" icon="print" :label="t('report.print')" @click="print" />
        <q-btn flat no-caps color="primary" icon="content_copy" :label="t('report.copy')" @click="copy" />
      </div>

      <dl class="report__facts">
        <div><dt>{{ t('report.player') }}</dt><dd>{{ t(`level.${game.difficulty}`) }}</dd></div>
        <div><dt>{{ t('report.endingLabel') }}</dt><dd>{{ game.ending ? t(`ending.${game.ending}`) : t('report.noEnding') }}</dd></div>
        <div><dt>{{ t('ending.finalWorth') }}</dt><dd class="tabular">{{ money(game.netWorth) }}</dd></div>
        <div><dt>{{ t('report.lessons') }}</dt><dd class="tabular">{{ game.lessons.length }} / {{ LESSON_ORDER.length }}</dd></div>
        <div v-if="game.quiz?.pre || game.quiz?.post">
          <dt>{{ t('quiz.report') }}</dt>
          <dd class="tabular">{{ quizLine }}</dd>
        </div>
      </dl>

      <h2 class="report__sub serif">{{ t('report.chapters') }}</h2>
      <p>{{ chapters.map((c) => `${c.number}. ${tx(c.title)}`).join(' · ') || '—' }}</p>

      <h2 class="report__sub serif">{{ t('report.tasks') }}</h2>
      <p class="tabular">
        {{ counts.firstTry }} {{ t('report.firstTry') }}, {{ counts.later }} {{ t('report.later') }}, {{ counts.revealed }} {{ t('report.revealed') }}
      </p>
      <table class="report__table">
        <thead>
          <tr><th>{{ t('report.task') }}</th><th>{{ t('report.attempts') }}</th><th>{{ t('report.result') }}</th></tr>
        </thead>
        <tbody>
          <tr v-for="x in tasks" :key="x.id">
            <td>{{ x.prompt }}</td>
            <td class="tabular">{{ x.attempts }}</td>
            <td :class="x.result === 'revealed' ? 'loss' : x.result === 'firstTry' ? 'gain' : ''">{{ t(`report.${x.result}`) }}</td>
          </tr>
        </tbody>
      </table>

      <h2 class="report__sub serif">{{ t('report.lessons') }}</h2>
      <p>{{ game.lessons.map((l) => tx(LESSONS[l].title)).join(', ') || '—' }}</p>
    </div>
  </q-page>
</template>

<style scoped>
.report {
  padding: 1.5rem 1.25rem 3rem;
}
.report__inner {
  max-width: 48rem;
  margin: 0 auto;
}
.report__title {
  margin: 0;
  font-size: var(--step-3);
  font-weight: 500;
}
.report__intro {
  color: var(--paper-dim);
}
.report__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  margin: 1rem 0 1.5rem;
}
.report__facts {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(10rem, 1fr));
  gap: 0.75rem;
  margin: 0;
}
.report__facts div {
  padding: 0.75rem;
  border-radius: 10px;
  background: var(--surface);
}
.report__facts dt {
  font-size: var(--step--1);
  color: var(--paper-dim);
}
.report__facts dd {
  margin: 0.2rem 0 0;
  font-weight: 700;
}
.report__sub {
  margin: 1.75rem 0 0.4rem;
  font-size: var(--step-1);
  font-weight: 500;
}
.report__table {
  width: 100%;
  border-collapse: collapse;
  font-size: var(--step--1);
}
.report__table th,
.report__table td {
  padding: 0.5rem;
  text-align: left;
  border-bottom: 1px solid rgba(233, 226, 207, 0.15);
  vertical-align: top;
}
.report__table th {
  color: var(--paper-dim);
  font-weight: 500;
}
@media print {
  .report,
  .report * {
    color: #000 !important;
    background: #fff !important;
  }
  .no-print {
    display: none !important;
  }
}
</style>
