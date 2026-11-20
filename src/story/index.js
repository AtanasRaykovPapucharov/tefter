/**
 * The book: chapters in reading order. Chapters without `passages` are shown
 * in the contents as "coming soon".
 */
import { L } from './helpers.js'
import ch1 from './chapters/ch1.js'
import ch2 from './chapters/ch2.js'
import ch3 from './chapters/ch3.js'
import ch4 from './chapters/ch4.js'
import ch5 from './chapters/ch5.js'
import ch6 from './chapters/ch6.js'
import ch7 from './chapters/ch7.js'

export const CHAPTERS = [
  ch1,
  ch2,
  ch3,
  ch4,
  ch5,
  ch6,
  ch7,
]

export const chapterById = (id) => CHAPTERS.find((c) => c.id === id)
export const isPlayable = (c) => Boolean(c?.passages)

/** All passages across chapters, keyed by id. */
export const PASSAGES = Object.fromEntries(
  CHAPTERS.filter(isPlayable).flatMap((c) => Object.entries(c.passages).map(([id, p]) => [id, { ...p, id, chapterId: c.id }])),
)

export const FIRST_PASSAGE = CHAPTERS[0].start

export const STARTING_STATE = { cash: 200, savings: 0, invested: 0, stocks: 0, paper: 0, knowledge: 0 }
