// Research page: the field of a magnetic dipole. Each line leaves one pole, loops round and
// enters the other; no two lines cross. Small gold particles follow the lines from pole to
// pole, and the axis leans a little towards the mouse.
import { dot, glow, startScene, type CreateScene } from './engine'
import { FIELD, fieldPoint, fieldStart, MID } from './geometry'

const STEPS = 44
/** Entries of the table that turns "distance along the line" into an angle. */
const TABLE = 96
/** Stage units per second. */
const SPEED = 30
/** About one particle for this much line. */
const SPACING = 210
const TAIL = 7

interface Line {
  L: number
  side: number
  from: number
  to: number
  length: number
  /** Angle after each equal step of distance along the line. */
  angles: Float32Array
  /** Where each of its particles is, from 0 (north pole) to 1 (south pole). */
  particles: number[]
}

function measure(L: number, side: number, index: number): Line {
  const from = fieldStart(L)
  const to = Math.PI - from
  const fine = 400
  const lengths = new Float32Array(fine + 1)
  const a = [0, 0]
  const b = [0, 0]
  fieldPoint(L, from, 1, 0, a)
  for (let i = 1; i <= fine; i++) {
    fieldPoint(L, from + ((to - from) * i) / fine, 1, 0, b)
    lengths[i] = lengths[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1])
    a[0] = b[0]
    a[1] = b[1]
  }
  const length = lengths[fine]
  const angles = new Float32Array(TABLE + 1)
  let i = 0
  for (let n = 0; n <= TABLE; n++) {
    const target = (length * n) / TABLE
    while (i < fine - 1 && lengths[i + 1] < target) i++
    const span = lengths[i + 1] - lengths[i] || 1
    angles[n] = from + ((to - from) * (i + (target - lengths[i]) / span)) / fine
  }
  const count = Math.max(1, Math.round(length / SPACING))
  // Spread out, and differently on every line, so the particles never move in ranks.
  const particles = Array.from({ length: count }, (_, n) => (n / count + index * 0.137) % 1)
  return { L, side, from, to, length, angles, particles }
}

const create: CreateScene = () => {
  const lines = FIELD.lines.flatMap((L, i) => [measure(L, 1, i * 2), measure(L, -1, i * 2 + 1)])
  const point = [0, 0]
  const previous = [0, 0]

  const angleAt = (line: Line, u: number) => {
    const at = Math.min(Math.max(u, 0), 1) * TABLE
    const i = Math.min(TABLE - 1, Math.floor(at))
    return line.angles[i] + (line.angles[i + 1] - line.angles[i]) * (at - i)
  }

  return {
    draw(frame) {
      const { ctx, t, dt, px } = frame
      const lean = FIELD.lean + 0.05 * Math.sin(t * 0.16) + frame.pointerX * 0.2
      const sin = Math.sin(lean)
      const cos = Math.cos(lean)

      ctx.strokeStyle = frame.ink
      ctx.lineWidth = 1.15 * px
      ctx.globalAlpha = 0.2
      for (const line of lines) {
        ctx.beginPath()
        for (let i = 0; i <= STEPS; i++) {
          fieldPoint(
            line.L,
            line.from + ((line.to - line.from) * i) / STEPS,
            line.side,
            lean,
            point,
          )
          if (i) ctx.lineTo(point[0], point[1])
          else ctx.moveTo(point[0], point[1])
        }
        ctx.stroke()
      }

      // The axis and the magnetised body the lines start and end on.
      ctx.globalAlpha = 0.14
      ctx.setLineDash([3 * px, 5 * px])
      ctx.beginPath()
      ctx.moveTo(MID - sin * 120, MID + cos * 120)
      ctx.lineTo(MID + sin * 120, MID - cos * 120)
      ctx.stroke()
      ctx.setLineDash([])
      glow(frame, MID, MID, FIELD.body * 2.3, 0.3)
      ctx.globalAlpha = 0.4
      ctx.strokeStyle = frame.ink
      ctx.lineWidth = 1.25 * px
      ctx.beginPath()
      ctx.arc(MID, MID, FIELD.body, 0, Math.PI * 2)
      ctx.stroke()
      dot(frame, MID + sin * FIELD.body, MID - cos * FIELD.body, 3, 0.9, frame.gold)
      dot(frame, MID - sin * FIELD.body, MID + cos * FIELD.body, 3, 0.45, frame.ink)

      ctx.strokeStyle = frame.gold
      ctx.lineCap = 'butt'
      for (const line of lines) {
        const step = (SPEED * dt) / line.length
        const tail = 5 / line.length
        for (let n = 0; n < line.particles.length; n++) {
          const u = (line.particles[n] + step) % 1
          line.particles[n] = u
          // Fades in as it leaves one pole and out as it reaches the other.
          const strength = Math.min(1, (u * line.length) / 40, ((1 - u) * line.length) / 40)
          fieldPoint(line.L, angleAt(line, u), line.side, lean, point)
          const x = point[0]
          const y = point[1]
          if (x < -20 || x > 620 || y < -20 || y > 620) continue
          previous[0] = x
          previous[1] = y
          for (let j = 1; j <= TAIL; j++) {
            fieldPoint(line.L, angleAt(line, u - tail * j), line.side, lean, point)
            const left = 1 - j / (TAIL + 1)
            ctx.globalAlpha = 0.55 * strength * left * left
            ctx.lineWidth = (0.7 + 1.3 * left) * px
            ctx.beginPath()
            ctx.moveTo(previous[0], previous[1])
            ctx.lineTo(point[0], point[1])
            ctx.stroke()
            previous[0] = point[0]
            previous[1] = point[1]
          }
          dot(frame, x, y, 2.3, 0.95 * strength, frame.gold)
        }
      }
      ctx.lineCap = 'round'
    },
  }
}

export default function start(stage: HTMLElement): () => void {
  return startScene(stage, create)
}
