// Small drawing helpers for world-space artwork and reusable transparent layers.
export function surface(width, height, scale = 2) {
  const canvas = document.createElement('canvas')
  canvas.width = width * scale
  canvas.height = height * scale
  const ctx = canvas.getContext('2d')
  ctx.scale(scale, scale)
  return ctx
}
function stops(gradient, colors) {
  colors.forEach((color, i) => gradient.addColorStop(i / (colors.length - 1), color))
  return gradient
}
export function linear(g, x, y, u, v, ...colors) {
  return stops(g.createLinearGradient(x, y, u, v), colors)
}
export function radial(g, x, y, r, ...colors) {
  return stops(g.createRadialGradient(x, y, 0, x, y, r), colors)
}
export function ellipse(g, x, y, w, h, fill) {
  g.beginPath()
  g.ellipse(x, y, w, h, 0, 0, Math.PI * 2)
  g.fillStyle = fill
  g.fill()
}
export function line(g, x, y, u, v, width, color) {
  g.beginPath()
  g.moveTo(x, y)
  g.lineTo(u, v)
  g.lineWidth = width
  g.strokeStyle = color
  g.stroke()
}
export function shape(g, color, ...points) {
  g.beginPath()
  g.moveTo(points[0], points[1])
  for (let i = 2; i < points.length; i += 2) g.lineTo(points[i], points[i + 1])
  g.closePath()
  g.fillStyle = color
  g.fill()
}
const flares = new Map()
export function glow(g, x, y, w, h, color, opacity = 1) {
  let sprite = flares.get(color)
  if (!sprite) {
    const ctx = surface(96, 96, 1)
    ctx.fillStyle = radial(
      ctx,
      48,
      48,
      48,
      color,
      color + '87',
      color + '38',
      color + '0e',
      color + '00',
    )
    ctx.fillRect(0, 0, 96, 96)
    sprite = ctx.canvas
    flares.set(color, sprite)
  }
  const alpha = g.globalAlpha
  g.globalAlpha = alpha * opacity
  g.drawImage(sprite, x - w, y - h, w * 2, h * 2)
  g.globalAlpha = alpha
}
