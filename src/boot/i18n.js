import { defineBoot } from '#q-app'
import { watch } from 'vue'
import { createI18n } from 'vue-i18n'
import { Lang } from 'quasar'
import messages from 'src/i18n'
import { DEFAULT_LOCALE, LOCALES, LOCALE_STORAGE_KEY, detectInitialLocale } from 'src/i18n/locales'

const quasarLang = {
  'en-US': () => import('quasar/lang/en-US.js'),
  bg: () => import('quasar/lang/bg.js'),
}

export const i18n = createI18n({
  legacy: false,
  globalInjection: true,
  locale: detectInitialLocale(),
  fallbackLocale: DEFAULT_LOCALE,
  missingWarn: false,
  fallbackWarn: false,
  messages,
})

export default defineBoot(({ app }) => {
  app.use(i18n)
  const sync = async (code) => {
    document.documentElement.setAttribute('lang', code.split('-')[0])
    try {
      localStorage.setItem(LOCALE_STORAGE_KEY, code)
    } catch {
      /* storage unavailable */
    }
    const entry = LOCALES.find((l) => l.code === code)
    const mod = await quasarLang[entry?.quasar]?.().catch(() => null)
    if (mod) Lang.set(mod.default)
  }
  sync(i18n.global.locale.value)
  watch(i18n.global.locale, sync)
})
