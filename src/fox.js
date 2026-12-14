import { clamp, distance } from './geometry.js'

const coats = {
  ember: ['#ffbd5b', '#f77737', '#b43328', '#7c2525', '#fff9df', '#ffd4a2', '#253049', '#141b33', '#66f6d5'],
  frost: ['#f4fbff', '#c4e6f6', '#8ca2d5', '#525b99', '#ffffff', '#cae2ff', '#3b3267', '#201b40', '#ffb9fa'],
  dusk: ['#7e799c', '#494664', '#29253d', '#1a172d', '#fce6cc', '#d39d8b', '#224151', '#102337', '#ffcd6c'],
}

// Draw the rig in local head coordinates. The cranium, ears, eyes and muzzle
// have different depths, so they travel different distances during a turn.
export function fox(c, frame) {
  const { w, h, pose: p, coat, framing, offset, body, hands, t } = frame
  const [light, fur, shadow, deep, cream, beige, cloth, clothDark, accent] = coats[coat]
  const ink = '#201928'
  const s = Math.min(h / 750, w / 570) * framing * p.zoom
  const edge = Math.min(w * 0.45, s * 186)
  const cx = clamp(w * (0.5 + offset) + p.x * s * 230, edge, w - edge)
  const cy = h * 0.47 + p.y * s * 135 + Math.sin(t * 2.6) * 1.9 * s
  const yTurn = Math.sin(p.yaw),
    nod = Math.sin(p.pitch)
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
  c.save()
  c.translate(bx, by)
  c.scale(s, s)
  c.rotate(slope)
  const jacket = grad(-220, 50, 230, 120, clothDark, cloth, clothDark)
  path(
    'M-281 690 L-251 99 Q-244 18 -167 -9 L-97 -43 97 -43 171 -9 Q244 18 251 99 L281 690Z',
    jacket,
    '#111627',
    6,
  )
  both(() => {
    path('M138 0 Q202 57 214 254 L181 231 Q184 71 138 0', '#0002')
    path('M241 68 Q229 15 161 -9 L157 0 Q214 25 241 68', accent)
    path('M0 30 C61 7 153 23 195 -45 Q222 -110 131 -126 L0 -142Z', cloth, '#101328', 6)
    path('M0 24 C69 4 166 -6 180 -67 Q145 -29 82 -63 L0 -85Z', clothDark)
    path('M55 13 Q139 13 178 -26', null, '#586881', 3)
    oval(76, 17, 11, 9, '#101226')
    path('M76 15 Q98 72 83 132', null, accent, 7)
    stroke(83, 128, 81, 146, 8, '#a0b4c6')
  })
  c.translate(0, 101)
  path('M-28 18C-17 1 1 -32 8 -30C14 -29 1 21 11 21C17 21 24 9 31 0M-30 10C-14 3 1 -1 21 -3', null, accent, 7)
  c.restore()

  c.save()
  c.translate(cx, cy)
  c.scale(s, s)
  c.rotate(p.roll)
  const jaw = p.jaw * 21
  // Chest ruff and articulated ears
  path(
    'M-104 108 L-112 171 -81 166 -64 210 -48 198 0 230 53 195 61 205 90 168 112 174 102 109Z',
    grad(0, 150, 0, 223, shadow, beige, cream),
  )
  both((side, name) => {
    c.translate(133 - yTurn * side * 36, -102 - nod * 38)
    c.rotate(0.05 + p['brow' + name] * -0.125 + p['blink' + name] * 0.05 + Math.sin(t * 2.6 + side) * 0.016)
    c.scale(1 - yTurn * side * 0.25, 1)
    path(
      'M-99 5 C-79 -72 13 -147 48 -152 Q75 -152 77 -120 Q100 3 49 108Z',
      grad(0, -150, 0, 22, ink, deep, fur),
      ink,
      5,
    )
    path('M-67 -11 Q-12 -111 48 -123 Q75 -53 41 47Z', grad(50, -127, 0, 35, '#5e273e', '#fb9681', '#ffd4a7'))
    path('M-43 -41 Q8 -88 39 -102 L28 -73 47 -78 24 -31 43 -39 29 33Z', grad(0, -100, 0, 8, cream, beige))
    path('M-87 -12 Q-48 -102 43 -150 Q-18 -110 -51 -31Z', light)
  })
  c.translate(0, nod * 10)
  c.scale(1 - Math.abs(yTurn) * 0.06, 1)
  const head =
    'M0 -176 C119 -176 184 -113 195 -25 L219 -10 203 -3 233 28 213 27 239 60 212 57 224 79 Q191 83 167 113 C110 158 47 ' +
    (184 + jaw) +
    ' 0 ' +
    (184 + jaw) +
    ' C-50 ' +
    (184 + jaw) +
    ' -124 163 -173 115 L-225 79 -212 57 -239 60 -213 27 -233 28 -203 -3 -219 -10 -195 -25 C-184 -113 -119 -176 0 -176Z'
  path(head, grad(-28, -177, 35, 145, light, fur, fur, shadow), deep, 4)
  c.save()
  c.clip(new Path2D(head))
  c.translate(yTurn * 82, nod * 72)
  // Contrasting cheek patches taper into the bridge of the nose.
  both(() => {
    path(
      'M-1 46 Q20 34 45 65 Q122 88 161 16 L160 32 Q209 -17 255 -23 L365 -13 369 300 -2 300Z',
      grad(0, 55, 0, 194, cream, cream, beige),
    )
    path('M117 99 Q159 92 192 54 L177 86 207 74 Q167 119 117 123Z', '#ffffff70')
    path('M115 -88 Q150 -54 146 -20 L136 -39 133 -18 Q129 -56 95 -78Z', shadow + '68')
    oval(124, 50, 26, 11, '#f378664d', -0.22)
  })
  c.restore()
  // Swept forelock
  c.save()
  c.translate(yTurn * 48, nod * 32)
  path(
    'M-94 -145 Q-72 -192 -15 -208 L-25 -182 Q24 -201 59 -182 L30 -171 Q62 -165 92 -134 Q36 -155 0 -116 L2 -140 Q-41 -154 -69 -120 L-63 -147Z',
    grad(0, -204, 0, -117, light, fur),
  )
  path('M-66 -157 L-34 -186 -41 -168 Q0 -191 30 -182 Q-15 -178 -46 -155Z', '#ffffff50')
  c.restore()
  c.save()
  c.translate(yTurn * 101, nod * 81)
  c.scale(Math.cos(p.yaw * 0.77), Math.cos(p.pitch * 0.72))
  both((side, name) => {
    c.translate(85, -1)
    c.scale(1 - side * yTurn * 0.18, 1)
    const brow = p['brow' + name],
      smile = p['smile' + name]
    const lift = -brow * 24
    c.save()
    c.translate(0, lift)
    c.rotate(-brow * 0.2)
    path('M-48 -58 Q-16 -108 28 -84 Q48 -75 46 -52 Q4 -82 -48 -58Z', cream)
    path('M-43 -55 Q-16 -83 23 -65 Q33 -59 38 -50 Q6 -65 -30 -44 Q-48 -36 -43 -55Z', ink)
    c.restore()
    const open = clamp(
      (1 - p['blink' + name]) * (1 - 0.32 * p['squint' + name] - 0.14 * Math.max(smile, 0)),
      0.018,
      1.14,
    )
    if (open < 0.16) {
      path('M-42 5 Q0 22 44 -4 L51 -11', null, ink, 7)
      return
    }
    const bottom = 46 * open,
      top = 49 * open
    const lid = 'M-42 5 C-42 ' + -top + ' 21 ' + (-top - 9) + ' 43 -5'
    const eye = lid + ' C41 ' + bottom + ' -21 ' + (bottom + 13) + ' -42 5Z'
    c.save()
    c.clip(new Path2D(eye))
    path(eye, grad(0, -36, 0, 36, '#a797ab', '#fffaf2', '#fff'))
    const gx = -6 + side * p.gazeX * 16,
      gy = p.gazeY * 11
    oval(gx, gy, 30, 36, ink)
    oval(gx, gy, 25, 32, grad(0, -19, 0, 31, '#101628', '#256271', accent))
    oval(gx, gy - 4, 17, 24, '#10111e')
    oval(gx - side * 10, gy - 14, 8.5, 9.5, 'white')
    oval(gx + side * 10, gy + 11, 4, 4, '#eafffa')
    c.restore()
    path(lid + ' Q49 -5 53 -13', null, ink, 7)
    path('M43 -5 C41 ' + bottom + ' -21 ' + (bottom + 13) + ' -42 5', null, ink, 3)
  })
  c.restore()
  // Project the muzzle farther than the eye plane.
  c.translate(yTurn * 122, nod * 82)
  c.scale(Math.cos(p.yaw * 0.65), 1)
  const smile = (p.smileLeft + p.smileRight) / 2
  const span = (43 + smile * 22) * (1 - 0.62 * p.round)
  const opening = clamp(p.jaw * 66 + smile * 13 + p.round * 8, 0, 71)
  both(() => {
    oval(33, 64, 49, 29, cream, 0.11)
    for (const [x, y] of [
      [45, 60],
      [58, 68],
      [38, 74],
    ])
      oval(x, y, 2.6, 2.6, deep + '8a')
  })
  c.save()
  c.translate(p.jawSide * 14, 97)
  const l = -18 * p.smileLeft,
    r = -18 * p.smileRight
  const lips = 'M' + -span + ' ' + l + ' Q0 ' + (14 - p.round * 28) + ' ' + span + ' ' + r
  const mouth = lips + ' Q0 ' + (14 + opening * 1.63) + ' ' + -span + ' ' + l + 'Z'
  if (opening > 2) {
    path(mouth, '#43162e', ink, 4)
    c.save()
    c.clip(new Path2D(mouth))
    oval(0, opening * 0.88, span * 0.81, opening * 0.44, '#f47787')
    path('M-63 -20 H63 L40 6 Q0 19 -40 6Z', '#fff6df')
    c.restore()
  }
  path(lips, null, ink, 5)
  c.restore()
  path(
    'M-33 47 C-34 29 34 28 33 47 Q32 62 0 75 Q-32 62 -33 47Z',
    grad(0, 33, 0, 70, '#594353', ink, '#13121e'),
    ink,
    3,
  )
  oval(-9, 44, 11, 4, '#ffffff62', -0.08)
  c.restore()

  limbs(c, { hands, body, bx, by, s, slope, cloth, clothDark, accent, ink, deep, stroke, oval, grad, shadow })
}

function limbs(
  c,
  { hands, body, bx, by, s, slope, cloth, clothDark, accent, ink, deep, stroke, oval, grad, shadow },
) {
  const arms = [-1, 1].map((side) => {
    const shoulder = { x: bx + side * s * 162, y: by + side * s * 162 * slope + s * 45 }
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
    const e =
      elbow?.visibility > 0.45 && b
        ? elbow
        : {
            x: a.x + side * 122 * s,
            y: b ? Math.max(a.y + 96 * s, (a.y + b.y) / 2 + 115 * s) : a.y + 410 * s,
          }
    if (!b) continue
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
      stroke((p.x * 2 + q.x) / 3, (p.y * 2 + q.y) / 3, p.x, p.y, radius * 1.55, '#ffead3')
    }
  }
}
