import { onBeforeUnmount, onMounted, shallowRef, watch } from 'vue'
import { C, FONT } from './chartTheme'

/**
 * A Chart.js chart on a <canvas> ref. `config()` returns { type, data, options };
 * it is re-applied whenever `deps()` changes. Chart.js is loaded on demand.
 */
let ChartLib = null
async function loadChart() {
  if (ChartLib) return ChartLib
  const m = await import('chart.js')
  m.Chart.register(
    m.LineController, m.LineElement, m.PointElement, m.BarController, m.BarElement,
    m.LinearScale, m.CategoryScale, m.Filler, m.Tooltip, m.Legend,
  )
  Object.assign(m.Chart.defaults, { color: C.dim, borderColor: C.grid, maintainAspectRatio: false, responsive: true })
  m.Chart.defaults.font.family = FONT
  m.Chart.defaults.plugins.tooltip.backgroundColor = 'rgba(20, 23, 49, 0.95)'
  m.Chart.defaults.plugins.tooltip.borderColor = 'rgba(201, 162, 76, 0.5)'
  m.Chart.defaults.plugins.tooltip.borderWidth = 1
  m.Chart.defaults.plugins.tooltip.titleColor = C.paper
  m.Chart.defaults.plugins.tooltip.bodyColor = C.paper
  ChartLib = m.Chart
  return ChartLib
}

export function useChartJs(canvas, config, deps) {
  const chart = shallowRef(null)
  const reduce = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  onMounted(async () => {
    const Chart = await loadChart()
    if (!canvas.value) return
    const cfg = config()
    cfg.options = { animation: reduce ? false : { duration: 400 }, ...cfg.options }
    chart.value = new Chart(canvas.value, cfg)
  })
  watch(deps, () => {
    if (!chart.value) return
    const cfg = config()
    chart.value.data = cfg.data
    Object.assign(chart.value.options, cfg.options)
    chart.value.update()
  }, { deep: true })
  onBeforeUnmount(() => chart.value?.destroy())
  return chart
}

/** Common axis style. */
export const axis = (extra = {}) => ({
  grid: { color: C.grid, drawTicks: false },
  border: { display: false },
  ticks: { color: C.dim, padding: 6, maxTicksLimit: 6 },
  ...extra,
})
