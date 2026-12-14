// The example is drawn separately from the photo, so erasing and clearing still work.
export function demoLayout(w, h) {
  const aspect = w / h
  const scale = Math.min(w / 1540, h / 940)
  const portrait = aspect < 1.05
  const finger = {
    x: w * 0.5 + (0.561 - 0.5) * Math.max(w, (h * 1672) / 941),
    y: h * 0.5 + (0.446 - 0.5) * Math.max(h, (w * 941) / 1672),
  }
  const x = portrait ? w * 0.61 : w * 0.775
  const y = portrait ? h * 0.695 : h * 0.34
  return { x, y, scale: portrait ? Math.min(w / 810, h / 1550) : scale, finger, portrait }
}

export function drawDemo(ctx, w, h) {
  const { x, y, scale, finger, portrait } = demoLayout(w, h)
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(scale, scale)
  ctx.lineJoin = ctx.lineCap = 'round'
  const mint = '#63ffda',
    yellow = '#ffdf64',
    lilac = '#be9aff'
  function line(color, width, data) {
    ctx.strokeStyle = ctx.shadowColor = color
    ctx.shadowBlur = 10 * scale
    ctx.lineWidth = width
    ctx.stroke(new Path2D(data))
  }
  if (!portrait) {
    ctx.save()
    ctx.translate((finger.x - x) / scale, (finger.y - y) / scale)
    const stretch = (x - finger.x) / scale
    ctx.scale((stretch - 172) / 240, 1)
    line(
      mint,
      6,
      'M0 0 C-3 -77 61 -164 124 -133 C170 -109 114 -33 89 -62 C53 -103 165 -166 239 -101 M224 -144 Q238 -111 241 -98 Q217 -95 193 -93',
    )
    ctx.restore()
    ctx.save()
    ctx.translate((finger.x - x) / scale, (finger.y - y) / scale)
    ctx.shadowBlur = 18 * scale
    ctx.shadowColor = ctx.fillStyle = mint
    ctx.beginPath()
    ctx.arc(0, 0, 10, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#efffff'
    ctx.beginPath()
    ctx.arc(0, 0, 6, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  }
  ctx.save()
  ctx.rotate(0.18)
  line(
    yellow,
    7,
    'M-38 72 C-42 36 -81 35 -81 -18 C-81 -63 -47 -97 1 -97 C51 -96 84 -62 81 -15 C78 33 42 41 37 69 Q2 76 -38 72',
  )
  line(
    yellow,
    5,
    'M-15 70 C-16 40 -19 -16 -34 -12 C-51 -6 -23 25 -3 -4 C14 23 43 -9 29 -14 C12 -18 9 44 9 68',
  )
  line(yellow, 7, 'M-31 91 Q0 95 32 88 M-26 110 Q0 114 23 108 M-10 127 Q0 132 10 125')
  line(
    yellow,
    6,
    'M-3 -129 L-6 -165 M-64 -112 L-85 -143 M-109 -68 L-145 -84 M-113 -8 L-148 -5 M-94 46 L-118 64 M66 -113 L86 -148 M106 -71 L140 -88 M114 -8 L149 -6 M95 47 L120 63',
  )
  ctx.restore()
  ctx.save()
  ctx.rotate(-0.08)
  ctx.textAlign = 'center'
  ctx.fillStyle = 'white'
  ctx.shadowColor = '#ffffff60'
  ctx.shadowBlur = 9 * scale
  ctx.font = '700 113px Caveat, cursive'
  ctx.fillText('Big idea!', 0, 253, 415)
  line(mint, 6, 'M-177 300 Q-11 277 165 301 Q56 296 -58 316')
  ctx.restore()
  line(lilac, 5, 'M-199 102 Q-197 139 -166 142 Q-196 144 -202 178 Q-203 146 -233 141 Q-204 139 -199 102 Z')
  line(lilac, 4, 'M-247 78 Q-246 98 -229 99 Q-246 101 -248 118 Q-250 100 -265 99 Q-249 97 -247 78 Z')
  ctx.translate(5, -22)
  line(lilac, 5, 'M211 91 Q212 122 238 125 Q211 129 207 157 Q206 129 181 126 Q208 121 211 91 Z')
  ctx.restore()
}
