import { FrameClock } from './frames.js'

function resume(video) {
  if (video.srcObject?.active && video.paused) video.play().catch(() => {})
}

// A second window for OBS. Share the live stream, copy transparent layers only
// when they change, and keep all controls and the tracking reticle in the studio.
export class Output {
  constructor(status) {
    this.studio = status.ownerDocument
    this.frames = new FrameClock(this.studio.defaultView)
    this.status = status
    this.hint = status.textContent
    this.draws = 0
  }
  open() {
    if (this.active()) {
      this.win.focus()
      return true
    }
    const win = window.open('', '_blank', 'popup,width=1280,height=720')
    if (!win) return false
    this.detach()
    this.win = win
    const doc = (this.doc = win.document)
    doc.title = 'AirCanvas Output'
    const style = doc.createElement('style')
    style.textContent = `
      body { margin:0; background:#000; overflow:hidden; cursor:none }
      main { position:absolute; top:50%; left:50%; overflow:hidden;
        background:radial-gradient(#ffffff15 1px,transparent 1px) center / 24px 24px,#16191f }
      main > * { position:absolute; inset:0; width:100%; height:100%; object-fit:cover }
      .mirror { transform:scaleX(-1) }
      #shade { background:black; opacity:0 }
      @media(max-aspect-ratio:21/20) { #demo { object-position:31% center } }
    `
    doc.head.append(style)
    const stage = doc.createElement('main')
    doc.body.append(stage)
    for (const id of ['demo', 'camera', 'avatar', 'shade', 'ink', 'effects']) {
      stage.append(this.studio.getElementById(id).cloneNode(false))
    }
    const video = doc.getElementById('camera')
    video.muted = true
    const toggle = () => {
      if (doc.fullscreenElement) doc.exitFullscreen()
      else doc.documentElement.requestFullscreen?.()
    }
    win.ondblclick = toggle
    win.onkeydown = (e) => {
      if (e.key.toLowerCase() === 'f') toggle()
    }
    win.onresize = () => this.layout()
    this.frames.setOutput(win)
    win.addEventListener(
      'pagehide',
      () => {
        if (this.doc === doc) this.detach()
      },
      { once: true },
    )
    this.layout()
    this.background()
    this.copy('ink')
    this.monitor()
    this.timer = setInterval(() => this.monitor(), 1000)
    return true
  }
  detach() {
    clearInterval(this.timer)
    this.frames.setOutput(null)
    this.win = this.doc = this.sample = null
    this.issue = ''
    this.status.textContent = this.hint
  }
  // Measure progress in the browser only. OBS and the meeting client run
  // outside this page and may still drop frames after window capture.
  monitor() {
    if (!this.active()) return this.detach()
    const camera = this.studio.getElementById('camera')
    const video = this.doc.getElementById('camera')
    const avatar = !this.studio.getElementById('avatar').hidden
    const stream = camera.srcObject
    const quality = video.getVideoPlaybackQuality?.()
    const count = avatar ? this.draws : quality && quality.totalVideoFrames - quality.droppedVideoFrames
    const time = this.studio.defaultView.performance.now()
    const prev = this.sample
    const same = prev && stream === prev.stream && avatar === prev.avatar
    const sample = { time, stream, avatar, count, input: camera.currentTime, playback: video.currentTime }
    this.sample = sample
    const hidden = this.doc.hidden
    const live = stream?.active && !camera.hidden && !video.hidden && !avatar && video.srcObject === stream
    let message = 'Output open'
    let warning = ''

    const paused = live && video.paused
    if (stream?.active) resume(camera)
    if (live) resume(video)
    if (same && (live || avatar)) {
      const elapsed = time - prev.time
      const fps = Math.round(((count - prev.count) * 1000) / elapsed)
      const moving = count > prev.count || (live && !count && sample.playback > prev.playback)
      const sourceStuck = stream?.active && sample.input === prev.input
      message = avatar ? 'Avatar' : 'Camera'
      if (moving) message += fps > 0 ? ' · ' + fps + ' fps' : ' · Playing'
      if (sourceStuck && (!live || !moving)) warning = 'Camera input stalled'
      else if (!moving && !hidden) {
        warning = avatar ? 'Avatar rendering stalled' : 'Camera playback stalled'
        // Rebind only the existing, explicitly visible stream, once per stall.
        // Never acquire a camera or attach a raw feed in avatar mode.
        sample.stalls = (prev.stalls || 0) + 1
        if (live && sample.stalls === 2) {
          video.srcObject = stream
          resume(video)
        }
      }
      if (elapsed > 2500) warning ||= 'Browser update delayed'
      if (paused) warning ||= 'Camera playback paused'
    }
    if (hidden) warning = 'Output hidden'
    if (warning) this.issue = warning + ' at ' + new Date().toLocaleTimeString()
    this.status.textContent = hidden
      ? 'Output hidden · Keep it visible'
      : warning || message + (this.issue ? '. Last issue — ' + this.issue : '')
  }
  active() {
    try {
      return this.win && !this.win.closed && this.win.document === this.doc
    } catch {
      return false
    }
  }
  layout() {
    if (!this.active()) return
    const scale = Math.max(this.win.innerWidth / innerWidth, this.win.innerHeight / innerHeight)
    const style = this.doc.querySelector('main').style
    style.width = innerWidth + 'px'
    style.height = innerHeight + 'px'
    style.transform = 'translate(-50%,-50%) scale(' + scale + ')'
  }
  background() {
    if (!this.active()) return
    for (const id of ['camera', 'avatar', 'demo', 'shade']) {
      const source = this.studio.getElementById(id)
      const target = this.doc.getElementById(id)
      target.hidden = source.hidden
      target.className = source.className
      target.style.opacity = source.style.opacity
      target.style.objectPosition = getComputedStyle(source).objectPosition
      if (id === 'camera') {
        const stream = source.hidden ? null : source.srcObject
        if (target.srcObject !== stream) {
          target.srcObject = stream
          if (stream) resume(target)
        }
      }
      if (id === 'avatar' && !source.hidden) this.copy('avatar')
    }
  }
  copy(id) {
    if (!this.active()) return
    const source = this.studio.getElementById(id)
    const target = this.doc.getElementById(id)
    if (target.width !== source.width) target.width = source.width
    if (target.height !== source.height) target.height = source.height
    const ctx = target.getContext('2d')
    ctx.globalCompositeOperation = 'copy'
    ctx.drawImage(source, 0, 0)
    if (id === 'avatar') this.draws++
  }
}
