// The chart encodes family membership and model counts only. Brand positions are alphabetical.
export function draw(field: HTMLElement, buttons: HTMLButtonElement[]) {
  const canvas = field.querySelector('canvas')!
  const w = field.clientWidth,
    h = field.clientHeight
  const ctx = canvas.getContext('2d')
  if (!ctx || !w || !h) return
  const ratio = Math.min(3, devicePixelRatio || 1)
  canvas.width = w * ratio
  canvas.height = h * ratio
  ctx.scale(ratio, ratio)
  const cx = w / 2,
    cy = h / 2,
    r = Math.min(h * 0.35, w * 0.285),
    tau = 2 * Math.PI
  function dot(x: number, y: number, radius: number, color: string | CanvasGradient) {
    ctx!.beginPath()
    ctx!.arc(x, y, radius, 0, tau)
    ctx!.fillStyle = color
    ctx!.fill()
  }
  function light(x: number, y: number, radius: number, color: string) {
    const g = ctx!.createRadialGradient(x, y, 0, x, y, radius)
    g.addColorStop(0, color)
    g.addColorStop(1, color.slice(0, 7) + '00')
    dot(x, y, radius, g)
  }
  function ring(a: number, b: number, angle: number, color: string) {
    ctx!.beginPath()
    ctx!.ellipse(cx, cy, a, b, angle, 0, tau)
    ctx!.strokeStyle = color
    ctx!.lineWidth = 0.7
    ctx!.stroke()
  }
  light(cx, cy, r * 1.56, '#25547a42')
  for (let i = 0; i < 10; i++) ring(r * (0.21 + i / 10), r * (0.21 + i / 10), 0, '#83bfff22')
  for (let j = 0; j < 155; j++) {
    const a = (j * tau) / 155
    const length = r + (j % 5 ? 2 : 6)
    ctx.beginPath()
    ctx.moveTo(cx + r * Math.cos(a), cy + r * Math.sin(a))
    ctx.lineTo(cx + length * Math.cos(a), cy + length * Math.sin(a))
    ctx.strokeStyle = '#b8dcf05a'
    ctx.stroke()
  }
  for (let j = 0; j < 18; j++)
    ring(0.59 * r, (0.17 + 0.07 * Math.cos(j * 0.5)) * r, j * 0.18, '#6de3ff35')
  const branches = buttons
    .map((el, j) => {
      const side = j < 8 ? -1 : 1
      const y = (((j % 8) + 0.5) * h) / 8
      const indent = Math.max(
        w < 450 ? 0 : 10,
        (w < 450 ? 0.06 : 0.145) * w * Math.pow(Math.abs(y - cy) / cy, 1.8),
      )
      el.style[side < 0 ? 'left' : 'right'] = indent + 'px'
      const x = side < 0 ? indent + el.offsetWidth + 10 : w - indent - el.offsetWidth - 10
      return {
        x,
        y,
        side,
        count: Number(el.dataset.count),
        active: el.getAttribute('aria-pressed') === 'true',
      }
    })
    .sort((a, b) => Number(a.active) - Number(b.active))
  for (const { x, y, side, count, active } of branches) {
    const a = Math.atan2(y - cy, x - cx)
    const dx = Math.cos(a),
      dy = Math.sin(a)
    const len = Math.hypot(x - cx, y - cy),
      radius = Math.min(len * 0.45, r * 0.48)
    if (active) light(x, y, 32, '#87ffdc30')
    for (let t = 0; t < count; t++) {
      const k = t - (count - 1) * 0.5,
        xx = x - side * Math.abs(k) * 1.7,
        yy = y + k * Math.min(7, h / 63)
      const bend = (w < 460 ? 0.64 : 1.15) + k * 0.17
      const x1 = cx + Math.cos(a + bend) * radius,
        y1 = cy + Math.sin(a + bend) * radius
      const x2 = xx - dx * len * 0.3 - dy * radius * 0.45,
        y2 = yy - dy * len * 0.3 + dx * radius * 0.45
      ctx.beginPath()
      ctx.moveTo(cx, cy)
      ctx.bezierCurveTo(x1, y1, x2, y2, xx, yy)
      ctx.strokeStyle = active ? '#87ffdcc9' : '#7cbbf080'
      ctx.lineWidth = active ? 1.2 : 0.95
      ctx.stroke()
      light(xx, yy, active ? 10 : 7, active ? '#87ffdc7f' : '#5cb7ff66')
      dot(xx, yy, active ? 2.5 : 2, active ? '#87ffdc' : '#abdfff')
    }
  }
  light(cx, cy, r * 0.59, '#42acff63')
  light(cx, cy, r * 0.23, '#74e9ffc0')
  for (let i = 0; i < 9; i++) ring(r * 0.105, r * 0.059, i * 0.36, '#b2f0ff94')
  dot(cx, cy, 4.2, '#f6fffe')
}
