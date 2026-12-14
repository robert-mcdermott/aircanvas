export const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)
export const clamp = (v, low, high) => Math.max(low, Math.min(high, v))

export function bounds(points) {
  let x = Infinity,
    y = Infinity,
    right = -Infinity,
    bottom = -Infinity
  for (const p of points) {
    x = Math.min(x, p.x)
    y = Math.min(y, p.y)
    right = Math.max(right, p.x)
    bottom = Math.max(bottom, p.y)
  }
  return { x, y, w: right - x, h: bottom - y }
}

export function segmentDistance(p, a, b) {
  const dx = b.x - a.x,
    dy = b.y - a.y
  const t = clamp(((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy || 1), 0, 1)
  return Math.hypot(p.x - a.x - dx * t, p.y - a.y - dy * t)
}

// Uniform spacing keeps pauses and differing tracking rates from biasing recognition.
export function sample(points, count) {
  const d = [0]
  for (let i = 1; i < points.length; i++) d.push(d[i - 1] + distance(points[i - 1], points[i]))
  const result = [points[0]]
  for (let i = 1, j = 1; i < count - 1 && d.at(-1); i++) {
    const at = (d.at(-1) * i) / (count - 1)
    while (d[j] < at) j++
    const a = points[j - 1],
      b = points[j],
      t = (at - d[j - 1]) / (d[j] - d[j - 1])
    result.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t })
  }
  result.push(points.at(-1))
  return result
}

function corners(points, tolerance) {
  let max = tolerance,
    index = 0
  for (let i = 1; i < points.length - 1; i++) {
    const error = segmentDistance(points[i], points[0], points.at(-1))
    if (error > max) {
      max = error
      index = i
    }
  }
  if (!index) return [points[0], points.at(-1)]
  return [
    ...corners(points.slice(0, index + 1), tolerance).slice(0, -1),
    ...corners(points.slice(index), tolerance),
  ]
}

// A single-stroke arrow goes to the tip, out to one wing, back to the tip
// and out to the other wing. Measure in coordinates relative to the shaft.
function arrow(path, length) {
  const [start, tip, wing, turn, end, ...extra] = corners(path, length * 0.023)
  if (!end || extra.length) return null
  const shaft = distance(start, tip)
  if (shaft < 55 || shaft < length * 0.45 || distance(tip, turn) > shaft * 0.15) return null
  const dx = (tip.x - start.x) / shaft,
    dy = (tip.y - start.y) / shaft
  function side(p) {
    const x = (tip.x - p.x) / shaft,
      y = (tip.y - p.y) / shaft
    const along = x * dx + y * dy,
      across = y * dx - x * dy
    if (along < 0.05 || along > 0.45 || Math.abs(across) < 0.04 || Math.abs(across) > along * 1.6) return 0
    return Math.sign(across)
  }
  return side(wing) * side(end) === -1 ? { type: 'arrow', points: [start, tip] } : null
}

export function recognizeShape(points) {
  const { x, y, w, h } = bounds(points)
  const span = Math.hypot(w, h)
  if (span < 40) return null
  const a = points[0],
    b = points.at(-1),
    gap = distance(a, b)
  const path = sample(points, 64)
  const length = path.slice(1).reduce((sum, p, i) => sum + distance(path[i], p), 0)
  if (gap > length * 0.93 && path.every((p) => segmentDistance(p, a, b) < Math.max(4, gap * 0.055))) {
    const end = { ...b }
    if (w < gap * 0.1) end.x = a.x
    if (h < gap * 0.1) end.y = a.y
    return { type: 'line', points: [a, end] }
  }
  if (gap > 0.27 * span) return arrow(path, length)
  if (Math.min(w, h) < 18 || length + gap > 2.32 * (w + h)) return null
  // Start at a likely corner, even if the stroke began mid-edge.
  const center = { x: x + w / 2, y: y + h / 2 }
  const far = path.reduce((f, p, i) => (distance(center, p) > distance(center, path[f]) ? i : f), 0)
  const vertices = corners([...path.slice(far), ...path.slice(0, far + 1)], span * 0.085).slice(0, -1)
  const area =
    Math.abs(
      path.reduce((sum, p, i) => {
        const q = path[(i + 1) % path.length]
        return sum + p.x * q.y - q.x * p.y
      }, 0),
    ) /
    (2 * w * h)
  if (vertices.length === 3 && area > 0.32 && area < 0.65) {
    return { type: 'triangle', points: vertices }
  }
  const box = [
    { x, y },
    { x: x + w, y: y + h },
  ]
  if (area > 0.86 && vertices.length === 4) return { type: 'rectangle', points: box }
  if (
    area > 0.65 &&
    area < 0.89 &&
    path.every((p) => Math.abs(1 - Math.hypot(((p.x - center.x) * 2) / w, ((p.y - center.y) * 2) / h)) < 0.26)
  ) {
    if (Math.abs(w - h) < 0.14 * Math.max(w, h)) {
      const r = (w + h) / 4
      return {
        type: 'ellipse',
        points: [
          { x: center.x - r, y: center.y - r },
          { x: center.x + r, y: center.y + r },
        ],
      }
    }
    return { type: 'ellipse', points: box }
  }
  return null
}

// Map landmarks through the same object-fit: cover crop as the video element.
export function project(point, vw, vh, width, height, mirror) {
  const scale = Math.max(width / vw, height / vh)
  return {
    x: width / 2 + (point.x - 0.5) * vw * scale * (mirror ? -1 : 1),
    y: height / 2 + (point.y - 0.5) * vh * scale,
  }
}
