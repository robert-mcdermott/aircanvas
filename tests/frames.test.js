import { test } from 'node:test'
import assert from 'node:assert/strict'
import { FrameClock } from '../src/frames.js'

function fakeWindow(time) {
  const document = new EventTarget()
  const frames = new Set()
  const timers = new Set()
  return {
    document,
    performance: { now: () => time },
    frames,
    timers,
    requestAnimationFrame: (fn) => frames.add(fn) && fn,
    cancelAnimationFrame: (fn) => frames.delete(fn),
    setTimeout: (fn) => timers.add(fn) && fn,
    clearTimeout: (fn) => timers.delete(fn),
    hide(hidden) {
      document.hidden = hidden
      document.dispatchEvent(new Event('visibilitychange'))
    },
    tick() {
      for (const fn of [...frames]) {
        frames.delete(fn)
        fn(time)
      }
    },
  }
}

test('a hidden studio transfers pending work to the output without duplicating it or changing time origins', () => {
  const studio = fakeWindow(12000)
  const output = fakeWindow(50)
  const frames = new FrameClock(studio)
  frames.setOutput(output)
  const times = []
  frames.request((time) => times.push(time))
  const [late] = studio.frames
  studio.hide(true)
  assert.equal(studio.frames.size, 0)
  late()
  assert.deepEqual(times, [])
  output.tick()
  assert.deepEqual(times, [12000])
  frames.request((time) => times.push(time))
  studio.hide(false)
  assert.equal(output.frames.size, 0)
  studio.tick()
  assert.deepEqual(times, [12000, 12000])
})

test('hidden output uses a cancellable timer only during a presentation or capture', () => {
  const studio = fakeWindow(900)
  const output = fakeWindow(100)
  const frames = new FrameClock(studio)
  studio.hide(true)
  output.hide(true)
  const job = frames.request(() => assert.fail('cancelled callback ran'))
  assert.equal(studio.timers.size, 0)
  frames.setOutput(output)
  assert.equal(studio.timers.size, 1)
  output.hide(false)
  assert.equal(studio.timers.size, 0)
  assert.equal(output.frames.size, 1)
  frames.setOutput(null)
  assert.equal(output.frames.size, 0)
  assert.equal(studio.frames.size, 1)
  frames.presenting = true
  frames.reschedule()
  assert.equal(studio.timers.size, 1)
  frames.cancel(job)
  assert.equal(studio.timers.size, 0)
  studio.hide(false)
  studio.tick()
})

test('switching windows with multiple trackers preserves cancellation and runs each job once', () => {
  const studio = fakeWindow(15000)
  const output = fakeWindow(800)
  const frames = new FrameClock(studio)
  const hits = []
  const jobs = ['face', 'pose', 'hand', 'avatar'].map((name) => frames.request(() => hits.push(name)))
  frames.setOutput(output)
  studio.hide(true)
  frames.cancel(jobs[1])
  output.hide(true)
  frames.cancel(jobs[2])
  output.hide(false)
  output.tick()
  assert.deepEqual(hits, ['face', 'avatar'])
  assert.equal(studio.timers.size, 0)
  assert.equal(frames.pending.size, 0)
})
