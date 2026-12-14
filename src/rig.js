import { clamp, distance, project } from './geometry.js'

// FaceLandmarker supplies a column-major transformation, with Y up. Convert
// rotations to canvas axes. Keep the source's anatomical left/right for winks.
export function facePose({ matrix: m, center, width, scores: s }) {
  const angle = (a, b) => Math.atan2(a, b)
  const eye = (side) => ({
    ['blink' + side]: s['eyeBlink' + side] || 0,
    ['brow' + side]:
      (s['browOuterUp' + side] || 0) * 0.75 + (s.browInnerUp || 0) * 0.55 - (s['browDown' + side] || 0),
    ['smile' + side]: (s['mouthSmile' + side] || 0) - (s['mouthFrown' + side] || 0) * 0.85,
    ['squint' + side]: (s['eyeSquint' + side] || 0) - (s['eyeWide' + side] || 0),
  })
  return {
    x: center.x,
    y: center.y,
    width,
    yaw: angle(m[8], m[10]),
    pitch: angle(-m[9], m[10]),
    roll: angle(-m[1], m[0]),
    jaw: s.jawOpen || 0,
    round: Math.max(s.mouthPucker || 0, s.mouthFunnel || 0),
    jawSide: (s.jawLeft || 0) - (s.jawRight || 0),
    gazeX:
      ((s.eyeLookOutLeft || 0) +
        (s.eyeLookInRight || 0) -
        (s.eyeLookInLeft || 0) -
        (s.eyeLookOutRight || 0)) /
      2,
    gazeY:
      ((s.eyeLookDownLeft || 0) +
        (s.eyeLookDownRight || 0) -
        (s.eyeLookUpLeft || 0) -
        (s.eyeLookUpRight || 0)) /
      2,
    ...eye('Left'),
    ...eye('Right'),
  }
}

export const rest = {
  x: 0,
  y: 0,
  zoom: 1,
  yaw: 0,
  pitch: 0,
  roll: 0,
  gazeX: 0,
  gazeY: 0,
  jaw: 0,
  round: 0,
  jawSide: 0,
  blinkLeft: 0,
  blinkRight: 0,
  browLeft: 0,
  browRight: 0,
  smileLeft: 0,
  smileRight: 0,
  squintLeft: 0,
  squintRight: 0,
}

export function drive(face, neutral, mirror, strength) {
  if (!face) return { ...rest }
  const sign = mirror ? -1 : 1
  const delta = (key) => face[key] - (neutral?.[key] || 0)
  const scale = Math.max(0.07, neutral?.width || face.width)
  const out = {
    x: sign * clamp((face.x - (neutral?.x ?? 0.5)) / scale, -1.4, 1.4),
    y: clamp((face.y - (neutral?.y ?? 0.415)) / scale, -0.75, 0.85),
    zoom: neutral ? clamp(face.width / scale, 0.76, 1.28) : 1,
    yaw: sign * clamp(delta('yaw'), -0.92, 0.92),
    pitch: clamp(delta('pitch'), -0.65, 0.65),
    roll: sign * clamp(delta('roll'), -0.78, 0.78),
    jaw: clamp(delta('jaw') * strength * 1.85, 0, 1),
    round: clamp(delta('round') * strength * 1.55, 0, 1),
    jawSide: sign * clamp(delta('jawSide') * strength, -1, 1),
    gazeX: sign * clamp(delta('gazeX') * 2.1, -1, 1),
    gazeY: clamp(delta('gazeY') * 1.8, -1, 1),
  }
  for (const side of ['Left', 'Right']) {
    const source = mirror ? side : side === 'Left' ? 'Right' : 'Left'
    for (const channel of ['smile', 'brow', 'squint', 'blink']) {
      const key = channel + source
      // Some open eyes score over 0.2 even at rest. Preserve fast winks
      // and fully closed lids without making a resting face look sleepy.
      const floor = clamp((neutral?.[key] ?? 0.15) + 0.06, 0.14, 0.4)
      const v = channel === 'blink' ? (face[key] - floor) / (0.72 - floor) : delta(key) * strength * 1.3
      out[channel + side] = clamp(v, channel === 'blink' ? 0 : -1, 1)
    }
  }
  return out
}

export function ease(current, target, dt) {
  for (const key in target) {
    const tau = key.startsWith('blink')
      ? 20
      : key === 'jaw' || key === 'round'
        ? 33
        : ['x', 'y', 'zoom'].includes(key)
          ? 105
          : 59
    current[key] += (target[key] - current[key]) * (1 - Math.exp(-dt / tau))
  }
}

// Keep a stable drawing hand when the detector reorders the two results.
export function drawingFirst(hands, lastWrist) {
  if (hands.length !== 2 || !lastWrist) return hands
  return distance(hands[1][0], lastWrist) < distance(hands[0][0], lastWrist) ? [hands[1], hands[0]] : hands
}

export function smoothBody(previous, points, dt) {
  if (!previous || dt > 400) return points
  return points.map((p, i) => {
    const a = previous[i]
    if (a.visibility < 0.45) return p
    const blend = 1 - Math.exp(-dt / (i < 2 ? 107 : 61))
    return { ...p, x: a.x + (p.x - a.x) * blend, y: a.y + (p.y - a.y) * blend }
  })
}

export function mapLandmarks(points, video, w, h, mirror) {
  return points.map((p) => ({
    ...project(p, video.videoWidth, video.videoHeight, w, h, mirror),
    visibility: p.visibility,
  }))
}

export function preview(t) {
  const wave = Math.sin(t * 1.55),
    smile = Math.max(0, Math.sin(t * 2))
  const blink = Math.max(0, 1 - Math.abs((t % 3.1) - 1.3) * 7)
  return {
    ...rest,
    yaw: wave * 0.55,
    roll: Math.sin(t * 2.1) * 0.18,
    pitch: Math.cos(t * 2.65) * 0.22,
    gazeX: Math.sin(t * 1.5) * 0.6,
    x: wave * 0.34,
    y: Math.sin(t * 2.7) * 0.13,
    smileLeft: smile,
    smileRight: smile,
    blinkLeft: blink,
    blinkRight: blink,
    browLeft: Math.cos(t * 3) * 0.6,
    browRight: Math.cos(t * 3 + 0.5) * 0.6,
    jaw: Math.max(0, Math.sin(t * 8) * 0.5 + 0.15),
    round: Math.max(0, -wave) * 0.83,
  }
}
