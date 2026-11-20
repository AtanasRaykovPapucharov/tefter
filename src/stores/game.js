import { defineStore } from 'pinia'
import { PASSAGES, FIRST_PASSAGE, STARTING_STATE, chapterById } from 'src/story'
import { EVENTS } from 'src/story/events'
import { earnedStamps } from 'src/story/stamps'
import * as engine from 'src/story/engine'

const SAVE_KEY = 'tefter:save:v2'
// Kept across games
const ENDINGS_KEY = 'tefter:endings'
const STAMPS_KEY = 'tefter:stamps'
const PAGES_KEY = 'tefter:pages'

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
  ending: null,
})

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null')
    if (saved && PASSAGES[saved.passageId]) return { ...freshState(), ...saved }
  } catch {
    /* corrupted save → start over */
  }
  return freshState()
}

const persistentLists = () => ({ endingsSeen: readList(ENDINGS_KEY), stampsEarned: readList(STAMPS_KEY), pagesSeen: readList(PAGES_KEY) })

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
        const { endingsSeen, stampsEarned, pagesSeen, ...rest } = this.$state // eslint-disable-line no-unused-vars
        localStorage.setItem(SAVE_KEY, JSON.stringify(rest))
      } catch {
        /* storage unavailable */
      }
    },

    newGame(difficulty = this.difficulty || 'normal') {
      const seed = 1 + Math.floor(Math.random() * 2 ** 30)
      this.$patch({ ...freshState(difficulty, seed), started: true, ...persistentLists() })
      this.enter(FIRST_PASSAGE)
    },

    /** Jump to a chapter from the contents (free reading, no month closes). */
    startChapter(chapterId) {
      const chapter = chapterById(chapterId)
      if (!chapter?.start) return
      this.started = true
      this.ending = null
      this.enter(chapter.start)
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
      this.$patch(engine.allocate(this.$state, amounts, pm.nextChapterId))
      this.pendingMonth = null
      this.enter(chapterById(pm.nextChapterId).start)
    },

    /** Move to a passage: variables, lessons, chapter end, endings and stamps. */
    enter(passageId) {
      const p = PASSAGES[passageId]
      if (!p) return
      this.$patch(engine.enterPassage(this.$state, p))
      this.passageId = passageId
      if (!this.visited.includes(passageId)) this.visited.push(passageId)
      if (!this.pagesSeen.includes(passageId)) {
        this.pagesSeen.push(passageId)
        writeList(PAGES_KEY, this.pagesSeen)
      }
      if (p.lesson && !this.lessons.includes(p.lesson)) this.lessons.push(p.lesson)
      if (p.end && !this.finishedChapters.includes(p.chapterId)) this.finishedChapters.push(p.chapterId)
      if (p.end?.ending) {
        this.ending = p.end.ending
        if (!this.endingsSeen.includes(p.end.ending)) {
          this.endingsSeen.push(p.end.ending)
          writeList(ENDINGS_KEY, this.endingsSeen)
        }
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

    choose(choice) {
      if (choice.disabled) return
      if (choice.effects) this.apply(choice.effects)
      if (choice.roll) {
        // effects are already paid; the roll is saved so a reload can't repeat them
        this.pendingRoll = { passageId: this.passageId, index: choice.index, result: engine.rollDie(choice.roll, this.$state) }
        this.save()
        return
      }
      this.enter(choice.to)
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
    },

    answer(task, raw) {
      const res = engine.attemptTask(this.$state, task, raw, this.passage?.chapterId, this.passageVars)
      this.$patch(res.state)
      this.save()
      return res
    },

    setDifficulty(level) {
      this.difficulty = level
      this.save()
    },

    resetGame() {
      this.$patch({ ...freshState(this.difficulty), ...persistentLists() })
      try {
        localStorage.removeItem(SAVE_KEY)
      } catch {
        /* ignore */
      }
    },
  },
})
