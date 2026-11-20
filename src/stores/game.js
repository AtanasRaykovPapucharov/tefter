import { defineStore } from 'pinia'
import { PASSAGES, FIRST_PASSAGE, STARTING_STATE, chapterById } from 'src/story'
import * as engine from 'src/story/engine'

const SAVE_KEY = 'tefter:save:v1'
const ENDINGS_KEY = 'tefter:endings' // kept across new games

function loadEndings() {
  try {
    const v = JSON.parse(localStorage.getItem(ENDINGS_KEY) || '[]')
    return Array.isArray(v) ? v : []
  } catch {
    return []
  }
}

const freshState = () => ({
  started: false,
  passageId: FIRST_PASSAGE,
  ...STARTING_STATE,
  flags: {},
  ledger: [],
  tasks: {},
  lessons: [],
  visited: [],
  finishedChapters: [],
  pendingRoll: null, // { choice, result } while the die is on screen
})

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null')
    if (saved && PASSAGES[saved.passageId]) return { ...freshState(), ...saved, pendingRoll: null }
  } catch {
    /* corrupted save → start over */
  }
  return freshState()
}

export const useGameStore = defineStore('game', {
  state: () => ({ ...load(), endingsSeen: loadEndings() }),

  getters: {
    passage: (s) => PASSAGES[s.passageId],
    chapter() {
      return chapterById(this.passage?.chapterId)
    },
    choices(s) {
      return this.passage ? engine.visibleChoices(this.passage, s) : []
    },
    netWorth: (s) => engine.netWorth(s),
    taskState: (s) => (id) => s.tasks[id] || { solved: false, attempts: 0, revealed: false },
  },

  actions: {
    save() {
      try {
        const { pendingRoll, endingsSeen, ...rest } = this.$state // eslint-disable-line no-unused-vars
        localStorage.setItem(SAVE_KEY, JSON.stringify(rest))
      } catch {
        /* storage unavailable */
      }
    },

    newGame() {
      this.$patch({ ...freshState(), started: true, endingsSeen: this.endingsSeen })
      this.enter(FIRST_PASSAGE)
    },

    startChapter(chapterId) {
      const chapter = chapterById(chapterId)
      if (!chapter?.start) return
      this.started = true
      this.enter(chapter.start)
    },

    /** Move to a passage: mark visited and unlock its lesson. */
    enter(passageId) {
      const p = PASSAGES[passageId]
      if (!p) return
      this.$patch(engine.enterPassage(this.$state, p))
      this.passageId = passageId
      if (!this.visited.includes(passageId)) this.visited.push(passageId)
      if (p.lesson && !this.lessons.includes(p.lesson)) this.lessons.push(p.lesson)
      if (p.end && !this.finishedChapters.includes(p.chapterId)) this.finishedChapters.push(p.chapterId)
      if (p.end?.ending && !this.endingsSeen.includes(p.end.ending)) {
        this.endingsSeen.push(p.end.ending)
        try {
          localStorage.setItem(ENDINGS_KEY, JSON.stringify(this.endingsSeen))
        } catch {
          /* storage unavailable */
        }
      }
      this.save()
    },

    apply(effects) {
      this.$patch(engine.applyEffects(this.$state, effects, this.passage?.chapterId))
    },

    /** Pick a choice. With a die roll, the roll is shown first (resolveRoll continues). */
    choose(choice) {
      if (choice.disabled) return
      if (choice.effects) this.apply(choice.effects)
      if (choice.roll) {
        this.pendingRoll = { choice, result: engine.rollDie(choice.roll, this.$state) }
        this.save()
        return
      }
      this.enter(choice.to)
    },

    resolveRoll() {
      const pr = this.pendingRoll
      if (!pr) return
      const outcome = pr.result.success ? pr.choice.roll.success : pr.choice.roll.fail
      this.pendingRoll = null
      if (outcome?.effects) this.apply(outcome.effects)
      this.enter(outcome?.to || pr.choice.to)
    },

    answer(task, raw) {
      const res = engine.attemptTask(this.$state, task, raw, this.passage?.chapterId)
      this.$patch(res.state)
      this.save()
      return res
    },

    resetGame() {
      this.$patch({ ...freshState(), endingsSeen: this.endingsSeen })
      try {
        localStorage.removeItem(SAVE_KEY)
      } catch {
        /* ignore */
      }
    },
  },
})
