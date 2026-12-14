import { quizScore } from 'src/story/quiz'
import { defineStore } from 'pinia'
import { PASSAGES, FIRST_PASSAGE, STARTING_STATE, chapterById } from 'src/story'
import { EVENTS } from 'src/story/events'
import { earnedStamps } from 'src/story/stamps'
import * as engine from 'src/story/engine'
import { gbh } from 'src/gbh'

/**
 * Game Book Hub: what the parent's report, the endings collection and the
 * certificate are made of. Without a subscription these calls do nothing;
 * a broken hub must never break the book.
 */
const hub = (fn) => {
  try {
    const r = fn()
    if (r && typeof r.catch === 'function') r.catch(() => {})
  } catch {
    /* the book goes on */
  }
}


const SAVE_KEY = 'tefter:save:v2'
// Kept across games
const ENDINGS_KEY = 'tefter:endings'
const STAMPS_KEY = 'tefter:stamps'
const PAGES_KEY = 'tefter:pages'
const HISTORY_KEY = 'tefter:history'
const PROFILE_KEY = 'tefter:profile'

const readObject = (key, fallback) => {
  try {
    const v = JSON.parse(localStorage.getItem(key) || 'null')
    return v && typeof v === 'object' ? { ...fallback, ...v } : { ...fallback }
  } catch {
    return { ...fallback }
  }
}
const DEFAULT_PROFILE = { name: '', avatar: 'auto_stories', played: 0 }

const readList = (key) => {
  try {
    const v = JSON.parse(localStorage.getItem(key) || '[]')
    return Array.isArray(v) ? v : []
  } catch {
    return []
  }
}
const writeList = (key, list) => {
  try {
    localStorage.setItem(key, JSON.stringify(list))
  } catch {
    /* storage unavailable */
  }
}

const freshState = (difficulty = 'normal', seed = 1) => ({
  started: false,
  passageId: FIRST_PASSAGE,
  seed,
  difficulty,
  ...structuredClone(STARTING_STATE),
  flags: {},
  ledger: [],
  tasks: {},
  lessons: [],
  visited: [],
  finishedChapters: [],
  pendingRoll: null, // { passageId, index, result } while the die is on screen (saved: survives a reload)
  pendingMonth: null, // { nextChapterId, report, eventId, step, optionIndex }
  changes: null, // { title, items, entries } shown in the animated change dialog
  ending: null,
  quiz: { pre: null, post: null }, // the seven money questions: { score, answers } before and after the book
  // Re-reading a finished chapter: the real game is kept here and comes back unchanged
  reread: null, // { chapterId, returnTo, saved }
})

// Kept across games, never part of the saved game itself
const NOT_GAME = ['endingsSeen', 'stampsEarned', 'pagesSeen', 'changes', 'history', 'profile']
const gameOnly = (s) => Object.fromEntries(Object.entries(s).filter(([k]) => !NOT_GAME.includes(k)))

/**
 * Replace the whole state. NOT `$patch(object)`: that deep-merges nested
 * objects, so `flags: {}` would keep the previous game's flags, tasks and numbers.
 */
function replaceState(store, next) {
  store.$patch((s) => Object.assign(s, next))
}

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null')
    if (saved && PASSAGES[saved.passageId]) return { ...freshState(), ...saved }
  } catch {
    /* corrupted save → start over */
  }
  return freshState()
}

const persistentLists = () => ({
  endingsSeen: readList(ENDINGS_KEY),
  stampsEarned: readList(STAMPS_KEY),
  pagesSeen: readList(PAGES_KEY),
  history: readList(HISTORY_KEY),
  profile: readObject(PROFILE_KEY, DEFAULT_PROFILE),
})

