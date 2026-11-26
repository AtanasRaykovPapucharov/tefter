/** Languages the book supports (same structure as Key App). */
export const LOCALES = [
  { code: 'bg-BG', short: 'bg', label: 'Български', abbr: 'БГ', quasar: 'bg' },
  { code: 'en-US', short: 'en', label: 'English', abbr: 'EN', quasar: 'en-US' },
]
export const DEFAULT_LOCALE = 'bg-BG'
export const LOCALE_STORAGE_KEY = 'tefter:locale'
export const isSupportedLocale = (code) => LOCALES.some((l) => l.code === code)
export const toShort = (code) => (code || DEFAULT_LOCALE).split('-')[0]

/** Saved choice → browser language → Bulgarian. */
export function detectInitialLocale() {
  try {
    const saved = localStorage.getItem(LOCALE_STORAGE_KEY)
    if (isSupportedLocale(saved)) return saved
  } catch {
    /* storage unavailable */
  }
  const nav = typeof navigator !== 'undefined' ? navigator.languages || [navigator.language] : []
  for (const lang of nav) {
    const match = LOCALES.find((l) => lang && lang.toLowerCase().startsWith(l.short))
    if (match) return match.code
  }
  return DEFAULT_LOCALE
}
