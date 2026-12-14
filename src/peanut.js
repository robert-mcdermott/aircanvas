import { character, limbs } from './character.js'
import { eyes, lips } from './face.js'

let shell
// Bake a repeating set of irregular, recessed cells once. Scroll this texture
// inside the silhouette to turn the shell without rotating the light source.
function shellTexture() {
  if (shell) return shell
  shell = document.createElement('canvas')
  shell.width = 920
  shell.height = 1540
  const c = shell.getContext('2d')
  c.scale(2, 2)
  let seed = 719
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  c.fillStyle = '#e4b971'
  c.fillRect(0, 0, 460, 770)
  for (let j = 0; j < 23; j++)
    for (let i = 0; i < 15; i++) {
      const x = i * 34 + (j % 2) * 16 + random() * 11 - 15,
        y = 36 * j + random() * 10 - 6
      const r = 13 + random() * 5
      c.save()
      c.translate(x, y)
      c.rotate(random() * 0.5 - 0.25)
      c.scale(1, 1.26)
      const g = c.createRadialGradient(-1, -3, 2, 0, 0, r * 1.2)
      g.addColorStop(0, random() < 0.48 ? '#965b22' : '#b67a39')
      g.addColorStop(0.65, '#c38b3e')
      g.addColorStop(1, '#f5cd7c')
      c.fillStyle = g
      c.beginPath()
      for (let k = 0; k < 7; k++) {
        const a = (k * Math.PI * 2) / 7
        const length = r * (0.78 + random() * 0.35)
        c.lineTo(Math.cos(a) * length, Math.sin(a) * length)
      }
      c.closePath()
      c.lineJoin = 'round'
      c.strokeStyle = g
      c.lineWidth = 5
      c.stroke()
      c.fill()
      c.restore()
    }
  for (let i = 0; i < 35000; i++) {
    c.fillStyle = random() > 0.5 ? '#fff2ae42' : '#6b371b33'
    c.fillRect(random() * 460, random() * 770, random() * 1.7 + 0.4, random() * 2.5 + 0.8)
  }
  return shell
}

function beanie({ c, t, path, oval, grad, yTurn }) {
  c.save()
  c.translate(-yTurn * 11, -120)
  const top = 'M-112 15C-102 -119 98 -123 112 15 Q2 -10 -112 15Z'
  path(top, '#ff9135', '#502b35', 3)
  c.save()
  c.clip(new Path2D(top))
  c.translate(yTurn * 64, 0)
  path('M-182 -108H4L-24 22H-170Z', '#8d43d5')
  path('M-4 -95 Q-55 -69 -50 14 L41 12 Q44 -72 -4 -95Z', '#ffdf42')
  path('M36 -100 Q95 -52 89 10 L197 20 198 -90Z', '#ef4748')
  c.restore()
  path(top, grad(-100, -72, 86, 0, '#fffae556', '#ffffff00', '#55110754'))
  path('M-111 13 Q-4 -14 111 13 L111 27 Q7 -2 -112 27Z', '#241d29')
  for (let i = -3; i <= 3; i++) oval(i * 25, 8 + i * i * 0.71, 1.8, 1.8, '#f2d57b')
  oval(0, -86, 15, 8, '#b32c23')
  path('M0 -90 V-115', null, '#39212c', 6)
  c.translate(0, -115)
  const a = t * 10
  c.scale(1, 0.18)
  c.rotate(a)
  path('M0 0 Q-44 -42 -164 -19 Q-171 22 -3 10 Q90 55 165 16 Q167 -20 0 0Z', '#283340', '#181b2b', 6)
  c.restore()
  oval(-yTurn * 11, -235, 10, 9, grad(0, -244, 0, -226, '#ff9b50', '#d43121'))
}

function westernHat({ c, grad, path, yTurn }) {
  c.save()
  c.translate(-yTurn * 9, -128)
  c.rotate(-0.055)
  path(
    'M-129 5 C-125 -56 -107 -113 -73 -113 C-52 -115 -23 -89 1 -91 C22 -90 40 -114 66 -109 Q110 -109 119 9Z',
    grad(-120, -66, 118, -37, '#20191a', '#564032', '#211818', '#413126', '#151115'),
    '#171114',
    5,
  )
  path('M-105 -56Q-93 -110 -67 -103Q-25 -81 -7 -84 Q-85 -76 -105 -56Z', '#c0794736')
  path('M-122 -22Q-4 -6 118 -32L133 4 -125 19Z', '#100f12')
  path(
    'M-239 -25 C-192 2 -82 -13 -6 -8 Q155 1 232 -37 C197 12 139 33 107 38 Q9 13 -112 43 C-176 48 -219 25 -239 -25Z',
    grad(0, -30, 3, 38, '#604332', '#241819', '#0f0c11'),
    '#110e13',
    4,
  )
  path('M-235 -22 Q-199 -2 -142 -8 Q-19 -11 39 -7 Q160 -4 226 -33', null, '#99704a', 3)
  c.restore()
}

