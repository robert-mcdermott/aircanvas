import { clamp, distance } from './geometry.js'

// All characters share the same framing, shoulder model and screen-space hands.
export function character(c, frame) {
  const { w, h, pose: p, framing, offset, body, hands, t } = frame
  const s = Math.min(h / 750, w / 570) * framing * p.zoom
  const edge = Math.min(w * 0.45, s * 186)
  const cx = clamp(w * (0.5 + offset) + p.x * s * 230, edge, w - edge)
  const cy = h * 0.47 + p.y * s * 135 + Math.sin(t * 2.6) * 1.9 * s
  const yTurn = Math.sin(p.yaw),
    nod = Math.sin(p.pitch)
  c.lineJoin = c.lineCap = 'round'
  const shoulders = body?.slice(0, 2).sort((a, b) => a.x - b.x)
  const tilt = shoulders
    ? Math.atan2(shoulders[1].y - shoulders[0].y, Math.abs(shoulders[1].x - shoulders[0].x))
    : 0
  const shrug = shoulders ? clamp(((shoulders[0].y + shoulders[1].y) * 0.5 - h * 0.79) / s, -45, 60) : 0
  const bx = shoulders
    ? cx * 0.62 + clamp((shoulders[0].x + shoulders[1].x) * 0.5, cx - s * 145, cx + s * 145) * 0.38
    : cx - p.x * s * 35
  const by = cy + s * (239 + shrug * 0.58)
  const slope = clamp(tilt, -0.4, 0.4) + p.roll * 0.14

  const path = (d, fill, stroke, width = 3) => {
    const shape = new Path2D(d)
    if (fill) {
      c.fillStyle = fill
      c.fill(shape)
    }
    if (stroke) {
      c.strokeStyle = stroke
      c.lineWidth = width
      c.stroke(shape)
    }
  }
  function grad(x, y, u, v, ...colors) {
    const g = c.createLinearGradient(x, y, u, v)
    colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color))
    return g
  }
  function oval(x, y, rx, ry, fill, angle = 0) {
    c.beginPath()
    c.ellipse(x, y, rx, ry, angle, 0, Math.PI * 2)
    c.fillStyle = fill
    c.fill()
  }
  function stroke(x, y, a, b, width, color) {
    c.beginPath()
    c.moveTo(x, y)
    c.lineTo(a, b)
    c.strokeStyle = color
    c.lineWidth = width
    c.stroke()
  }
  function both(draw) {
    for (const side of [-1, 1]) {
      c.save()
      c.scale(side, 1)
      draw(side, side < 0 ? 'Left' : 'Right')
      c.restore()
    }
  }

  function shade(x, y, rx, ry, color) {
    c.save()
    c.translate(x, y)
    c.scale(rx, ry)
    const fill = c.createRadialGradient(0, 0, 0, 0, 0, 1)
    fill.addColorStop(0, color)
    fill.addColorStop(1, color.slice(0, 7) + '00')
    oval(0, 0, 1, 1, fill)
    c.restore()
  }
  return { c, p, t, hands, body, s, cx, cy, bx, by, slope, yTurn, nod, path, grad, oval, stroke, both, shade }
}

export function limbs(
  rig,
  { cloth, clothDark, accent, ink, deep, shadow, tip = '#ffead3', shoulderWidth = 162 },
) {
  const { c, hands, body, bx, by, s, slope, stroke, oval, grad } = rig
  const arms = [-1, 1].map((side) => {
    const shoulder = { x: bx + side * s * shoulderWidth, y: by + side * s * shoulderWidth * slope + s * 45 }
    const index = body && (body[0].x < body[1].x === side < 0 ? 0 : 1)
    const elbow = body?.[index + 2],
      wrist = body?.[index + 4]
    return { side, shoulder, elbow, wrist }
  })
  // Prefer pose wrists for crossed arms. With no confident wrist, use the
  // closest shoulder and keep the other arm available to the second hand.
  for (const hand of hands) {
    const cost = (a) => distance(a.wrist?.visibility > 0.5 ? a.wrist : a.shoulder, hand[0])
    const arm = arms.filter((a) => !a.hand).sort((a, b) => cost(a) - cost(b))[0]
    arm.hand = hand
  }
  for (const { side, shoulder, elbow, wrist, hand } of arms) {
    const a = shoulder
    const b = hand?.[0] || (wrist?.visibility > 0.65 ? wrist : null)
    if (!b) continue
    const e =
      elbow?.visibility > 0.45
        ? elbow
        : {
            x: a.x + side * 122 * s,
            y: Math.max(a.y + 96 * s, (a.y + b.y) / 2 + 115 * s),
          }
    for (const [width, color] of [
      [143, ink],
      [134, clothDark],
      [117, cloth],
    ]) {
      stroke(a.x, a.y, e.x, e.y, width * s, color)
      stroke(e.x, e.y, b.x, b.y, width * s * 0.76, color)
    }

    c.save()
    c.translate(b.x, b.y)
    c.rotate(Math.atan2(e.y - b.y, e.x - b.x) - Math.PI / 2)
    c.scale(s, s)
    stroke(-41, 16, 41, 16, 29, clothDark)
    stroke(-44, 16, 44, 16, 7, accent)
    c.restore()
    if (!hand) {
      oval(b.x, b.y, 41 * s, 49 * s, deep)
      continue
    }
    const radius = clamp(
      Math.max(distance(hand[5], hand[17]), distance(hand[0], hand[9]) * 0.74) * 0.139,
      s * 6,
      s * 27,
    )
    const glove = grad(hand[9].x, hand[9].y, b.x, b.y, shadow, deep)
    for (const [extra, color] of [
      [3 * s, ink],
      [0, glove],
    ]) {
      c.beginPath()
      for (const index of [0, 1, 2, 5, 9, 13, 17]) c.lineTo(hand[index].x, hand[index].y)
      c.closePath()
      c.fillStyle = c.strokeStyle = color
      c.lineWidth = 2 * (radius + extra)
      c.stroke()
      c.fill()
      for (const base of [1, 5, 9, 13, 17]) {
        for (let j = base; j < base + 3; j++) {
          const u = hand[j],
            v = hand[j + 1]
          stroke(u.x, u.y, v.x, v.y, 2 * (radius * (1 - (j - base) * 0.09) + extra), color)
        }
      }
    }
    // Add short knuckle creases so bent fingers read against the palm.
    for (const i of [4, 8, 12, 16, 20]) {
      const u = hand[i - 1],
        v = hand[i - 2]
      const length = distance(u, v) || 1
      const dx = ((u.y - v.y) * radius * 0.55) / length,
        dy = ((v.x - u.x) * radius * 0.55) / length
      stroke(u.x - dx, u.y - dy, u.x + dx, u.y + dy, 2 * s, '#37142b69')
      const p = hand[i],
        q = hand[i - 1]
      stroke((p.x * 2 + q.x) / 3, (p.y * 2 + q.y) / 3, p.x, p.y, radius * 1.55, tip)
    }
  }
}
