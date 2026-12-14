import { character, limbs } from './character.js'
import { eyes, lips } from './face.js'

const blues = {
  azure: ['#a9d9ff', '#529dea', '#245ca9', '#193f79'],
  sky: ['#f2fbff', '#bedef5', '#759fd0', '#496e9d'],
  navy: ['#607fa6', '#30537f', '#1f365b', '#122641'],
}

// Collared shirt in shoulder coordinates, with the neck behind the moving jaw.
function shirt(rig, palette) {
  const { c, bx, by, s, slope, both, path, grad, stroke, oval, cx } = rig
  const [light, base, shade, edge] = palette
  c.save()
  c.translate(bx, by - 12 * s)
  c.scale(s, s)
  c.rotate(slope)
  path(
    'M-345 670 L-321 135 Q-313 40 -261 24 L-107 -38 Q0 -76 107 -38 L261 24 Q313 40 321 135 L345 670Z',
    grad(-295, 10, 290, 157, shade, light, base, shade),
    edge,
    3,
  )
  both(() => {
    path('M173 0 Q268 26 274 80 L251 64 264 91 Q239 53 223 72 L229 32Z', edge + '39')
    path('M253 35 C221 63 238 137 226 202 M30 163 L89 81', null, edge + '66', 2)
    path('M237 56 Q222 118 197 145 L221 89 207 95Z', edge + '52')
    path('M131 -16 L252 29', null, '#ffffff70', 2)
    path('M17 81 L113 -13 128 93 69 54Z', edge + '70')
  })
  // Keep the top of the neck under the chin as the shoulders tilt.
  const dx = ((cx - bx) / s) * Math.cos(slope) - 145 * Math.sin(slope)
  const neck = 'M-86 -49 L' + (dx - 75) + ' -147 H' + (dx + 75) + ' L89 -44 60 7 0 88 -66 4Z'
  path(neck, grad(0, -98, 0, 88, '#744237', '#bc7353', '#efa97d'))
  c.save()
  c.clip(new Path2D(neck))
  path('M-63 -117 L70 -108 Q59 24 -1 55 Q-45 6 -63 -117Z', '#84473238')
  c.restore()
  path('M-17 70L0 84 17 70V680H-17Z', grad(-20, 0, 20, 0, base, light, base), shade, 1)
  for (const x of [-12, 12]) stroke(x, 84, x, 600, 1, '#ffffff88')
  function button(x, y) {
    oval(x + 1, y + 2, 7, 7, edge + '8c')
    oval(x, y, 6.4, 6.4, grad(x, y - 5, x + 3, y + 7, 'white', '#bdd3e6'))
    for (const off of [-1.7, 1.7]) oval(x + off, y, 0.9, 1.3, edge)
  }
  for (let y = 105; y < 620; y += 83) button(0, y)
  both(() => {
    path(
      'M85 -84 Q106 -69 117 -43 L131 76 63 20 Q33 43 2 88 Q56 3 85 -84Z',
      grad(27, -50, 120, 69, shade, light, base),
      edge,
      2.3,
    )
    path('M62 21 Q77 -19 89 -67 Q94 -33 105 -20 Q77 -5 62 21Z', shade + '90')
    path('M111 -38 L125 65 67 16', null, '#ffffff8c', 1.6)
    path(
      'M85 -84 Q81 -26 63 20 L3 87 Q22 33 49 -5 Q79 -43 85 -84Z',
      grad(39, 0, 63, 36, edge, base, light),
      shade,
      1.6,
    )
  })
  button(30, 47)
  c.restore()
}

// Cache the strands in a handful of paths so they stay crisp when zoomed.
function hairStrands() {
  const colors = ['#69452b55', '#ffe7bf3d', '#7953376a', '#583b2b39', '#fff1d25c']
  const layers = colors.map((color, i) => ({ color, width: 0.85 + i * 0.16, shape: new Path2D() }))
  for (let i = 0; i < 157; i++) {
    const x = -151 + i * 1.93,
      y = -112 - Math.cos(x / 83) * 19 + Math.sin(i * 5) * 9
    const bend = 31 * Math.cos(x / 87) + Math.sin(i * 75) * 11
    const { shape } = layers[i % layers.length]
    shape.moveTo(x, y)
    shape.quadraticCurveTo(x + 2 + bend * 0.4, y - 27, x + bend, y - 89)
  }
  for (const k of [-1, 1]) {
    for (let i = 0; i < 28; i++) {
      const x = k * (99 + i * 1.5)
      const { shape } = layers[i % 2 ? 4 : 0]
      shape.moveTo(x, -144)
      shape.quadraticCurveTo(x + k * 24, -87, x + k * 9, 22)
    }
  }
  return layers
}

