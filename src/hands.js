import { distance, clamp, project } from './geometry.js'

export function classify(points, pinched) {
  const span = Math.max(distance(points[0], points[9]), distance(points[5], points[17]), 1)
  const extended = [8, 12, 16, 20].map((i) => {
    return (
      distance(points[i], points[0]) > distance(points[i - 2], points[0]) * 1.16 &&
      distance(points[i], points[i - 3]) > span * 0.47
    )
  })
  const [index, middle, ring, pinky] = extended
  const pinch = distance(points[4], points[8]) / span < (pinched ? 0.44 : 0.28)
  const point = index && !middle && !ring && !pinky
  const peace = index && middle && !ring && !pinky && distance(points[8], points[12]) > span * 0.32
  const thumb =
    !extended.some(Boolean) &&
    points[4].y < points[3].y &&
    points.slice(5).every((p) => points[4].y < p.y - span * 0.28)
  return { pinch, point, effect: peace ? 'confetti' : thumb ? 'like' : null }
}

// Different engage/release distances and a short debounce suppress pinch chatter.
export class HandInput {
  constructor() {
    this.reset()
  }
  reset() {
    this.last = this.pos = this.effect = null
    this.pinched = this.down = false
    this.frames = 0
  }
  update(landmarks, options, time) {
    const { vw, vh, w, h, mirror, steady, method, space, reactions } = options
    if (!landmarks) {
      if (this.last && time - this.last < 100) return null
      this.reset()
      return { down: false }
    }
    const pts = landmarks.map((p) => project(p, vw, vh, w, h, mirror))
    const pose = classify(pts, this.pinched)
    this.pinched = pose.pinch
    const raw = pts[8]
    const dt = clamp(time - this.last, 10, 100)
    const jump = this.pos && (distance(raw, this.pos) > Math.min(w, h) * 0.28 || time - this.last > 230)
    if (jump) {
      this.reset()
      return { down: false }
    }
    const delta = this.pos ? distance(raw, this.pos) : 0
    const speed = delta / dt
    const alpha = 1 - Math.exp(-dt / (1 + (steady * 0.94) / (1 + speed * 2.8)))
    this.pos = this.pos
      ? { x: this.pos.x + (raw.x - this.pos.x) * alpha, y: this.pos.y + (raw.y - this.pos.y) * alpha }
      : raw
    this.last = time
    let trigger
    const effect = reactions && !space ? pose.effect : null
    if (effect !== this.effect) {
      this.effect = effect
      this.since = time
    } else if (effect && time - this.since > 650) {
      trigger = effect
      this.since = Infinity
    }
    const active = method === 'space' ? space : !effect && pose[method]
    this.frames = active ? this.frames + 1 : 0
    this.down = active && (this.frames >= 2 || method === 'space')
    return {
      pos: this.pos,
      down: this.down,
      pointing: pose.point && !pose.pinch,
      trigger,
      show: this.down || pose.point || method === 'space' || pose.pinch,
    }
  }
}

const browserFrames = {
  request: (callback) => requestAnimationFrame(callback),
  cancel: (id) => cancelAnimationFrame(id),
}

// Keep at most one frame in flight, so a slow detector never queues stale input.
export function track(
  video,
  onResult,
  onError,
  { frames = browserFrames, kind = 'hand', twoHands = false, fps = 30, width = 960 } = {},
) {
  const worker = new Worker(new URL('./tracker.js', import.meta.url))
  let stopped = false,
    frameId,
    last = -1,
    lastTime = -Infinity
  function stop() {
    stopped = true
    frames.cancel(frameId)
    worker.terminate()
  }
  function fail(reason) {
    if (stopped) return
    stop()
    onError(reason)
  }
  async function next(time) {
    if (video.readyState < 2 || video.currentTime === last || time - lastTime < 1000 / fps - 2) {
      frameId = frames.request(next)
      return
    }
    last = video.currentTime
    lastTime = time
    try {
      const resize =
        video.videoWidth > width
          ? {
              resizeWidth: width,
              resizeHeight: Math.round((width * video.videoHeight) / video.videoWidth),
              resizeQuality: 'low',
            }
          : {}
      const frame = await createImageBitmap(video, resize)
      if (stopped) frame.close()
      else worker.postMessage({ frame, time }, [frame])
    } catch (error) {
      fail(error)
    }
  }
  worker.onmessage = ({ data }) => {
    if (data.error) return fail(data.error)
    if (stopped) return
    if (!data.ready) onResult(data.result)
    if (!stopped) frameId = frames.request(next)
  }
  worker.onerror = (e) => fail(e.message)
  worker.postMessage({ kind, twoHands })
  return stop
}
