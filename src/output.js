// A second window for OBS. Share the live stream, copy transparent layers only
// when they change, and keep all controls and the tracking reticle in the studio.
export class Output {
  open() {
    if (this.active()) {
      this.win.focus()
      return true
    }
    const win = window.open('', '_blank', 'popup,width=1280,height=720')
    if (!win) return false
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
      stage.append(document.getElementById(id).cloneNode(false))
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
    this.layout()
    this.background()
    this.copy('ink')
    return true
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
      const source = document.getElementById(id)
      const target = this.doc.getElementById(id)
      target.hidden = source.hidden
      target.className = source.className
      target.style.opacity = source.style.opacity
      target.style.objectPosition = getComputedStyle(source).objectPosition
      if (id === 'camera') {
        const stream = source.hidden ? null : source.srcObject
        if (target.srcObject !== stream) target.srcObject = stream
      }
      if (id === 'avatar' && !source.hidden) this.copy('avatar')
    }
  }
  copy(id) {
    if (!this.active()) return
    const source = document.getElementById(id)
    const target = this.doc.getElementById(id)
    if (target.width !== source.width) target.width = source.width
    if (target.height !== source.height) target.height = source.height
    const ctx = target.getContext('2d')
    ctx.globalCompositeOperation = 'copy'
    ctx.drawImage(source, 0, 0)
  }
}
