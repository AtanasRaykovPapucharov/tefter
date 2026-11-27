/**
 * The book: chapters in reading order. Chapter 5 has three versions — one per
 * path chosen at the end of chapter 4 (`route` = the flag that selects it).
 */
import { L } from './helpers.js'
import { STARTING_SHOP } from './engine.js'
import ch0 from './chapters/ch0.js'
import ch1 from './chapters/ch1.js'
import ch2 from './chapters/ch2.js'
import ch3 from './chapters/ch3.js'
import ch4 from './chapters/ch4.js'
import ch5 from './chapters/ch5.js'
import ch5t from './chapters/ch5t.js'
import ch5e from './chapters/ch5e.js'
import ch6 from './chapters/ch6.js'
import ch7 from './chapters/ch7.js'

export { L }
export const CHAPTERS = [ch0, ch1, ch2, ch3, ch4, ch5t, ch5, ch5e, ch6, ch7]

export const chapterById = (id) => CHAPTERS.find((c) => c.id === id)
export const isPlayable = (c) => Boolean(c?.passages)

/** All passages across chapters, keyed by id. */
export const PASSAGES = Object.fromEntries(
  CHAPTERS.filter(isPlayable).flatMap((c) => Object.entries(c.passages).map(([id, p]) => [id, { ...p, id, chapterId: c.id }])),
)

export const FIRST_PASSAGE = CHAPTERS[0].start
export const ENDINGS = ['owner', 'cafe', 'thrive', 'survive', 'sold', 'close']

export const STARTING_STATE = {
  cash: 200,
  savings: 0,
  invested: 0,
  stocks: 0,
  crypto: 0,
  paper: 0,
  debt: 0,
  knowledge: 0,
  trust: { odile: 0, teo: 0, quill: 0, juno: 0 },
  shop: { ...STARTING_SHOP },
  month: 0,
  monthLog: [],
  vars: {},
}
