import { useLocalized } from 'src/composables/useLocalized'
import { fill } from 'src/story/engine'

/** Story text with {placeholders} filled from the passage variables, formatted for the language. */
export function useStoryText() {
  const { tx, n } = useLocalized()
  const fmt = (v) => (typeof v === 'number' ? n(v, { maximumFractionDigits: 2 }) : v && typeof v === 'object' ? tx(v) : String(v))
  const st = (text, vars = {}) => fill(tx(text), vars, fmt)
  return { st }
}
