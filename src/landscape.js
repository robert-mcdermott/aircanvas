// Cache the environment at the output resolution. Only the character needs
// to be drawn each frame.
export function landscape(w, h, theme) {
  const layer = document.createElement('canvas')
  layer.width = w
  layer.height = h
  const c = layer.getContext('2d')
  if (theme.startsWith('#')) {
    c.fillStyle = theme
    c.fillRect(0, 0, w, h)
    return layer
  }
  let seed = 87
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const sky = c.createLinearGradient(0, 0, 0, h)
  const dusk = theme === 'dusk'
  const colors =
    theme === 'studio'
      ? ['#11162a', '#233455', '#273d50', '#111725']
      : dusk
        ? ['#211b50', '#81549a', '#ff997c', '#301c4b']
        : ['#091633', '#1a4173', '#5bbab7', '#123758']
  colors.forEach((color, i) => sky.addColorStop([0, 0.38, 0.68, 1][i], color))
  c.fillStyle = sky
  c.fillRect(0, 0, w, h)
  if (theme === 'studio') return layer
  const mx = w * 0.225,
    my = h * 0.28,
    r = h * 0.072
  const halo = c.createRadialGradient(mx, my, r * 0.6, mx, my, r * 3.6)
  halo.addColorStop(0, '#fffadb55')
  halo.addColorStop(1, '#fffadb00')
  c.fillStyle = halo
  c.fillRect(0, 0, w, h)
  for (let i = 0; i < 210; i++) {
    const x = random() * w,
      y = random() * h * 0.52,
      size = random() ** 4 * h * 0.0023 + 0.3
    c.fillStyle = 'rgba(234,251,255,' + (0.16 + random() * 0.68) + ')'
    c.beginPath()
    c.arc(x, y, size, 0, Math.PI * 2)
    c.fill()
    if (size > h * 0.0023) {
      c.fillRect(x - size * 0.23, y - size * 3, size * 0.46, size * 6)
      c.fillRect(x - size * 2.3, y - size * 0.23, size * 4.6, size * 0.46)
    }
  }
  c.fillStyle = '#fffae3'
  c.beginPath()
  c.arc(mx, my, r, 0.15, Math.PI * 1.54)
  c.bezierCurveTo(mx - r * 0.16, my - r * 0.2, mx + r * 0.16, my + r * 0.08, mx + r, my + r * 0.15)
  c.fill()
  // Distant peaks and receding bands of mist.
  const hills = dusk
    ? ['#7d5893', '#533c79', '#372960', '#211f46', '#141732']
    : ['#36698a', '#214f74', '#173856', '#112a45', '#0b1d34']
  for (let i = 0; i < hills.length; i++) {
    const ridge = (x) =>
      h *
      (0.5 +
        i * 0.094 +
        0.09 * Math.sin((x / w) * 7 + i * 2) +
        0.034 * Math.cos((x / w) * 21 - i * 3) +
        0.019 * Math.sin((x / w) * 46 + i * 7))
    c.fillStyle = hills[i]
    c.beginPath()
    c.moveTo(0, h)
    for (let x = 0; x < w + 10; x += 8) c.lineTo(x, ridge(x) + random() * 6)
    c.lineTo(w, h)
    c.fill()
    if (i < 2) continue
    for (let x = -10; x < w + 20; x += random() * h * 0.019 + 2) {
      const base = ridge(x) + h * 0.025,
        height = h * (0.04 + random() ** 2 * 0.085) * (i - 1)
      c.beginPath()
      c.moveTo(x, base - height)
      for (const side of [1, -1]) {
        for (let j = 1; j <= 8; j++) {
          c.lineTo(x + side * j * height * 0.019, base - height + (j * height) / 8)
          c.lineTo(x + side * j * height * 0.009, base - height + ((j - 0.4) * height) / 8)
        }
        c.lineTo(x, base)
        c.lineTo(x, base - height)
      }
      c.fill()
    }
  }
  return layer
}
