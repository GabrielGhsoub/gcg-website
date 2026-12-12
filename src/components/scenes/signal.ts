// Contact page: two sources sending circular wavefronts in step, as if a message were going
// out. Where a crest of one meets a crest of the other the waves add up: those meeting points
// are marked in gold and travel outwards along the lines of constructive interference.
import { dot, glow, startScene, type CreateScene } from './engine'
import { ringStrength, SIGNAL, SIGNAL_RINGS, signalCrossings } from './geometry'

const create: CreateScene = () => {
  const radii = new Float32Array(SIGNAL_RINGS)

  return {
    draw(frame) {
      const { ctx, t, px } = frame
      const newest = (t / SIGNAL.period + SIGNAL.start) % 1
      const [x1, y1] = SIGNAL.sources[0]
      // The mouse moves the second source a little, which swings the pattern.
      const x2 = SIGNAL.sources[1][0] + frame.pointerX * 16
      const y2 = SIGNAL.sources[1][1] + frame.pointerY * 12

      ctx.strokeStyle = frame.ink
      ctx.lineWidth = 1.2 * px
      for (let n = 0; n < SIGNAL_RINGS; n++) {
        const r = (n + newest) * SIGNAL.wavelength
        radii[n] = r
        ctx.globalAlpha = 0.36 * ringStrength(r)
        ctx.beginPath()
        ctx.arc(x1, y1, r, 0, Math.PI * 2)
        ctx.moveTo(x2 + r, y2)
        ctx.arc(x2, y2, r, 0, Math.PI * 2)
        ctx.stroke()
      }

      // Crest meets crest where a circle around one source crosses a circle around the other.
      signalCrossings(x2, y2, radii, (x, y, strength) =>
        dot(frame, x, y, 2.1, 0.85 * strength, frame.gold),
      )

      // Each source brightens as it sends a new wavefront.
      const pulse = Math.pow(1 - newest, 3)
      glow(frame, x1, y1, 20 + 10 * pulse, 0.4 + 0.4 * pulse)
      glow(frame, x2, y2, 20 + 10 * pulse, 0.4 + 0.4 * pulse)
      dot(frame, x1, y1, 4, 1, frame.gold)
      dot(frame, x2, y2, 4, 1, frame.gold)
    },
  }
}

export default function start(stage: HTMLElement): () => void {
  return startScene(stage, create)
}
