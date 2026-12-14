import { character, limbs } from './character.js'

const lights = { aqua: '#51f5ff', amber: '#ffc955', violet: '#cf99ff' }

export function robot(c, frame) {
  const rig = character(c, frame)
  const { p, cx, cy, bx, by, s, slope, yTurn, nod, path, stroke, grad, oval, shade, both, t } = rig
  const light = lights[frame.lights]
  const rim = '#1e273b',
    steel = '#657992'
  const shell = (y, h) => grad(-90, y, 45, y + h, '#fcffff', '#e8edf8', '#adbcd4', '#727f9e')
  const box = (x, y, w, h, r, color, border, width = 4) => {
    c.beginPath()
    c.roundRect(x, y, w, h, r)
    c.fillStyle = color
    c.fill()
    if (border) {
      c.lineWidth = width
      c.strokeStyle = border
      c.stroke()
    }
  }
  stroke(cx, cy, bx, by, 112 * s, rim)
  stroke(cx, cy, bx, by, 94 * s, steel)
  c.save()
  c.translate(bx, by)
  c.scale(s, s)
  c.rotate(slope)
  both(() => {
    oval(166, 85, 74, 91, rim)
    oval(169, 85, 67, 84, shell(5, 168))
    stroke(208, 59, 208, 99, 14, rim)
    stroke(208, 63, 208, 90, 6, light)
  })
  box(-173, -29, 346, 381, 97, shell(-14, 212), rim, 6)
  oval(0, -13, 98, 27, rim)
  oval(0, -16, 85, 17, light)
  oval(0, -21, 76, 15, steel)
  oval(0, 85, 57, 57, '#ffffffb0')
  oval(0, 81, 57, 57, steel)
  oval(0, 81, 49, 49, rim)
  shade(0, 81, 49, 49, light + '80')
  for (let i = -2; i <= 2; i++) {
    const amp = 5 + (19 - Math.abs(i) * 8) * (0.4 + p.jaw * (1 + 0.38 * Math.sin(t * 22 + i)))
    stroke(i * 13, 81 - amp, i * 13, 81 + amp, 7, light)
  }
  c.restore()
  c.save()
  c.translate(cx, cy - 13 * s)
  c.scale(s, s)
  c.rotate(p.roll)
  c.save()
  c.translate(72 - yTurn * 42, -154 + nod * 22)
  c.rotate(0.24 - 0.3 * p.roll)
  stroke(0, 0, 0, -80, 13, rim)
  stroke(-2, 0, -2, -80, 4, steel)
  oval(0, -80, 23, 23, rim)
  oval(0, -80, 19, 19, grad(-8, -97, 6, -65, '#ffb692', '#ff543f', '#9b2456'))
  shade(0, -80, 28 + p.jaw * 25, 28 + p.jaw * 25, '#ff6f6188')
  oval(-6, -87, 6, 5, '#fff5e9')
  c.restore()
  both((side) => {
    c.translate(198 - side * yTurn * 25, 4 - nod * 30)
    box(-40, -74, 76, 148, 31, rim)
    box(-30, -61, 73, 122, 26, shell(-61, 121), rim)
    box(10, -38, 16, 76, 8, light, rim)
  })
  box(-210, -172, 420, 344, 120, shell(-163, 325), rim, 6)
  c.translate(yTurn * 39, nod * 47)
  c.scale(Math.cos(p.yaw * 0.62), Math.cos(p.pitch * 0.58))
  box(-181, -131, 362, 266, 92, grad(0, -124, 0, 131, '#536079', '#ffffff'))
  box(-177, -124, 354, 251, 89, grad(-31, -120, 10, 140, '#25344b', '#081021', '#12172c'), rim, 6)
  path('M-165 -30Q-158 -114 -80 -113L70 -113Q-136 -93 -165 -30Z', '#ffffff28')
  c.translate(yTurn * 27, nod * 21)
  both((side, name) => {
    const brow = p['brow' + name]
    const open = (1 - p['blink' + name]) * (1 - 0.34 * p['squint' + name])
    c.translate(75 + side * p.gazeX * 20, -9 + p.gazeY * 15)
    shade(0, 0, 47, 24 + open * 38, light + '60')
    const h = 4 + open * 32
    box(-17, -h, 34, h * 2, 17, light)
    if (open > 0.45) oval(-side * 5, -h + 10, 6, 7, '#ffffffac')
    c.translate(0, -57 - brow * 18)
    c.rotate(-brow * 0.34)
    path('M-21 0 Q1 -10 21 0', null, light, 7)
  })
  c.translate(13 * p.jawSide, 54)
  c.scale(1 - p.round * 0.53, 1)
  for (let i = -5; i <= 5; i++) {
    const smile = i < 0 ? p.smileLeft : p.smileRight
    const y = 8 - i * i * (0.28 + smile * 0.88)
    const h = 1 + (p.jaw * 19 + p.round * 9) * Math.sqrt(1 - (i * i) / 26)
    stroke(i * 10, y - h, i * 10, y + h, 7, light)
  }
  c.restore()
  limbs(rig, {
    cloth: '#c0cde0',
    clothDark: steel,
    accent: light,
    ink: rim,
    deep: '#8092ac',
    shadow: '#f3f9ff',
    tip: '#e8f6ff',
  })
}
