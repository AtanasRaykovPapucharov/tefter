/**
 * Lines that draw themselves once, like ink from a pen: every stroked shape of
 * an SVG gets pathLength=1 and the "drawing" class animates it from 0 to 1.
 * Filled shapes and dashed lines fade in after the lines. The global "no
 * animation" settings shorten it to nothing, so the picture is just there.
 */
import { nextTick, onMounted, watch } from 'vue'

export function useDrawOn(svgRef, source) {
  const run = async () => {
    await nextTick()
    const svg = svgRef.value
    if (!svg) return
    svg.classList.remove('drawing')
    svg.querySelectorAll('path, line, rect, circle, ellipse, polyline').forEach((el, i) => {
      const fill = el.getAttribute('fill')
      const stroke = el.getAttribute('stroke')
      const filled = fill && fill !== 'none'
      if (filled || stroke === 'none' || el.hasAttribute('stroke-dasharray')) {
        el.setAttribute('data-fade', '')
        const o = el.getAttribute('opacity')
        if (o) el.style.setProperty('--fade-to', o) // fade in to its own opacity
      } else {
        el.setAttribute('pathLength', '1')
        el.style.animationDelay = `${Math.min(i * 0.04, 0.8)}s`
      }
    })
    void svg.getBoundingClientRect() // restart the animation
    svg.classList.add('drawing')
  }
  onMounted(run)
  if (source) watch(source, run)
}
