import { onBeforeUnmount, onMounted, shallowRef } from 'vue'
import { C, FONT } from './chartTheme'

/**
 * A TradingView lightweight-chart in a container ref, styled like the book.
 * Loaded on demand; resizes with its container (e.g. the Tools window).
 * `ready(chart, lib)` runs once the chart exists.
 */
export function useLightweight(container, ready, { priceFormatter, timeVisible = true } = {}) {
  const chart = shallowRef(null)
  const lib = shallowRef(null)
  onMounted(async () => {
    const m = await import('lightweight-charts')
    if (!container.value) return
    lib.value = m
    chart.value = m.createChart(container.value, {
      autoSize: true,
      layout: { background: { type: m.ColorType.Solid, color: 'transparent' }, textColor: C.dim, fontFamily: FONT, fontSize: 11 },
      grid: { vertLines: { color: C.grid }, horzLines: { color: C.grid } },
      rightPriceScale: { borderVisible: false },
      timeScale: { borderVisible: false, timeVisible, secondsVisible: timeVisible },
      crosshair: { mode: m.CrosshairMode.Normal },
      localization: priceFormatter ? { priceFormatter } : undefined,
    })
    ready(chart.value, m)
  })
  onBeforeUnmount(() => chart.value?.remove())
  return { chart, lib }
}
