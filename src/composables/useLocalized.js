import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { LOCALES, toShort } from 'src/i18n/locales'

/**
 * t(key)      UI strings from src/i18n
 * tx({bg,en}) bilingual story / lesson content
 * money(v)    euro amounts formatted for the current language
 */
export function useLocalized() {
  const { t, locale } = useI18n({ useScope: 'global' })
  const lang = computed(() => toShort(locale.value))
  const tx = (v) => (v == null ? '' : typeof v === 'object' ? (v[lang.value] ?? v.bg ?? v.en ?? '') : v)
  const n = (v, opts = {}) => new Intl.NumberFormat(locale.value, opts).format(Number(v) || 0)
  const money = (v, { sign = false } = {}) =>
    new Intl.NumberFormat(locale.value, {
      style: 'currency',
      currency: 'EUR',
      maximumFractionDigits: 2,
      minimumFractionDigits: Number.isInteger(Number(v)) ? 0 : 2,
      signDisplay: sign ? 'exceptZero' : 'auto',
    }).format(Number(v) || 0)
  const setLocale = (code) => {
    if (LOCALES.some((l) => l.code === code)) locale.value = code
  }
  return { t, tx, n, money, lang, locale, setLocale, locales: LOCALES }
}
