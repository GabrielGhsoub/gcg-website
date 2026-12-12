// Tutoring page: two travelling waves and, below them, their sum. Where the two are in step
// the sum is tall, where they are out of step it is flat: interference. The mouse changes the
// second wave's wavelength a little, which moves the beats.
import { dot, glow, startScene, type CreateScene, type Frame } from './engine'
import { MID, WAVE, wave } from './geometry'

/** Where the three heights are compared. */
const PROBE = MID + 96
const STEP = 6

const create: CreateScene = () => {
  let k2 = WAVE.k2

  const trace = (frame: Frame, row: number, height: (x: number) => number) => {
    const { ctx } = frame
    ctx.beginPath()
    for (let x = WAVE.from; x <= WAVE.to; x += STEP) {
      const y = WAVE.rows[row] - height(x)
      if (x === WAVE.from) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }
    ctx.stroke()
  }

  return {
    draw(frame) {
      const { ctx, t, px } = frame
      k2 = WAVE.k2 * (1 + 0.12 * frame.pointerX)
      const one = (x: number) => wave(x, t, WAVE.k1, WAVE.w1)
      const two = (x: number) => wave(x, t, k2, WAVE.w2)
      const sum = (x: number) => one(x) + two(x)

      // Axes, with a tick every half wavelength of the first wave.
      ctx.strokeStyle = frame.ink
      ctx.lineWidth = px
      ctx.globalAlpha = 0.1
      ctx.beginPath()
      for (const row of WAVE.rows) {
        ctx.moveTo(WAVE.from, row)
        ctx.lineTo(WAVE.to, row)
        for (let x = MID - 225; x <= MID + 225; x += 75) {
          ctx.moveTo(x, row - 3)
          ctx.lineTo(x, row + 3)
        }
      }
      ctx.stroke()

      // The envelope of the sum: the slow beat that the two waves make together.
      ctx.globalAlpha = 0.13
      ctx.setLineDash([3 * px, 5 * px])
      const beat = (x: number) =>
        2 * WAVE.amplitude * Math.cos(((WAVE.k1 - k2) * (x - MID) - (WAVE.w1 - WAVE.w2) * t) / 2)
      trace(frame, 2, beat)
      trace(frame, 2, (x) => -beat(x))
      ctx.globalAlpha = 0.16
      ctx.beginPath()
      ctx.moveTo(PROBE, WAVE.rows[0] - 46)
      ctx.lineTo(PROBE, WAVE.rows[2] + 74)
      ctx.stroke()
      ctx.setLineDash([])

      ctx.lineWidth = 1.25 * px
      ctx.globalAlpha = 0.3
      trace(frame, 0, one)
      trace(frame, 1, two)
      ctx.strokeStyle = frame.gold
      ctx.lineWidth = 1.6 * px
      ctx.globalAlpha = 0.9
      trace(frame, 2, sum)

      // "+" and "=" in the margin, as in a notebook.
      ctx.strokeStyle = frame.ink
      ctx.lineWidth = 1.25 * px
      ctx.globalAlpha = 0.3
      ctx.beginPath()
      const plus = (WAVE.rows[0] + WAVE.rows[1]) / 2
      const equals = (WAVE.rows[1] + WAVE.rows[2]) / 2 - 16
      ctx.moveTo(90, plus)
      ctx.lineTo(102, plus)
      ctx.moveTo(96, plus - 6)
      ctx.lineTo(96, plus + 6)
      ctx.moveTo(90, equals - 3)
      ctx.lineTo(102, equals - 3)
      ctx.moveTo(90, equals + 3)
      ctx.lineTo(102, equals + 3)
      ctx.stroke()

      dot(frame, PROBE, WAVE.rows[0] - one(PROBE), 3, 0.55, frame.ink)
      dot(frame, PROBE, WAVE.rows[1] - two(PROBE), 3, 0.55, frame.ink)
      glow(frame, PROBE, WAVE.rows[2] - sum(PROBE), 16, 0.45)
      dot(frame, PROBE, WAVE.rows[2] - sum(PROBE), 4.2, 1, frame.gold)
    },
  }
}

export default function start(stage: HTMLElement): () => void {
  return startScene(stage, create)
}
