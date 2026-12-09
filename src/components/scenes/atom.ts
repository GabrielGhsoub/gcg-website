// Home page: the GCG atom. It leans towards the mouse and tips back as the page scrolls.
// Hidden surprise: a click on the nucleus lifts the electrons to a wider orbit; when they
// fall back, each gives the energy away as a photon.
import { drawElectron, drawOrbit } from './atomKit'
import { dot, glow, startScene, type CreateScene, type Frame } from './engine'
import { ATOM_ORBITS, atomPoint, MID, rotation, type Matrix } from './geometry'

/** How much wider the excited orbit is. */
const JUMP = 0.2
const RISE = 0.5
const HOLD = 1.7
const FALL = 0.5
/** Seconds between one electron and the next. */
const STAGGER = 0.16
const PHOTON_SPEED = 185
const PHOTON_LENGTH = 34

interface Photon {
  x: number
  y: number
  dx: number
  dy: number
  age: number
}

const easeOut = (u: number) => 1 - Math.pow(1 - u, 3)
const easeInOut = (u: number) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2)

const create: CreateScene = (host) => {
  const m: Matrix = []
  const point = [0, 0, 0, 0]
  const angles = ATOM_ORBITS.map((orbit) => orbit.start)
  const emitted = [false, false, false]
  const photons: Photon[] = []
  let clock = 0
  /** When the nucleus was clicked, or -1 while the atom is at rest. */
  let excitedAt = -1

  const excite = () => {
    if (excitedAt >= 0) return
    excitedAt = clock
    emitted.fill(false)
    host.note('n = 1 → 2')
  }
  host.hit?.addEventListener('click', excite)

  /** 0 on the home orbit, 1 on the excited one. */
  const level = (k: number) => {
    if (excitedAt < 0) return 0
    const u = clock - excitedAt - k * STAGGER
    if (u <= 0) return 0
    if (u < RISE) return easeOut(u / RISE)
    if (u < HOLD) return 1
    if (u < HOLD + FALL) return 1 - easeInOut((u - HOLD) / FALL)
    return 0
  }

  // A photon is a short wave packet: a sine under a bell curve, travelling in a straight line.
  const drawPhoton = (frame: Frame, photon: Photon) => {
    const { ctx } = frame
    const distance = Math.hypot(photon.x - MID, photon.y - MID)
    const strength = Math.min(1, photon.age / 0.2) * Math.min(1, Math.max(0, (292 - distance) / 70))
    if (strength <= 0) return
    ctx.strokeStyle = frame.gold
    ctx.globalAlpha = 0.95 * strength
    ctx.lineWidth = 1.5 * frame.px
    ctx.beginPath()
    for (let s = -PHOTON_LENGTH; s <= PHOTON_LENGTH; s += 2) {
      const swing = 6.5 * Math.exp(-(s * s) / 300) * Math.sin(s * 0.5 - photon.age * 14)
      const x = photon.x + photon.dx * s - photon.dy * swing
      const y = photon.y + photon.dy * s + photon.dx * swing
      if (s === -PHOTON_LENGTH) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }
    ctx.stroke()
  }

  return {
    draw(frame) {
      const { ctx, t, dt } = frame
      clock = t
      rotation(
        0.1 * Math.sin(t * 0.23) + frame.pointerY * 0.24 + frame.scroll * 0.6,
        0.12 * Math.sin(t * 0.17) - frame.pointerX * 0.3,
        t * 0.035,
        m,
      )

      let energy = 0
      for (let k = 0; k < 3; k++) {
        const up = level(k)
        energy = Math.max(energy, up)
        const scale = 1 + JUMP * up
        // Further out an electron moves slower, here as on its home orbit.
        angles[k] += ATOM_ORBITS[k].speed * dt * Math.pow(scale, -1.5)
        drawOrbit(frame, k, m, 1, 0.25 * frame.line)
        drawOrbit(frame, k, m, 1 + JUMP, 0.5 * up, MID, MID, true, frame.gold)

        // The fall has begun: the energy leaves as light, straight away from the nucleus.
        if (excitedAt >= 0 && !emitted[k] && t - excitedAt - k * STAGGER >= HOLD) {
          emitted[k] = true
          atomPoint(k, angles[k], scale, m, point)
          const distance = Math.hypot(point[0] - MID, point[1] - MID) || 1
          photons.push({
            x: point[0],
            y: point[1],
            dx: (point[0] - MID) / distance,
            dy: (point[1] - MID) / distance,
            age: 0,
          })
          host.note('ΔE = hν')
        }
      }

      // Nucleus: a slow breath, brighter while the atom holds extra energy.
      const breath = 1 + 0.08 * Math.sin(t * 0.9)
      glow(frame, MID, MID, (44 + 16 * energy) * breath, 0.5 + 0.3 * energy)
      ctx.globalAlpha = 0.22 * frame.line
      ctx.strokeStyle = frame.ink
      ctx.lineWidth = frame.px
      ctx.beginPath()
      ctx.arc(MID, MID, 15, 0, Math.PI * 2)
      ctx.stroke()
      dot(frame, MID, MID, 7, 1, frame.gold)

      if (excitedAt >= 0) {
        // The click itself: one ring spreading from the nucleus.
        const ring = (t - excitedAt) / 0.9
        if (ring < 1) {
          ctx.globalAlpha = 0.5 * (1 - ring) * (1 - ring)
          ctx.strokeStyle = frame.gold
          ctx.lineWidth = 1.5 * frame.px
          ctx.beginPath()
          ctx.arc(MID, MID, 15 + 110 * easeOut(ring), 0, Math.PI * 2)
          ctx.stroke()
        }
      }

      for (let k = 0; k < 3; k++) {
        drawElectron(frame, k, angles[k], m, 1 + JUMP * level(k))
      }

      for (let i = photons.length - 1; i >= 0; i--) {
        const photon = photons[i]
        photon.age += dt
        photon.x += photon.dx * PHOTON_SPEED * dt
        photon.y += photon.dy * PHOTON_SPEED * dt
        if (Math.hypot(photon.x - MID, photon.y - MID) > 300) photons.splice(i, 1)
        else drawPhoton(frame, photon)
      }

      // Back at rest once the last electron is home and the light has left the drawing.
      if (excitedAt >= 0 && !photons.length && t - excitedAt > HOLD + FALL + 2 * STAGGER) {
        excitedAt = -1
        host.note(null)
      }
    },
    dispose() {
      host.hit?.removeEventListener('click', excite)
    },
  }
}

export default function start(stage: HTMLElement): () => void {
  return startScene(stage, create)
}
