/**
 * A picture of the ending to share: the ending, the money and the questions
 * before and after the book. Drawn on a canvas, shared through the phone's
 * share sheet when it can take files, otherwise downloaded as a PNG.
 */
const W = 1080
const H = 1350

function wrap(ctx, text, x, y, max, lh) {
  const words = String(text).split(' ')
  let line = ''
  for (const w of words) {
    const next = line ? `${line} ${w}` : w
    if (ctx.measureText(next).width > max && line) {
      ctx.fillText(line, x, y)
      line = w
      y += lh
    } else line = next
  }
  ctx.fillText(line, x, y)
  return y + lh
}

async function svgImage(svg) {
  const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }))
  try {
    const img = new Image()
    await new Promise((ok, fail) => {
      img.onload = ok
      img.onerror = fail
      img.src = url
    })
    return img
  } finally {
    URL.revokeObjectURL(url)
  }
}

/** lines: { app, tagline, label, ending, facts: [[label, value]...], url, art (an SVG string) } */
export async function drawShareCard(lines) {
  try {
    await document.fonts?.ready
  } catch {
    /* draw with what there is */
  }
  const c = document.createElement('canvas')
  c.width = W
  c.height = H
  const ctx = c.getContext('2d')
  // night page with a lamp in the corner
  ctx.fillStyle = '#141731'
  ctx.fillRect(0, 0, W, H)
  const g = ctx.createRadialGradient(140, 120, 20, 140, 120, 900)
  g.addColorStop(0, 'rgba(232,190,100,0.22)')
  g.addColorStop(1, 'rgba(232,190,100,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, W, H)
  // the brass frame
  ctx.strokeStyle = '#c9a24c'
  ctx.lineWidth = 4
  ctx.strokeRect(48, 48, W - 96, H - 96)

  const x = 110
  ctx.textBaseline = 'alphabetic'
  ctx.fillStyle = '#e9e2cf'
  ctx.font = '700 96px Alegreya, Georgia, serif'
  ctx.fillText(lines.app, x, 230)
  ctx.fillStyle = '#c9a24c'
  ctx.font = '400 40px "Alegreya Sans", Arial, sans-serif'
  let y = wrap(ctx, lines.tagline, x, 300, W - 2 * x, 52)

  // the picture of the ending, if there is one
  if (lines.art) {
    try {
      const img = await svgImage(lines.art)
      const aw = 432
      const ah = (aw * 150) / 240
      ctx.drawImage(img, (W - aw) / 2, y - 10, aw, ah)
      y += ah - 30
    } catch {
      /* the card works without it */
    }
  }

  y += 90
  ctx.fillStyle = '#b7b1a0'
  ctx.font = '400 40px "Alegreya Sans", Arial, sans-serif'
  ctx.fillText(lines.label, x, y)
  ctx.fillStyle = '#c9a24c'
  ctx.font = '700 72px Alegreya, Georgia, serif'
  y = wrap(ctx, lines.ending, x, y + 88, W - 2 * x, 82) + 30

  for (const [label, value] of lines.facts) {
    ctx.fillStyle = 'rgba(233,226,207,0.12)'
    ctx.fillRect(x, y - 20, W - 2 * x, 2)
    ctx.fillStyle = '#b7b1a0'
    ctx.font = '400 38px "Alegreya Sans", Arial, sans-serif'
    ctx.fillText(label, x, y + 44)
    ctx.fillStyle = '#e9e2cf'
    ctx.font = '700 46px "Alegreya Sans", Arial, sans-serif'
    const w = ctx.measureText(value).width
    ctx.fillText(value, W - x - w, y + 46)
    y += 92
  }

  ctx.fillStyle = '#a9b9ec'
  ctx.font = '400 34px "Alegreya Sans", Arial, sans-serif'
  ctx.fillText(lines.url, x, H - 80)
  return new Promise((resolve) => c.toBlob(resolve, 'image/png'))
}

/** Share the picture if the device can, otherwise save it. Returns 'shared' | 'saved' | 'cancelled'. */
export async function shareCard(lines, fileName = 'tefter.png') {
  const blob = await drawShareCard(lines)
  if (!blob) return 'cancelled'
  const file = new File([blob], fileName, { type: 'image/png' })
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: lines.app, text: `${lines.label}: ${lines.ending}` })
      return 'shared'
    } catch {
      return 'cancelled'
    }
  }
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = fileName
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
  return 'saved'
}
