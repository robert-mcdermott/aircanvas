import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Output } from '../src/output.js'

function capture() {
  const stream = { active: true }
  const camera = { currentTime: 0, srcObject: stream }
  const avatar = { hidden: true }
  const video = {
    currentTime: 0,
    paused: false,
    rebinds: 0,
    get srcObject() {
      return stream
    },
    set srcObject(value) {
      assert.equal(value, stream)
      this.rebinds++
    },
    async play() {
      this.paused = false
    },
    getVideoPlaybackQuality() {
      return { totalVideoFrames: this.currentTime * 30, droppedVideoFrames: this.currentTime }
    },
  }
  let now = 0
  const studio = new EventTarget()
  studio.getElementById = (id) => ({ camera, avatar })[id]
  studio.defaultView = { document: studio, performance: { now: () => now } }
  const status = { ownerDocument: studio, textContent: '' }
  const output = new Output(status)
  output.doc = { getElementById: () => video }
  output.win = { document: output.doc }
  output.monitor()
  function tick() {
    now += 1000
    output.monitor()
    return status.textContent
  }
  return { camera, video, avatar, output, tick }
}

test('camera pause resumes playback and keeps the last warning when frames recover', () => {
  const { camera, video, tick } = capture()
  camera.currentTime++
  video.paused = true
  assert.match(tick(), /playback stalled/)
  assert.equal(video.paused, false)
  camera.currentTime++
  video.currentTime++
  assert.match(tick(), /29 fps.*Last issue.*playback stalled/)
  assert.equal(video.rebinds, 0)
})

test('a stalled output rebinds once while the camera advances, never on input loss', () => {
  const { camera, video, tick } = capture()
  assert.match(tick(), /Camera input stalled/)
  assert.match(tick(), /Camera input stalled/)
  assert.equal(video.rebinds, 0)
  for (let i = 0; i < 5; i++) {
    camera.currentTime++
    tick()
  }
  assert.equal(video.rebinds, 1)
})

test('a stalled avatar cannot start or rebind camera playback in the output window', () => {
  const { camera, video, avatar, output, tick } = capture()
  avatar.hidden = false
  camera.hidden = true
  video.paused = true
  tick()
  for (let i = 0; i < 3; i++) {
    camera.currentTime++
    assert.match(tick(), /Avatar rendering stalled/)
  }
  output.doc.hidden = true
  assert.match(tick(), /Output hidden/)
  assert.equal(video.paused, true)
  assert.equal(video.rebinds, 0)
})
