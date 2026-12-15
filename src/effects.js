export function effects(ctx, colors, output) {
  let particles = [],
    trail = [],
    scheduled = false,
    cursor,
    sentEffects = false
  function schedule() {
    if (!scheduled) output.frames.request(draw)
    scheduled = true
  }
  function draw(now) {
    scheduled = false
    ctx.clearRect(0, 0, innerWidth, innerHeight)
    trail = trail.filter((p) => now - p.time < 680)
    particles = particles.filter((p) => now - p.time < p.life)
    ctx.save()
    ctx.lineCap = 'round'
    for (const [i, p] of trail.entries()) {
      const prev = trail[i - 1]
      const fade = 1 - (now - p.time) / 680
      ctx.globalAlpha = fade
      ctx.shadowColor = ctx.strokeStyle = p.color
      ctx.shadowBlur = 13
      ctx.lineWidth = 8 * fade
      ctx.beginPath()
      if (prev && !p.first) ctx.moveTo(prev.x, prev.y)
      else ctx.moveTo(p.x - 0.1, p.y)
      ctx.lineTo(p.x, p.y)
      ctx.stroke()
    }
    ctx.restore()
    for (const p of particles) {
      const t = (now - p.time) / 1000
      ctx.save()
      ctx.translate(p.x + p.vx * t, p.y + p.vy * t + (p.like ? 0 : 450 * t * t))
      ctx.rotate(p.like ? Math.sin(t * 6) * 0.24 : p.spin * t)
      ctx.globalAlpha = Math.min(1, (p.life - t * 1000) / 400)
      ctx.fillStyle = p.color
      if (p.like) {
        ctx.font = p.size + 'px sans-serif'
        ctx.fillText('👍', 0, 0)
      } else ctx.fillRect(-5, -9, 10, 18 * Math.cos(t * 11))
      ctx.restore()
    }
    const active = !!(particles.length || trail.length)
    if (active || sentEffects) output.copy('effects')
    sentEffects = active
    if (cursor) {
      const { x, y, color, down } = cursor
      ctx.save()
      ctx.beginPath()
      ctx.arc(x, y, down ? 5 : 10, 0, Math.PI * 2)
      ctx.shadowColor = '#111'
      ctx.shadowBlur = 5
      ctx.fillStyle = ctx.strokeStyle = color
      ctx.lineWidth = 2.5
      if (down) ctx.fill()
      else ctx.stroke()
      ctx.restore()
    }
    if (particles.length || trail.length) schedule()
  }
  return {
    cursor(point) {
      cursor = point
      schedule()
    },
    laser(point, color, first) {
      trail.push({ ...point, color, first, time: performance.now() })
      schedule()
    },
    burst(kind, point = { x: innerWidth / 2, y: innerHeight * 0.65 }) {
      const like = kind === 'like'
      const n = like ? 13 : 115
      const speed = Math.min(innerHeight, 900)
      for (let i = 0; i < n; i++) {
        particles.push({
          ...point,
          time: performance.now(),
          life: 1400 + Math.random() * 750,
          like,
          color: colors[i % colors.length],
          spin: Math.random() * 15,
          size: 30 + Math.random() * 40,
          vx: (Math.random() - 0.5) * speed * (like ? 0.65 : 1.7),
          vy: -(Math.random() * 0.75 + 0.28) * speed,
        })
      }
      schedule()
    },
  }
}
