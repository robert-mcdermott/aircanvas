import test from 'node:test'
import assert from 'node:assert/strict'
import { recognizeShape, project, sample } from '../src/geometry.js'
import { recognizeLetter } from '../src/letters.js'
import { classify, HandInput } from '../src/hands.js'
import { History } from '../src/ink.js'

const points = (input) => input.map(([x, y]) => ({ x, y }))
test('noisy lines straighten and snap near the axes', () => {
  const line = recognizeShape(
    points([
      [1, 4],
      [28, 6],
      [45, 2],
      [98, 6],
      [109, 7],
    ]),
  )
  assert.equal(line.type, 'line')
  assert.equal(line.points[1].y, 4)
  assert.equal(
    recognizeShape(
      points([
        [1, 2],
        [62, 57],
        [103, 101],
      ]),
    ).points[1].y,
    101,
  )
})
test('single-stroke arrows clean up in either direction', () => {
  const path = points([
    [0, 0],
    [180, 1],
    [141, 24],
    [177, 2],
    [140, -20],
  ])
  for (const direction of [1, -1]) {
    const result = recognizeShape(path.map((p) => ({ x: p.x * direction, y: p.y })))
    assert.equal(result?.type, 'arrow')
    assert.equal(Math.sign(result.points.at(-1).x), direction)
  }
})
test('rough closed shapes work even if starting between corners', () => {
  for (const [type, vertices] of [
    [
      'rectangle',
      [
        [72, 3],
        [151, 1],
        [148, 94],
        [2, 89],
        [0, 0],
        [65, 1],
      ],
    ],
    [
      'triangle',
      [
        [46, 72],
        [71, 3],
        [158, 142],
        [3, 139],
        [41, 78],
      ],
    ],
  ])
    assert.equal(recognizeShape(points(vertices))?.type, type)
  const loop = Array.from({ length: 45 }, (_, i) => ({
    x: 57 * Math.cos(i * 0.14) + Math.sin(i * 2),
    y: 60 * Math.sin(i * 0.14) + Math.cos(i * 3),
  }))
  const circle = recognizeShape(loop)
  assert.equal(circle.type, 'ellipse')
  const [a, b] = circle.points
  assert.ok(Math.abs(b.x - a.x - (b.y - a.y)) < 0.001)
})
test('small marks, open curves and scribbles are preserved', () => {
  for (const path of [
    [[2, 2]],
    [
      [1, 1],
      [9, 10],
    ],
    [
      [0, 0],
      [35, 100],
      [84, 45],
    ],
    [
      [0, 0],
      [70, 70],
      [0, 70],
      [70, 0],
      [0, 0],
    ],
  ])
    assert.equal(recognizeShape(points(path)), null)
})
test('block-print letters tolerate reordered strokes, noise and unequal scales', () => {
  const letters = {
    H: [
      [
        [0, 0],
        [0, 100],
      ],
      [
        [76, 99],
        [74, 2],
      ],
      [
        [75, 48],
        [2, 48],
      ],
    ],
    E: [
      [
        [0, 0],
        [0, 90],
      ],
      [
        [75, 0],
        [0, 0],
      ],
      [
        [60, 42],
        [0, 42],
      ],
      [
        [0, 90],
        [75, 90],
      ],
    ],
    L: [
      [
        [70, 90],
        [0, 90],
        [0, 0],
      ],
    ],
    O: [
      [
        [32, 0],
        [62, 8],
        [74, 46],
        [68, 75],
        [35, 93],
        [6, 82],
        [0, 50],
        [5, 15],
        [32, 0],
      ],
    ],
    A: [
      [
        [15, 58],
        [60, 58],
      ],
      [
        [0, 90],
        [35, 0],
        [74, 90],
      ],
    ],
    I: [
      [
        [22, 0],
        [21, 90],
      ],
    ],
    R: [
      [
        [2, 95],
        [1, 0],
        [47, 0],
        [69, 11],
        [66, 38],
        [49, 45],
        [0, 45],
      ],
      [
        [28, 46],
        [74, 92],
      ],
    ],
    P: [
      [
        [0, 100],
        [0, 0],
        [67, 0],
        [69, 50],
        [0, 50],
      ],
    ],
    X: [
      [
        [1, 2],
        [67, 94],
      ],
      [
        [67, 2],
        [1, 94],
      ],
    ],
  }
  for (const [char, strokes] of Object.entries(letters)) {
    const input = strokes.map((s) =>
      sample(points(s), 32).map(({ x, y }, i) => ({
        x: 375 + x * 1.2 + Math.sin(i) * 2,
        y: 250 + y + Math.cos(i) * 1.7,
      })),
    )
    assert.equal(recognizeLetter(input), char, 'recognize ' + char)
  }
})
test('digit mode disambiguates letters and numbers', () => {
  const vertical = [
    points([
      [40, 10],
      [42, 120],
    ]),
  ]
  assert.equal(recognizeLetter(vertical, true), '1')
  assert.equal(recognizeLetter(vertical), 'I')
  assert.equal(
    recognizeLetter(
      [
        points([
          [0, 0],
          [60, 0],
          [15, 90],
        ]),
      ],
      true,
    ),
    '7',
  )
  assert.equal(
    recognizeLetter(
      [
        points([
          [0, 0],
          [0, 54],
          [60, 54],
        ]),
        points([
          [43, 2],
          [43, 81],
        ]),
      ],
      true,
    ),
    '4',
  )
})
test('crop and mirror use video pixel aspect ratio', () => {
  const p = { x: 0.25, y: 0.25 }
  assert.deepEqual(project(p, 1920, 1080, 800, 600, true), { x: 400 + (1920 * 600) / 1080 / 4, y: 150 })
  assert.deepEqual(project(p, 800, 600, 1280, 720, false), { x: 320, y: 120 })
})
function pose() {
  const hand = Array.from({ length: 21 }, () => ({ x: 0.5, y: 0.55 }))
  hand[0] = { x: 0.5, y: 0.75 }
  hand[6] = { x: 0.5, y: 0.45 }
  hand[8] = { x: 0.5, y: 0.32 }
  hand[4] = { x: 0.51, y: 0.33 }
  return hand
}
const options = { w: 1000, h: 1000, vw: 1000, vh: 1000, method: 'pinch', reactions: true, steady: 55 }
test('pinch needs consecutive frames and releases at a wider gap', () => {
  const input = new HandInput(),
    landmarks = pose()
  assert.equal(input.update(landmarks, options, 100).down, false)
  assert.equal(input.update(landmarks, options, 133).down, true)
  landmarks[4].x = 0.57
  assert.equal(input.update(landmarks, options, 166).down, true)
  landmarks[4].x = 0.65
  assert.equal(input.update(landmarks, options, 199).down, false)
})
test('tracking tolerates a dropped frame, then stops on loss or large jumps', () => {
  const input = new HandInput(),
    landmarks = pose()
  const control = { ...options, method: 'space', space: true }
  assert.equal(input.update(landmarks, control, 100).down, true)
  assert.equal(input.update(null, control, 145), null)
  assert.equal(input.update(null, control, 215).down, false)
  assert.equal(input.update(landmarks, control, 245).down, true)
  landmarks[8].x = 0.9
  assert.equal(input.update(landmarks, control, 278).down, false)
})
test('a held peace sign fires once and never inks', () => {
  const input = new HandInput(),
    landmarks = pose()
  landmarks[12] = { x: 0.62, y: 0.32 }
  landmarks[10] = { x: 0.6, y: 0.45 }
  const triggers = []
  for (let t = 100; t <= 2400; t += 50) {
    const result = input.update(landmarks, options, t)
    assert.equal(result.down, false)
    if (result.trigger) triggers.push(result.trigger)
  }
  assert.deepEqual(triggers, ['confetti'])
})
test('thumbs up is separate from a fist', () => {
  const pts = pose().map(({ x, y }) => ({ x: x * 100, y: y * 100 }))
  pts[8] = pts[5]
  assert.equal(classify(pts, false).effect, 'like')
  pts[4] = pts[5]
  assert.equal(classify(pts, false).effect, null)
})
test('undo restores cleared objects and new work invalidates redo', () => {
  const history = new History()
  history.commit(['a'])
  history.commit([])
  history.undo()
  assert.deepEqual(history.items, ['a'])
  history.redo()
  assert.deepEqual(history.items, [])
  history.undo()
  history.commit(['a', 'b'])
  history.redo()
  assert.deepEqual(history.items, ['a', 'b'])
})