let strands
function hair({ c, path, grad, yTurn, nod }) {
  c.save()
  c.translate(yTurn * 4, nod * 9)
  const cut =
    'M-130 26 Q-140 -6 -137 -60 L-141 -84 -135 -80 Q-139 -129 -100 -161 L-112 -158 Q-84 -185 -49 -188 L-56 -192 Q-28 -205 3 -203 L0 -208 36 -200 Q65 -199 92 -175 L88 -184 Q124 -157 132 -115 L137 -123 Q145 -83 132 -19 L128 24 119 -6 116 -66 Q112 -117 84 -134 Q45 -140 3 -135 Q-31 -124 -72 -140 Q-115 -117 -118 -65 L-122 -5Z'
  path(cut, grad(-132, -143, 128, -53, '#d0b08b', '#b08861', '#986e4d', '#b49170', '#77563f'), '#75533a', 2)
  c.clip(new Path2D(cut))
  strands ??= hairStrands()
  for (const { color, width, shape } of strands) {
    c.strokeStyle = color
    c.lineWidth = width
    c.stroke(shape)
  }
  path('M-109 -139Q-77 -206 34 -218Q-51 -188 -109 -139Z', '#f1d3be47')
  c.restore()
}

export function presenter(c, frame) {
  const rig = character(c, frame)
  const { cx, cy, s, p, yTurn, nod, path, grad, shade, oval, both } = rig
  const palette = blues[frame.shirt]
  shirt(rig, palette)
  c.save()
  c.translate(cx, cy - 17 * s)
  c.scale(s * 1.09, s * 1.09)
  c.rotate(p.roll * 0.88)
  c.scale(0.918, 1)
  const chin = 199 + 19 * p.jaw + nod * 22
  both((side) => {
    c.translate(128 - yTurn * side * 14, 34 - nod * 29)
    c.rotate(0.09)
    path(
      'M-9 -20C-3 -59 27 -56 23 -26 L19 21 Q18 51 -9 46Z',
      grad(0, -38, 0, 42, '#fbc198', '#cb745c', '#eea581'),
      '#ac5b48',
      2.2,
    )
    path('M3 -23 Q20 -43 13 -9 Q2 -11 10 11 Q3 27 3 9Z', '#994a3e9b')
  })
  const head = `M0 -174 C-89 -181 -136 -138 -133 -49 L-129 22 Q-126 76 -108 118
     C-94 155 -50 ${chin} 0 ${chin} C50 ${chin} 94 155 108 118
     Q126 76 129 22 L133 -49 C136 -138 89 -181 0 -174Z`
  path(head, grad(-130, -45, 113, 88, '#f8bb91', '#ffcea4', '#f2ae86', '#d48162'), '#984e3d', 2.2)
  c.save()
  c.clip(new Path2D(head))
  shade(-23, -58, 161, 176, '#ffdab491')
  shade(0, 149, 151, 90, '#a5625040')
  shade(0, 164, 71, 41, '#ffcfaa8e')
  path('M-145 -70 L-112 -72 Q-137 102 -59 166 Q-100 150 -130 147Z', '#ab5d3d33')
  path('M108 -133 Q102 -68 115 -4 Q104 74 71 97 Q95 116 54 175 L156 149 160 -137Z', '#89453630')
  c.translate(yTurn * 54, nod * 50)
  c.scale(Math.cos(p.yaw * 0.75), Math.cos(p.pitch * 0.52))
  both((side, name) => {
    shade(77, 52, 57, 48, '#d3675475')
    shade(72, 28, 44, 21, '#fff2d861')
    shade(18, 23, 25, 58, '#af51394b')
    const smile = p['smile' + name]
    path('M37 70 Q62 84 70 ' + (115 - smile * 13), null, '#a65b433d', 2.3)
    path('M43 71 Q65 84 74 ' + (108 - smile * 13), null, '#ffdeb044', 2)
  })
  for (const [x, y] of [
    [62, -79],
    [45, -91],
  ])
    path('M' + -x + ' ' + y + 'q' + x + ' -5 ' + x * 2 + ' 0', null, '#ba6c4a41', 1.6)
  eyes(rig)
  c.save()
  c.translate(yTurn * 22, nod * 9)
  shade(0, 75, 39, 15, '#79392c63')
  path(
    'M-4 12 Q-10 35 -30 54 Q-40 71 -21 74 L-5 79 Q5 83 18 73 Q40 71 27 52 Q10 28 6 14 Q0 3 -4 12Z',
    grad(-28, 23, 24, 26, '#cc795d', '#ffc79f', '#ed9c75', '#bd6a50'),
  )
  shade(0, 13, 24, 27, '#ffc99fff')
  shade(-5, 56, 23, 16, '#ffe0c394')
  both(() => {
    path('M12 72 Q21 63 26 71 Q22 76 12 72Z', '#834334')
    path('M30 55 Q41 73 20 75', null, '#a6544385', 2)
  })
  path('M-8 74 Q1 82 10 74', null, '#b3634b', 2)
  c.restore()
  c.translate(yTurn * 3, 116 + p.jaw * 2)
  lips(rig)
  c.restore()
  hair(rig)
  c.restore()
  limbs(rig, {
    cloth: palette[1],
    clothDark: palette[2],
    accent: palette[0],
    ink: palette[3],
    shadow: '#ffc49b',
    deep: '#dc8a66',
    tip: '#f4b18a',
    shoulderWidth: 202,
  })
}
