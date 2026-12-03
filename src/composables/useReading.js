/**
 * The reader's own page: text size, room between lines, a font without serifs,
 * stronger contrast and no animation. Kept on this device and applied at once.
 */
import { reactive, watch } from 'vue'
import { Dark } from 'quasar'

const KEY = 'tefter:reading'
export const SIZES = [90, 100, 115, 130]
const DEFAULTS = { size: 100, light: false, airy: false, sans: false, contrast: false, still: false }

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || '{}')
    return { ...DEFAULTS, ...saved, size: SIZES.includes(saved.size) ? saved.size : 100 }
  } catch {
    return { ...DEFAULTS }
  }
}

export const reading = reactive(load())

export function applyReading() {
  if (typeof document === 'undefined') return
  const html = document.documentElement
  html.style.fontSize = reading.size === 100 ? '' : `${reading.size}%`
  for (const k of ['airy', 'sans', 'contrast', 'still']) html.classList.toggle(`read-${k}`, Boolean(reading[k]))
  // the light page: daylight tokens, and Quasar's own components in light mode too
  html.classList.toggle('theme-paper', Boolean(reading.light))
  try {
    Dark.set(!reading.light)
  } catch {
    /* Quasar not ready yet: the class alone still lights the page */
  }
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', reading.light ? '#f2ebdb' : '#141731')
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...reading }))
  } catch {
    /* storage blocked: still applied for this visit */
  }
}

export const resetReading = () => Object.assign(reading, DEFAULTS)
export const isDefault = () => Object.entries(DEFAULTS).every(([k, v]) => reading[k] === v)

applyReading()
watch(reading, applyReading, { deep: true })
