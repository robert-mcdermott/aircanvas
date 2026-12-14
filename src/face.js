import { clamp } from './geometry.js'

// Draw the eyelids independently and clip each moving iris to its aperture.
export function eyes(rig, peanut = false) {
  const { c, p, both, grad, path, oval, shade, yTurn } = rig
  both((side, name) => {
    const smile = p['smile' + name]
    const brow = p['brow' + name]
    const open = clamp((1 - p['blink' + name]) * (1 - 0.38 * p['squint' + name] - 0.18 * smile), 0, 1.25)
    c.translate(peanut ? 46 : 62, 0)
    c.scale(1 - 0.15 * side * yTurn, peanut ? 0.94 : 0.85)
    const line = peanut ? '#59311e' : '#653833'
    shade(0, -6, 49, 34, peanut ? '#6336199c' : '#83382e70')
    c.save()
    // Keep the thicker Peanut brows above the eyelids on a deep frown.
    c.translate(0, peanut ? -3 - brow * (brow < 0 ? 6 : 14) : -brow * 17)
    c.rotate(-0.13 * brow)
    if (peanut) {
      c.rotate(side * -0.09 - 0.08)
      path(
        'M-34 -23 L-30 -14 Q-16 -13 6 -19 L33 -20 L20 -26 Q7 -30 -34 -23Z',
        grad(-28, -20, 32, -23, '#4a2a19', '#57351b', '#895732'),
      )
      path('M-31 -20 L-20 -24 M-21 -19 L-9 -24 M14 -24 L25 -23', null, '#bc834656', 1.5)
    } else {
      path(
        'M-41 -24C-28 -37 1 -44 27 -34L46 -23Q23 -34 -6 -27L-33 -17Q-40 -16 -41 -24Z',
        grad(-34, -30, 39, -26, '#a16f49', '#876041', '#b38a62'),
      )
      for (let i = 0; i < 13; i++) {
        const x = -37 + i * 5,
          y = -32 + Math.pow((x - 3) * 0.068, 2)
        path('M' + x + ' ' + y + 'q7 -6 13 -4', null, '#54312280', 1.4)
      }
    }
    c.restore()
    const a = 16 * open,
      b = 13 * open
    const upper = peanut
      ? `M-30 3 C-21 ${-a * 0.86} 21 ${-a - 5} 31 1`
      : `M-30 3 C-18 ${-a - 3} 12 ${-a - 6} 31 1`
    const bottom = 'C13 ' + (b + 3) + ' -14 ' + (b + 1) + ' -30 3'
    if (open < 0.12) {
      path('M-30 2 Q1 14 32 2', null, line, 3.4)
      return
    }
    const eye = upper + ' ' + bottom + 'Z'
    c.save()
    c.clip(new Path2D(eye))
    path(eye, grad(0, -15, 0, 11, '#b39291', '#fffdfa', '#fff6ec'))
    const x = side * p.gazeX * 12 - 1.5,
      y = p.gazeY * 7
    const iris = peanut ? 13 : 13.2
    oval(x, y, iris, iris + 1, '#2b3443')
    oval(
      x,
      y,
      iris - 1.7,
      iris - 0.7,
      grad(0, -10, 0, 10, '#23313e', peanut ? '#427da7' : '#475a66', peanut ? '#8fc9e7' : '#6e8a96'),
    )
    oval(x, y - 0.7, 6.4, 7.6, '#131725')
    oval(x - 4 * side, y - 5.5, 2.6, 2.6, '#fffffff5')
    oval(x + side * 5.4, y + 4.4, 1.5, 1.5, '#ffffffcb')
    c.restore()
    path(upper, null, line, peanut ? 3 : 2.8)
    path('M31 1 ' + bottom, null, peanut ? '#8245298a' : '#a05a4f8a', 1.8)
    if (peanut) {
      path('M-18 13 Q5 21 27 10 M28 6L36 8', null, '#894a278c', 2)
    } else {
      path('M-25 -5Q-3 ' + (-a - 17) + ' 32 -2', null, '#9a59469a', 1.65)
      path('M-22 16 Q5 25 28 12 M29 7 Q38 10 44 6', null, '#a55c494d', 1.7)
      path('M-20 13 Q4 20 19 12', null, '#ffe3cd99', 2)
    }
  })
}

export function lips(rig, peanut = false) {
  const { c, p, path, oval, shade, grad } = rig
  const smile = (p.smileLeft + p.smileRight) / 2
  const w = (peanut ? 58 : 55) * (1 + smile * 0.17) * (1 - 0.44 * p.round)
  const l = (peanut ? 1 : -6) - p.smileLeft * 18,
    r = (peanut ? -3 : -6) - p.smileRight * 18
  const gap = p.jaw * (peanut ? 48 : 38) + p.round * 9 + Math.max(0, smile - 0.25) * 16
  const top = -p.jaw * 6 - p.round * 6
  const bottom = top + gap
  c.save()
  c.translate(p.jawSide * 13, p.jaw * 3)
  const dark = peanut ? '#8d2240' : '#7e3c3a'
  const high = peanut ? '#d95669' : '#cf796e'
  const thick = peanut ? 11 : 10
  const left = `${-w} ${l}`
  const right = `${w} ${r}`
  const inside = `M${left} C${-w * 0.6} ${top} ${w * 0.6} ${top} ${right}`
  const lowerEdge = bottom * 1.34 + 1
  const below = ` C${w * 0.48} ${lowerEdge} ${-w * 0.48} ${lowerEdge} ${left}`
  const crest = top - thick
  const base = bottom * 1.36 + thick * 1.55
  shade(0, gap + thick + 4, w * 0.76, 11, peanut ? '#50220755' : '#8a483d62')
  path(
    `M${left} C${-w * 0.48} ${crest + 1} -17 ${crest - 4} 0 ${crest + 1}
     C17 ${crest - 4} ${w * 0.48} ${crest + 1} ${right} L0 ${top + 2} Z`,
    grad(0, crest, 0, top, high, dark),
  )
  path(
    `M${left} Q0 ${bottom * 1.56} ${right} C${w * 0.51} ${base} ${-w * 0.51} ${base} ${left}`,
    grad(0, bottom, 0, bottom + thick + 3, high, peanut ? '#ff849d' : '#eb998a', high),
  )
  if (gap > 1.5) {
    const opening = inside + below + 'Z'
    path(opening, '#451c29', dark, 1.7)
    c.save()
    c.clip(new Path2D(opening))
    oval(0, bottom + 5, w * 0.63, gap * 0.46, '#ca586b')
    path(
      'M-52 -28H52V' + (top + 4) + ' Q0 ' + (top + 14) + ' -52 ' + (top + 4) + 'Z',
      grad(0, top - 6, 0, top + 11, '#c9b0a4', '#fffef6'),
    )
    c.restore()
  }
  path(inside, null, peanut ? '#642234' : '#71352e', 2.6)
  if (peanut) {
    shade(-w, l, 11, 10, '#64341199')
    shade(w, r, 11, 10, '#64341199')
    path(`M${-w - 3} ${l - 6} q-5 6 -2 13 M${w + 3} ${r - 6} q5 6 2 13`, null, '#81471c88', 2.3)
  } else {
    oval(-5, bottom + thick * 0.56, w * 0.27, 1.15, '#ffd1bb91')
    shade(-w, l, 8, 7, '#83463685')
    shade(w, r, 8, 7, '#83463685')
  }
  c.restore()
}