function poncho({ path, grad, oval, stroke, c }) {
  path(
    'M-102 107 L-189 175 -160 302 -130 280 -90 347 -69 334 -59 371 132 349 158 365 184 189 98 113Z',
    grad(-185, 220, 170, 186, '#19161b', '#49372b', '#21191b', '#372921'),
    '#19161a',
    4,
  )
  path(
    'M-117 99 Q-56 126 112 118 L147 159 88 228 Q-2 171 -155 168Z',
    grad(0, 112, 0, 209, '#473529', '#21191a'),
  )
  path('M-158 175 Q-38 181 50 223 L-66 300Z', '#2119198c')
  path('M150 172 Q79 237 134 352 L164 354Z', '#181316')
  path('M-117 198 L-71 297 -24 249 32 304 79 257 101 282', null, '#9e7451', 5)
  path('M-92 144 Q19 190 101 148', null, '#886141', 4)
  c.save()
  c.translate(67, 200)
  oval(0, 0, 30, 30, '#211718')
  oval(0, 0, 26, 26, '#9a7550')
  oval(0, 0, 22, 22, '#504139')
  const silver = grad(-18, -18, 18, 25, '#fff6c6', '#9f7948', '#ffdfa1')
  for (let i = 0; i < 3; i++) {
    stroke(0, -24, 0, 24, 8, silver)
    oval(0, -24, 4, 4, '#f3d694')
    oval(0, 24, 4, 4, '#f3d694')
    c.rotate(Math.PI / 3)
  }
  oval(0, 0, 10, 10, silver)
  c.restore()
}

export function peanut(c, frame) {
  const rig = character(c, frame)
  const { p, cx, cy, s, yTurn, nod, slope, bx, grad, path, shade } = rig
  const cowboy = frame.hat === 'cowboy'
  c.save()
  c.translate(cx, cy + 3 * s)
  c.scale(s * 1.09, s * 1.09)
  c.rotate(0.67 * p.roll + 0.13 * slope)
  const bend = (bx - cx) / s + Math.sin(p.roll) * 127
  const shape = `M0 -180 C-123 -180 -159 -56 -116 49
    C-84 131 ${bend - 146} 160 ${bend - 130} 264
    C${bend - 120} 410 ${bend + 129} 422 ${bend + 131} 256
    C${bend + 140} 168 88 118 114 43 C156 -76 119 -180 0 -180Z`
  path(shape, '#e6b86f', '#764123', 4)
  c.save()
  c.clip(new Path2D(shape))
  c.drawImage(shellTexture(), -230 + yTurn * 88, -300 + nod * 76, 460, 770)
  path(shape, grad(-138, 0, 137, 0, '#4c220fa1', '#ffe79650', '#fff7b241', '#85501936', '#48200eab'))
  shade(-50, -75, 148, 164, '#fff2a975')
  shade(0, 87, 149, 78, '#ffed9985')
  shade(7, -148, 164, 91, '#4c230c80')

  c.translate(yTurn * 76, -54 + nod * 48)
  c.scale(Math.cos(p.yaw * 0.82), Math.cos(p.pitch * 0.5))
  shade(0, 0, 118, 55, '#fff2c3b8')
  eyes(rig, true)
  c.translate(yTurn * 6, 61 + p.jaw * 6)
  shade(0, 0, 79, 48, '#ffdea48c')
  lips(rig, true)
  c.restore()
  if (cowboy) {
    c.save()
    c.translate(bend * 0.64, 0)
    poncho(rig)
    c.restore()
  }
  c.translate(0, nod * 37)
  if (cowboy) westernHat(rig)
  else beanie(rig)
  c.restore()
  limbs(rig, {
    cloth: cowboy ? '#49372b' : '#ca8f48',
    clothDark: cowboy ? '#21191b' : '#975929',
    accent: cowboy ? '#dbac69' : '#ffdc91',
    ink: '#422416',
    deep: '#ad6c2a',
    shadow: '#eab970',
    tip: '#f5d698',
    shoulderWidth: 89,
  })
}
