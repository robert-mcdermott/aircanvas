import { bounds, distance, clamp } from './geometry.js'
import { demoLayout, drawDemo } from './demo.js'

function pathFor(item) {
  const { type, points } = item
  const path = new Path2D()
  const a = points[0],
    b = points.at(-1)
  if (type === 'rectangle' || type === 'ellipse') {
    const { x, y, w, h } = bounds(points)
    if (type === 'ellipse') path.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2)
    else path.roundRect(x, y, w, h, Math.min(12, w / 8, h / 8))
  } else if (type === 'triangle') {
    path.moveTo(a.x, a.y)
    for (const p of points.slice(1)) path.lineTo(p.x, p.y)
    path.closePath()
  } else if (type === 'arrow' || type === 'line') {
    path.moveTo(a.x, a.y)
    path.lineTo(b.x, b.y)
    if (type === 'arrow') {
      const angle = Math.atan2(b.y - a.y, b.x - a.x)
      const len = Math.min(distance(a, b) * 0.42, 14 + item.size * 2)
      for (const side of [-0.52, 0.52]) {
        path.moveTo(b.x, b.y)
        path.lineTo(b.x - Math.cos(angle + side) * len, b.y - Math.sin(angle + side) * len)
      }
    }
  } else {
    path.moveTo(a.x, a.y)
    for (let i = 1; i < points.length - 1; i++) {
      const p = points[i],
        q = points[i + 1]
      path.quadraticCurveTo(p.x, p.y, (p.x + q.x) / 2, (p.y + q.y) / 2)
    }
    path.lineTo(b.x + 0.01, b.y)
  }
  return path
}

function frame(item, w, h) {
  if (item.type === 'demo') return { x: 0, y: 0, scale: 1 }
  const r = Math.min(w / item.w, h / item.h)
  const { x, y } = item.center
  return { x: x * (w / item.w - r), y: y * (h / item.h - r), scale: r }
}

export function makeItem(item) {
  const { x, y, w, h } = bounds(item.points)
  return { ...item, center: { x: x + w / 2, y: y + h / 2 }, w: innerWidth, h: innerHeight }
}

export function moved(item, dx, dy) {
  const x = (dx * item.w) / innerWidth,
    y = (dy * item.h) / innerHeight
  const center = { x: item.center.x + x, y: item.center.y + y }
  return { ...item, center, points: item.points.map((p) => ({ x: p.x + x, y: p.y + y })) }
}

export function paint(ctx, item) {
  if (item.type === 'demo') return drawDemo(ctx, innerWidth, innerHeight)
  const { x, y, scale } = frame(item, innerWidth, innerHeight)
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(scale, scale)
  ctx.lineWidth = item.size
  ctx.strokeStyle = ctx.fillStyle = item.color
  ctx.lineCap = ctx.lineJoin = 'round'
  ctx.shadowColor = '#050610ab'
  ctx.shadowBlur = 4
  if (item.type === 'text') {
    ctx.font = '700 ' + item.size + 'px DM, sans-serif'
    ctx.textBaseline = 'middle'
    ctx.lineWidth = Math.max(2, item.size * 0.095)
    ctx.strokeStyle = '#0007'
    ctx.strokeText(item.text, item.points[0].x, item.points[0].y)
    ctx.fillText(item.text, item.points[0].x, item.points[0].y)
  } else {
    const path = pathFor(item)
    if (item.type === 'marker') {
      ctx.globalAlpha = 0.42
      ctx.shadowBlur = 0
    } else if (item.glow) {
      ctx.shadowColor = item.color
      ctx.shadowBlur = clamp(item.size * 1.7, 6, 24)
    }
    if (item.fill && ['rectangle', 'ellipse', 'triangle'].includes(item.type)) {
      ctx.save()
      ctx.globalAlpha = 0.28
      ctx.fill(path)
      ctx.restore()
    }
    ctx.stroke(path)
  }
  ctx.restore()
}

export function hit(ctx, item, p, move) {
  if (item.type === 'demo') {
    const { x, y, scale, finger, portrait } = demoLayout(innerWidth, innerHeight)
    return (
      !move &&
      p.y > y - 170 * scale &&
      p.y < y + 310 * scale &&
      p.x > (portrait ? x - 264 * scale : finger.x - 8) &&
      p.x < x + 240 * scale
    )
  }
  const { x, y, scale } = frame(item, innerWidth, innerHeight)
  const px = (p.x - x) / scale,
    py = (p.y - y) / scale
  if (item.type === 'text') {
    const a = item.points[0]
    return px >= a.x - 6 && px <= a.x + item.width + 6 && Math.abs(py - a.y) <= item.size * 0.6
  }
  ctx.save()
  ctx.resetTransform()
  ctx.lineWidth = item.size + 20 / scale
  ctx.lineCap = ctx.lineJoin = 'round'
  const path = pathFor(item)
  const inside =
    ctx.isPointInStroke(path, px, py) ||
    ((move || item.fill) &&
      ['rectangle', 'ellipse', 'triangle'].includes(item.type) &&
      ctx.isPointInPath(path, px, py))
  ctx.restore()
  return inside
}

export class History {
  constructor(items = []) {
    this.items = items
    this.past = []
    this.future = []
  }
  commit(next) {
    this.past.push(this.items)
    if (this.past.length > 80) this.past.shift()
    this.items = next
    this.future = []
  }
  undo() {
    if (!this.past.length) return
    this.future.push(this.items)
    this.items = this.past.pop()
  }
  redo() {
    if (!this.future.length) return
    this.past.push(this.items)
    this.items = this.future.pop()
  }
}
