import { bounds, sample } from './geometry.js'

// Block-print prototypes on a 0–9 grid. Each pair is x,y. Spaces lift the pen.
// Compare both directions so an extra bar counts even if every other stroke fits.
const forms = {
  A: ['094099 2676', '09039099 0575'],
  B: ['09006082936404 046496876909'],
  C: ['91100306197998', '9160200317296998'],
  D: ['09005093965909'],
  E: ['90000999 0484'],
  F: ['900009 0484'],
  G: ['91602003062969989555', '900009999555'],
  H: ['0009 9099 0494'],
  I: ['004090 4049 0999', '4049'],
  J: ['0090976907', '9097591907', '009044471909'],
  K: ['0009 900599'],
  L: ['000999'],
  M: ['0900459099', '0900499099'],
  N: ['09009990'],
  O: ['20307093967929060320', '40929587692917031040'],
  P: ['09007092937404', '0900909404'],
  Q: ['209093976929070320 5599'],
  R: ['09006092846404 4499', '0900909505 4599'],
  S: ['9120031596977908', '900005959909', '9260200214568688792907'],
  T: ['0090 4049'],
  U: ['000729799790', '00099990'],
  V: ['004990'],
  W: ['0029467990', '0029407990'],
  X: ['0099 9009'],
  Y: ['004590 4549'],
  Z: ['00900999'],
  0: ['207093977929070320', '207093977929070320 9009'],
  1: ['034049 0999', '044049', '4049'],
  2: ['02207092940999', '026091940999'],
  3: ['0120709274457597791908', '009045959909'],
  4: ['700696 7079', '000595 7079'],
  5: ['9000046496791908', '900005959909'],
  6: ['802003071979978505'],
  7: ['009029', '009029 1474'],
  8: ['209193049679290704941320', '20709284141729799765140220', '20709274041729799765040320'],
  9: ['949170200104749499', '90937314032070939629', '9000059599'],
}

function cloud(strokes) {
  const { x, y, w, h } = bounds(strokes.flat())
  const size = Math.max(w, h, 1)
  const points = []
  for (const stroke of strokes) {
    const b = bounds(stroke)
    const count = Math.max(5, Math.ceil((25 * Math.hypot(b.w, b.h)) / size))
    for (const p of sample(stroke, count)) {
      points.push({
        x: (p.x - x - w / 2) / Math.max(w, 0.45 * size),
        y: (p.y - y - h / 2) / Math.max(h, 0.45 * size),
      })
    }
  }
  return points
}
const templates = Object.entries(forms).flatMap(([char, variants]) =>
  variants.map((form) => {
    const strokes = form.split(' ').map((stroke) => stroke.match(/../g).map(([x, y]) => ({ x: +x, y: +y })))
    return { char, points: cloud(strokes) }
  }),
)

function error(from, to) {
  let total = 0
  for (const a of from) {
    let best = Infinity
    for (const b of to) best = Math.min(best, (a.x - b.x) ** 2 + (a.y - b.y) ** 2)
    total += best
  }
  return total / from.length
}

export function recognizeLetter(strokes, numbers = false) {
  const input = cloud(strokes)
  let result = '',
    best = Infinity
  for (const { char, points } of templates) {
    if (/\d/.test(char) !== numbers) continue
    const score = error(input, points) + error(points, input)
    if (score < best) {
      best = score
      result = char
    }
  }
  return result
}
