// An abstract ridge pattern derived from the choices. No biometric data.
export function drawPrint(canvas, vector, ink = '#dedfff', accent = '#dcff77') {
  const ctx = canvas.getContext('2d')
  const seed = vector.reduce((s, x) => (s * 5 + x + 2) % 9973, 17)
  const phase = seed * 0.073
  const turn = Math.PI * 2
  ctx.clearRect(0, 0, canvas.width, canvas.height)
  ctx.save()
  ctx.scale(canvas.width / 320, canvas.height / 320)
  ctx.translate(160, 160)
  // Leave room for the outer ridge at the extremes of the rotation.
  ctx.scale(0.85, 0.85)
  ctx.rotate(-0.42 + 0.18 * Math.cos(phase))
  ctx.lineCap = 'round'
  const points = []
  for (let n = 0; n < 23; n++) {
    const radius = 7 + n * 5.2
    const fraction = n / 22
    const at = t => {
      const r = radius * (1 + 0.08 * Math.cos(3 * t + phase) + 0.042 * Math.sin(5 * t - fraction + phase))
      return [r * Math.cos(t) + 14 * Math.sin(t * 2 + phase) * fraction + 17 * Math.sin(phase) * (1 - fraction),
        r * 1.18 * Math.sin(t) + 13 * Math.cos(t + phase) * fraction]
    }
    ctx.lineWidth = 2.95 - fraction * 0.45
    ctx.strokeStyle = ink
    for (let segment = 0; segment < 2; segment++) {
      const offset = phase + 0.55 * Math.sin(n * 0.45) + segment * Math.PI
      const gap = (n + segment) % 6 === 2 ? 0.42 : 0.055
      const start = offset + gap
      const end = offset + Math.PI
      ctx.beginPath()
      for (let i = 0; i <= 150; i++) ctx.lineTo(...at(start + (end - start) * i / 150))
      ctx.stroke()
      if (gap > 0.4 && n >= 6 && segment === 0) points.push(at(offset + gap / 2))
    }
  }
  ctx.fillStyle = accent
  for (const [x, y] of points) {
    ctx.beginPath()
    ctx.arc(x, y, 5.2, 0, turn)
    ctx.fill()
  }
  ctx.restore()
}

export function printCard(deck, values, zh, shared = false) {
  const card = document.createElement('canvas')
  card.width = 1200
  card.height = 750
  const ctx = card.getContext('2d')
  ctx.fillStyle = '#3024d9'
  ctx.fillRect(0, 0, card.width, card.height)
  const art = document.createElement('canvas')
  art.width = art.height = 1000
  drawPrint(art, values)
  ctx.drawImage(art, 554, 27, 646, 646)
  function line(text, y, font, color) {
    ctx.font = font
    ctx.fillStyle = color
    ctx.fillText(text, 68, y, 520)
  }
  line('Replyprint', 99, '650 52px Sans, sans-serif', '#fff')
  const suffix = shared ? (zh ? ' · 共同规则' : ' · SHARED') : ''
  line(deck.title.toUpperCase() + suffix, 167, 'bold 26px monospace', '#dcff77')
  deck.axes.forEach((axis, i) => {
    const value = values[i]
    const text = value ? axis.labels[value < 0 ? 0 : 1] : '—'
    line(text, 238 + i * (deck.axes.length > 6 ? 53 : 68), '500 43px Sans, sans-serif', '#fff')
  })
  line(zh ? '你的 AI 该怎么回答？' : 'Which reply would you keep?', 708, '500 27px Sans, sans-serif', '#dcff77')
  ctx.textAlign = 'right'
  ctx.fillText('zwenpeng.github.io/replyprint', 1136, 708)
  return card
}