export const useGameStore = defineStore('game', {
  state: () => ({ ...load(), ...persistentLists() }),

  getters: {
    passage: (s) => PASSAGES[s.passageId],
    chapter() {
      return chapterById(this.passage?.chapterId)
    },
    // NOT named `vars`: that is the state map of all passages' variables
    passageVars: (s) => s.vars?.[s.passageId] || {},
    choices(s) {
      return this.passage ? engine.visibleChoices(this.passage, s) : []
    },
    netWorth: (s) => engine.netWorth(s),
    taskState: (s) => (id) => s.tasks[id] || { solved: false, attempts: 0, revealed: false },
    /** The choice whose die is on screen (looked up again, so it survives a reload). */
    rollChoice: (s) => (s.pendingRoll ? PASSAGES[s.pendingRoll.passageId]?.choices?.[s.pendingRoll.index] || null : null),
    monthEvent: (s) => (s.pendingMonth?.eventId ? EVENTS.find((e) => e.id === s.pendingMonth.eventId) : null),
  },

  actions: {
    save() {
      try {
        localStorage.setItem(SAVE_KEY, JSON.stringify(gameOnly(this.$state)))
      } catch {
        /* storage unavailable */
      }
    },

    /** A new game; `skipPrologue` starts straight at chapter 1 (for readers who know the prologue). */
    newGame(difficulty = this.difficulty || 'normal', { skipPrologue = false } = {}) {
      const seed = 1 + Math.floor(Math.random() * 2 ** 30)
      replaceState(this, { ...freshState(difficulty, seed), started: true, ...persistentLists() })
      this.profile = { ...this.profile, played: (this.profile.played || 0) + 1 }
      this.saveProfile()
      this.enter(skipPrologue ? chapterById('ch1').start : FIRST_PASSAGE)
    },

    /**
     * Read a finished chapter again. Everything that happens there is a
     * sandbox: the real game is saved first and comes back unchanged, so
     * nothing can be bought, sold or won twice.
     */
    rereadChapter(chapterId) {
      const chapter = chapterById(chapterId)
      if (!chapter?.start || !this.started) return
      if (!this.reread) {
        this.reread = { chapterId, returnTo: this.passageId, saved: JSON.parse(JSON.stringify(gameOnly({ ...this.$state, reread: null }))) } // (state is a Proxy: no structuredClone)
      } else this.reread = { ...this.reread, chapterId }
      // nothing pending from the real game may leak into the re-reading
      this.pendingMonth = null
      this.pendingRoll = null
      this.changes = null
      this.ending = null
      this.enter(chapter.start)
    },

    /** Back to the real game, exactly as it was before re-reading. */
    endReread() {
      if (!this.reread) return
      replaceState(this, { ...this.reread.saved, reread: null, changes: null })
      this.save()
    },

    /** Continue after a chapter ends: close the month first (report → event → envelopes). */
    nextChapter() {
      const next = chapterById(engine.nextChapterId(this.$state, this.passage?.end))
      if (!next) return
      if ((this.month || 0) < next.number - 1) {
        const { state, report } = engine.closeMonth(this.$state, next.id)
        this.$patch(state)
        const event = engine.drawEvent(this.$state, EVENTS, engine.rngFrom(engine.hashSeed(this.seed, `month-${report.n}`)))
        if (event && !event.options) this.$patch(engine.applyEvent(this.$state, event, 0, next.id))
        this.pendingMonth = { nextChapterId: next.id, report, eventId: event?.id || null, step: 'report', optionIndex: null }
        this.save()
        return
      }
      this.enter(next.start)
    },

    monthStep(step) {
      if (this.pendingMonth) {
        this.pendingMonth = { ...this.pendingMonth, step }
        this.save()
      }
    },

    chooseEventOption(index) {
      const pm = this.pendingMonth
      const event = this.monthEvent
      if (!pm || !event?.options || pm.optionIndex != null) return
      this.$patch(engine.applyEvent(this.$state, event, index, pm.nextChapterId))
      this.pendingMonth = { ...pm, optionIndex: index }
      this.save()
    },

    allocateMonth(amounts) {
      const pm = this.pendingMonth
      if (!pm) return
      const before = engine.snapshot(this.$state)
      this.$patch(engine.allocate(this.$state, amounts, pm.nextChapterId))
      this.pendingMonth = null
      this.enter(chapterById(pm.nextChapterId).start)
      this.showChanges(before, { bg: 'Пликовете за месеца', en: 'This month’s envelopes' })
    },

    /** Move to a passage: variables, lessons, chapter end, endings and stamps. */
    enter(passageId) {
      const p = PASSAGES[passageId]
      if (!p) return
      const firstTime = !this.visited.includes(passageId)
      this.$patch(engine.enterPassage(this.$state, p))
      this.passageId = passageId
      if (firstTime && !this.reread && chapterById(p.chapterId)?.start === passageId) hub(() => gbh.chapter(p.chapterId))
      // „докъде си стигнал“ в профила в хъба: главата и колко от книгата е зад гърба ти (0–7 → 0–100 %)
      if (!this.reread && chapterById(p.chapterId)?.start === passageId) {
        const ch = chapterById(p.chapterId)
        const pct = Math.round((Math.max(0, ch.number) / 7) * 100)
        const head = (n, w) => (ch.number === 0 ? '' : `${w} ${n}: `)
        hub(() => gbh.status({ label: head(ch.number, 'Глава') + ch.title.bg, label_en: head(ch.number, 'Chapter') + ch.title.en, percent: pct }))
      }
      if (!this.visited.includes(passageId)) this.visited.push(passageId)
      if (!this.pagesSeen.includes(passageId)) {
        this.pagesSeen.push(passageId)
        writeList(PAGES_KEY, this.pagesSeen)
      }
      if (p.lesson && !this.lessons.includes(p.lesson)) this.lessons.push(p.lesson)
      if (p.end && !this.finishedChapters.includes(p.chapterId)) this.finishedChapters.push(p.chapterId)
      if (p.end?.ending && this.reread) this.ending = p.end.ending // re-reading: nothing is recorded
      else if (p.end?.ending) {
        this.ending = p.end.ending
        if (!this.endingsSeen.includes(p.end.ending)) {
          this.endingsSeen.push(p.end.ending)
          writeList(ENDINGS_KEY, this.endingsSeen)
        }
        this.recordGame(p.end.ending)
        const won = earnedStamps(this.$state).filter((id) => !this.stampsEarned.includes(id))
        if (won.length) {
          this.stampsEarned.push(...won)
          writeList(STAMPS_KEY, this.stampsEarned)
        }
      }
      this.save()
    },

    apply(effects) {
      this.$patch(engine.applyEffects(this.$state, engine.resolve(effects, this.passageVars, this.$state) || {}, this.passage?.chapterId))
    },

    /** Show the change dialog if anything that matters changed since `before`. */
    showChanges(before, title) {
      const diff = engine.describeChanges(before, engine.snapshot(this.$state), this.$state)
      this.changes = diff.items.length ? { title, ...diff } : null
    },

    dismissChanges() {
      this.changes = null
    },

    choose(choice) {
      if (choice.disabled) return
      const before = engine.snapshot(this.$state)
      if (choice.effects) this.apply(choice.effects)
      if (choice.roll) {
        // effects are already paid; the roll is saved so a reload can't repeat them
        this.pendingRoll = { passageId: this.passageId, index: choice.index, result: engine.rollDie(choice.roll, this.$state), before }
        this.save()
        return
      }
      this.enter(choice.to)
      this.showChanges(before, choice.text)
    },

    resolveRoll() {
      const pr = this.pendingRoll
      const choice = this.rollChoice
      if (!pr || !choice) {
        this.pendingRoll = null
        return
      }
      const outcome = pr.result.success ? choice.roll.success : choice.roll.fail
      this.pendingRoll = null
      if (outcome?.effects) this.apply(outcome.effects)
      this.enter(outcome?.to || choice.to)
      if (pr.before) this.showChanges(pr.before, choice.roll.label)
    },

    answer(task, raw) {
      const cleared = (t) => Boolean(t && (t.solved || t.revealed))
      // a value, not the object: $patch updates the task's object in place
      const wasCleared = cleared(this.tasks[task.id])
      const res = engine.attemptTask(this.$state, task, raw, this.passage?.chapterId, this.passageVars)
      this.$patch(res.state)
      if (!this.reread && !wasCleared && cleared(this.tasks[task.id])) hub(() => gbh.task(task.id, this.tasks[task.id].solved))
      this.save()
      return res
    },

    /** The money questions before or after the book. After it, the score also goes into the history. */
    takeQuiz(kind, answers) {
      if (this.reread || !['pre', 'post'].includes(kind)) return
      this.quiz = { pre: null, post: null, ...this.quiz, [kind]: { score: quizScore(answers), answers: [...answers] } }
      const h = this.history.find((x) => x.seed === this.seed)
      if (kind === 'post' && h) {
        h.quizPre = this.quiz.pre?.score ?? null
        h.quizPost = this.quiz.post.score
        writeList(HISTORY_KEY, this.history)
      }
      this.save()
    },

    /** One line in the reader's history, written once per finished game. */
    recordGame(ending) {
      if (this.history.some((h) => h.seed === this.seed && h.ending === ending)) return
      hub(() => gbh.ending(ending))
      hub(() => gbh.complete(engine.gameScore(this.tasks)))
      const tasks = Object.values(this.tasks)
      const route = ['routeTrader', 'routeInvestor', 'routeEntrepreneur'].find((r) => this.flags[r]) || null
      this.history.unshift({
        date: new Date().toISOString(),
        seed: this.seed,
        level: this.difficulty,
        route,
        ending,
        netWorth: engine.netWorth(this.$state),
        knowledge: this.knowledge,
        firstTry: tasks.length ? Math.round((tasks.filter((x) => x.solved && x.attempts === 1).length / tasks.length) * 100) : 0,
        lessons: this.lessons.length,
      })
      this.history = this.history.slice(0, 50)
      writeList(HISTORY_KEY, this.history)
    },

    saveProfile(patch = {}) {
      this.profile = { ...this.profile, ...patch }
      try {
        localStorage.setItem(PROFILE_KEY, JSON.stringify(this.profile))
      } catch {
        /* storage unavailable */
      }
    },

    clearHistory() {
      this.history = []
      this.endingsSeen = []
      this.stampsEarned = []
      this.pagesSeen = []
      for (const key of [HISTORY_KEY, ENDINGS_KEY, STAMPS_KEY, PAGES_KEY]) writeList(key, [])
    },

    setDifficulty(level) {
      this.difficulty = level
      this.save()
    },

    resetGame() {
      replaceState(this, { ...freshState(this.difficulty), ...persistentLists() })
      try {
        localStorage.removeItem(SAVE_KEY)
      } catch {
        /* ignore */
      }
    },
  },
})
