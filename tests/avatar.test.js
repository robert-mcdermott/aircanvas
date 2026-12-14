import { test } from 'node:test'
import assert from 'node:assert/strict'
import { character } from '../src/character.js'
import { facePose, drive, rest, ease, drawingFirst, smoothBody, mapLandmarks } from '../src/rig.js'

function face(scores = {}, roll = 0) {
  const c = Math.cos(roll),
    s = Math.sin(roll)
  return facePose({
    center: { x: 0.47, y: 0.41 },
    width: 0.19,
    scores,
    matrix: [c, -s, 0, 0, s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1],
  })
}
test('calibration zeros position, smile, brows, jaw, gaze and rotation without closing the eyes', () => {
  const pose = face(
    { eyeBlinkLeft: 0.28, mouthSmileRight: 0.45, browDownRight: 0.38, jawOpen: 0.18, eyeLookDownRight: 0.4 },
    0.25,
  )
  const calibrated = drive(pose, pose, true, 1)
  for (const key in rest) assert.ok(Math.abs(calibrated[key] - rest[key]) < 1e-6, key)
})
test('head movement mirrors horizontally, preserving pitch and bob', () => {
  const neutral = face()
  const pose = { ...face({}, 0.32), x: 0.55, y: 0.48, yaw: -0.33, pitch: 0.23, width: 0.23 }
  const raw = drive(pose, neutral, false, 1)
  const mirrored = drive(pose, neutral, true, 1)
  assert.ok(raw.x > 0 && raw.y > 0 && raw.zoom > 1)
  assert.ok(Math.abs(raw.roll - 0.32) < 0.001)
  for (const key of ['x', 'roll', 'yaw', 'gazeX']) assert.equal(mirrored[key], -raw[key])
  for (const key of ['y', 'pitch', 'zoom']) assert.equal(mirrored[key], raw[key])
})
test('a wink and one-sided smile appear on the expected side in both views', () => {
  const sample = face({
    eyeBlinkLeft: 0.91,
    eyeBlinkRight: 0.17,
    mouthSmileLeft: 0.9,
    browOuterUpRight: 0.72,
  })
  const mirror = drive(sample, null, true, 1)
  const raw = drive(sample, null, false, 1)
  assert.equal(mirror.blinkLeft, 1)
  assert.equal(raw.blinkRight, 1)
  assert.equal(raw.blinkLeft, 0)
  assert.equal(mirror.smileLeft, raw.smileRight)
  assert.ok(mirror.smileLeft > 0.8 && mirror.browRight > 0)
})
test('speech shapes respond to expression gain and stay bounded', () => {
  const sample = face({
    jawOpen: 0.36,
    mouthPucker: 0.18,
    mouthFunnel: 0.32,
    jawRight: 0.3,
    eyeLookUpLeft: 0.5,
  })
  const low = drive(sample, null, true, 0.5),
    high = drive(sample, null, true, 2)
  assert.ok(high.jaw > low.jaw && high.jaw === 1)
  assert.ok(high.round > low.round && high.round <= 1)
  assert.ok(high.jawSide > 0 && high.gazeY < 0)
})
test('blinks respond faster than translation and tracking loss resets the pose gradually', () => {
  const current = { ...rest }
  ease(current, { ...rest, blinkLeft: 1, x: 1 }, 35)
  assert.ok(current.blinkLeft > current.x && current.x > 0)
  const oldX = current.x
  ease(current, drive(null, null, true, 1), 30)
  assert.ok(current.x > 0 && current.x < oldX)
  for (let i = 0; i < 30; i++) ease(current, rest, 33)
  assert.ok(current.x < 0.001)
})
test('pose smoothing filters motion but forgets stale frames', () => {
  const a = [{ x: 0, y: 0, visibility: 1 }],
    b = [{ x: 1, y: 1, visibility: 0.8 }]
  const [blended] = smoothBody(a, b, 75)
  assert.ok(blended.x > 0 && blended.x < 1)
  assert.equal(smoothBody(a, b, 600), b)
})
test('reordered hands retain the drawing wrist and project into the mirrored canvas', () => {
  const a = [{ x: 0.25, y: 0.5 }],
    b = [{ x: 0.8, y: 0.5 }]
  assert.equal(drawingFirst([b, a], { x: 0.28, y: 0.48 })[0], a)
  const [point] = mapLandmarks(a, { videoWidth: 1280, videoHeight: 720 }, 640, 360, true)
  assert.equal(point.x, 480)
  assert.equal(point.y, 180)
})

test('the shared avatar frame keeps the head in view without moving the drawing hand', () => {
  const tip = { x: 76, y: 191 }
  const frame = {
    w: 390,
    h: 844,
    t: 0,
    framing: 1.25,
    offset: 0.3,
    pose: { ...rest, zoom: 1.28, x: 1.4 },
    hands: [[...Array(8), tip]],
  }
  const right = character({}, frame)
  const left = character({}, { ...frame, offset: -0.3, pose: { ...frame.pose, x: -1.4 } })
  assert.ok(left.cx > 0 && left.cx < frame.w / 2)
  assert.equal(right.cx, frame.w - left.cx)
  assert.deepEqual(right.hands[0][8], { x: 76, y: 191 })
  assert.equal(left.hands[0][8], tip)
})

test('shoulder tilt is independent of detector order and leaves the landmarks in place', () => {
  const body = [
    { x: 540, y: 620 },
    { x: 840, y: 560 },
    { x: 400, y: 680 },
    { x: 920, y: 660 },
  ]
  const frame = { w: 1280, h: 720, t: 0, framing: 1, offset: 0, pose: rest, body }
  const mirrored = [body[1], body[0], body[3], body[2]]
  const a = character({}, frame)
  const b = character({}, { ...frame, body: mirrored })
  assert.ok(a.slope < 0)
  for (const key of ['bx', 'by', 'slope']) assert.equal(a[key], b[key])
  assert.equal(mirrored[0], body[1])
  assert.equal(mirrored[2], body[3])
})
