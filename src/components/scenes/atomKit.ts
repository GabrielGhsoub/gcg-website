// What the three atom drawings (home page, 404 page, legal pages) have in common: orbits that
// fade with depth and electrons that leave a short trail.
import { dot, glow, type Frame } from './engine'
import { ATOM_ORBITS, atomPoint, MID, TAU, type Matrix } from './geometry'

const SEGMENTS = 72
/** A dashed orbit is cut finer, into short dashes with twice their length between them. */
const DASH_SEGMENTS = 180
const TRAIL_STEPS = 20
/** Radians of orbit covered by an electron's trail. */
export const TRAIL = 0.95

const a = [0, 0, 0, 0]
const b = [0, 0, 0, 0]

/**
 * One orbit as a ring of short strokes, stronger where it comes towards the viewer.
 * `dashes` draws one short stroke in three; `colour` defaults to the line colour.
 */
export function drawOrbit(
  frame: Frame,
  k: number,
  m: Matrix,
  scale: number,
  strength: number,
  cx = MID,
  cy = MID,
  dashes = false,
  colour = frame.ink,
): void {
  if (strength <= 0.004) return
  const { ctx } = frame
  const reach = ATOM_ORBITS[k].radius * scale
  ctx.strokeStyle = colour
  ctx.lineWidth = 1.25 * frame.px
  // Square ends: round ones would overlap into a string of beads.
  ctx.lineCap = 'butt'
  const segments = dashes ? DASH_SEGMENTS : SEGMENTS
  atomPoint(k, 0, scale, m, a, cx, cy)
  for (let i = 1; i <= segments; i++) {
    atomPoint(k, (i / segments) * TAU, scale, m, b, cx, cy)
    if (!dashes || i % 3 === 1) {
      ctx.globalAlpha = strength * (1 + (0.55 * (a[2] + b[2])) / 2 / reach)
      ctx.beginPath()
      ctx.moveTo(a[0], a[1])
      ctx.lineTo(b[0], b[1])
      ctx.stroke()
    }
    a[0] = b[0]
    a[1] = b[1]
    a[2] = b[2]
  }
  ctx.lineCap = 'round'
}

/** An electron of orbit `k` at angle `theta`, with the trail it leaves behind. */
export function drawElectron(
  frame: Frame,
  k: number,
  theta: number,
  m: Matrix,
  scale: number,
  cx = MID,
  cy = MID,
  strength = 1,
): void {
  const { ctx } = frame
  ctx.strokeStyle = frame.gold
  ctx.lineCap = 'butt'
  atomPoint(k, theta, scale, m, a, cx, cy)
  const x = a[0]
  const y = a[1]
  const size = a[3]
  for (let i = 1; i <= TRAIL_STEPS; i++) {
    atomPoint(k, theta - (TRAIL * i) / TRAIL_STEPS, scale, m, b, cx, cy)
    const left = 1 - i / TRAIL_STEPS
    ctx.globalAlpha = strength * 0.6 * left * left
    ctx.lineWidth = (0.8 + 1.6 * left) * frame.px
    ctx.beginPath()
    ctx.moveTo(a[0], a[1])
    ctx.lineTo(b[0], b[1])
    ctx.stroke()
    a[0] = b[0]
    a[1] = b[1]
  }
  ctx.lineCap = 'round'
  glow(frame, x, y, 17 * size, 0.42 * strength)
  dot(frame, x, y, 4.6 * size, strength, frame.gold)
}
