// Excellency Program page: a DNA double helix turning about its axis. Right-handed, with
// about 10.5 base pairs per turn and a wide and a narrow groove, like the real molecule.
import { dot, startScene, type CreateScene, type Frame } from './engine'
import { HELIX, helixPoint } from './geometry'

const STEP = 6
const RUNG = HELIX.pitch / HELIX.pairsPerTurn
const RUNGS = Math.floor(HELIX.half / RUNG)

/** The helix thins out towards both ends instead of being cut off. */
const ends = (s: number) => {
  const u = Math.min(1, (HELIX.half - Math.abs(s)) / 120)
  return u * u * (3 - 2 * u)
}

const create: CreateScene = () => {
  const a = [0, 0, 0]
  const b = [0, 0, 0]

  const strand = (frame: Frame, index: number, phase: number, lean: number) => {
    const { ctx } = frame
    helixPoint(-HELIX.half, index, phase, lean, a)
    for (let s = -HELIX.half + STEP; s <= HELIX.half; s += STEP) {
      helixPoint(s, index, phase, lean, b)
      const front = ((a[2] + b[2]) / 2 / HELIX.radius + 1) / 2
      ctx.globalAlpha = ends(s) * (0.1 + 0.36 * front)
      ctx.lineWidth = (1 + 0.7 * front) * frame.px
      ctx.beginPath()
      ctx.moveTo(a[0], a[1])
      ctx.lineTo(b[0], b[1])
      ctx.stroke()
      a[0] = b[0]
      a[1] = b[1]
      a[2] = b[2]
    }
  }

  return {
    draw(frame) {
      const { ctx, t, px } = frame
      // One turn about every 16 seconds; the mouse leans the axis and turns it a little more.
      const phase = t * 0.39 + frame.pointerX * 0.9
      const lean = HELIX.lean + frame.pointerX * 0.07

      // Base pairs first, so the strands are drawn over their ends.
      ctx.lineCap = 'butt'
      for (let n = -RUNGS; n <= RUNGS; n++) {
        const s = n * RUNG
        helixPoint(s, 0, phase, lean, a)
        helixPoint(s, 1, phase, lean, b)
        const front = ((a[2] + b[2]) / 2 / HELIX.radius + 1) / 2
        const strength = ends(s) * (0.12 + 0.3 * front)
        const midX = (a[0] + b[0]) / 2
        const midY = (a[1] + b[1]) / 2
        // Each base pair is two bases meeting in the middle.
        ctx.lineWidth = 1.1 * px
        ctx.globalAlpha = strength
        ctx.strokeStyle = frame.ink
        ctx.beginPath()
        ctx.moveTo(a[0], a[1])
        ctx.lineTo(midX, midY)
        ctx.stroke()
        ctx.globalAlpha = strength * 1.7
        ctx.strokeStyle = frame.gold
        ctx.beginPath()
        ctx.moveTo(midX, midY)
        ctx.lineTo(b[0], b[1])
        ctx.stroke()
      }

      ctx.strokeStyle = frame.ink
      strand(frame, 0, phase, lean)
      strand(frame, 1, phase, lean)
      ctx.lineCap = 'round'

      for (let n = -RUNGS; n <= RUNGS; n++) {
        const s = n * RUNG
        for (let index = 0; index < 2; index++) {
          helixPoint(s, index, phase, lean, a)
          const front = (a[2] / HELIX.radius + 1) / 2
          dot(
            frame,
            a[0],
            a[1],
            1.6 + 1.3 * front,
            ends(s) * (0.14 + 0.5 * front),
            index ? frame.gold : frame.ink,
          )
        }
      }
    },
  }
}

export default function start(stage: HTMLElement): () => void {
  return startScene(stage, create)
}
