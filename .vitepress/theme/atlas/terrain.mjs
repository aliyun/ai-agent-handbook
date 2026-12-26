import { contours } from 'd3-contour'

// A density field around each cluster follows the current question positions.
// Run once per mount. Pan, zoom, selection and resize reuse the same geometry.
export function terrain(slots, seed) {
  const width = 111,
    height = 71,
    step = 4
  const field = new Float64Array(width * height)
  const levels = [
    0.068, 0.096, 0.132, 0.18, 0.248, 0.337, 0.44, 0.557, 0.689, 0.833, 0.984, 1.15, 1.32, 1.49, 1.67, 1.86,
    2.05,
  ]
  const gaussian = (x, y) => Math.exp(-(x * x + y * y))
  for (let i = 0; i < field.length; i++) {
    const u = ((i % width) - (width - 1) / 2) * step
    const v = (Math.floor(i / width) - (height - 1) / 2) * step
    const x = u + 10 * Math.sin(v / 27 + seed + u / 51) + 3 * Math.sin(u / 13 + v / 11 + seed)
    const y =
      v +
      7 * Math.sin(u / 28 - seed + v / 60) +
      3 * Math.cos(u / 11 - v / 17 + seed) +
      Math.sin(u / 5 + v / 6)
    let value = 0.86 * gaussian(x / 86, y / 39)
    for (const [a, b] of slots) {
      value +=
        0.84 * gaussian((x - a) / 35, (y - b) / 24) +
        0.31 * gaussian((x - a * 0.67) / 50, (y - b * 0.67) / 30)
    }
    field[i] = value
  }
  return contours()
    .size([width, height])
    .thresholds(levels)(field)
    .map(({ coordinates }) =>
      coordinates
        .flat()
        .filter((ring) => ring.length > 6)
        .map(
          (ring) =>
            'M' +
            ring
              .map(
                ([x, y]) => ((x - width / 2) * step).toFixed(1) + ',' + ((y - height / 2) * step).toFixed(1),
              )
              .join(' ') +
            'Z',
        )
        .join(''),
    )
    .filter(Boolean)
}
