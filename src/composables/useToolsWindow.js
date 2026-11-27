import { reactive } from 'vue'

/**
 * The floating Tools window: open/closed, position and size (remembered).
 * Shared module state, so the nav, the /tools link and the window agree.
 */
const KEY = 'tefter:tools-window'
const MIN_W = 300
const MIN_H = 320

const state = reactive({ open: false, x: null, y: null, w: null, h: null, tab: 'calc', traderMode: 'crypto', coin: null, tf: '1D' })

try {
  const saved = JSON.parse(localStorage.getItem(KEY) || 'null')
  if (saved) Object.assign(state, { x: saved.x, y: saved.y, w: saved.w, h: saved.h, tab: saved.tab || 'calc' })
} catch {
  /* nothing saved */
}

function save() {
  try {
    const { x, y, w, h, tab } = state
    localStorage.setItem(KEY, JSON.stringify({ x, y, w, h, tab }))
  } catch {
    /* storage unavailable */
  }
}

/** Keep the whole window on screen (it is never larger than the screen). */
function clamp() {
  const vw = window.innerWidth
  const vh = window.innerHeight
  state.w = Math.min(Math.max(state.w, MIN_W), vw - 8)
  state.h = Math.min(Math.max(state.h, MIN_H), vh - 16)
  state.x = Math.min(Math.max(state.x, 4), vw - state.w - 4)
  state.y = Math.min(Math.max(state.y, 4), vh - state.h - 4)
}

function placeDefault() {
  const vw = window.innerWidth
  const vh = window.innerHeight
  if (vw < 600) {
    // phones: nearly full width, below the header, above the bottom bar
    Object.assign(state, { x: 6, y: 62, w: vw - 12, h: vh - 62 - 76 })
  } else {
    Object.assign(state, { w: 440, h: Math.min(640, vh - 120), x: vw - 440 - 24, y: 80 })
  }
}

export function openTools(tab) {
  if (state.x == null || state.w == null) placeDefault()
  // 'stocks' / 'trader' open the trader in that market
  if (tab === 'stocks' || tab === 'trader') {
    state.traderMode = tab === 'stocks' ? 'stocks' : 'crypto'
    tab = 'trader'
  }
  if (tab) state.tab = tab
  clamp()
  state.open = true
}
export function closeTools() {
  state.open = false
  save()
}
export function toggleTools() {
  if (state.open) closeTools()
  else openTools()
}
export function moveBy(dx, dy) {
  state.x += dx
  state.y += dy
  clamp()
}
export function resizeBy(dw, dh) {
  state.w += dw
  state.h += dh
  clamp()
}
export function setTab(tab) {
  state.tab = tab
  save()
}
export const persist = save
export const keepInside = clamp
export const toolsWindow = state
export const TOOLS_MIN = { w: MIN_W, h: MIN_H }
