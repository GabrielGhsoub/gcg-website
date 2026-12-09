// 404 page: an atom with one electron missing. The stray electron hovers nearby as a cloud of
// places it might be. Hidden surprise: a click on the cloud pins the electron down and it
// returns to its orbit.
import { drawElectron, drawOrbit } from './atomKit'
import { dot, glow, startScene, type CreateScene } from './engine'
import { ATOM_ORBITS, atomPoint, LOST, rotation, type Matrix } from './geometry'

const DOTS = 44
/** Spread of the cloud, in stage units. */
const SPREAD = 17
/** Seconds the electron takes to fly home. */
const FLIGHT = 1.1

const easeInOut = (u: number) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2)

/** A random number from a bell curve around 0. */
function bell(): number {
  return Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(Math.PI * 2 * Math.random())
}

const create: CreateScene = (host) => {
  const m: Matrix = []
  const point = [0, 0, 0, 0]
  const angles = ATOM_ORBITS.map((orbit) => orbit.start)
  // Each dot of the cloud: x and y from the middle of the cloud, when it appeared, how long it lasts.
  const cloud = new Float32Array(DOTS * 4)
  let clock = 0
  /** When the cloud was clicked, or -1 while the electron is still lost. */
  let foundAt = -1
  let fromX = 0
  let fromY = 0
  let strayX = LOST.homeX
  let strayY = LOST.homeY

  const find = () => {
    if (foundAt >= 0) return
    foundAt = clock
    fromX = strayX
    fromY = strayY
    host.note('measured: back in orbit')
  }
  host.hit?.addEventListener('click', find)

  return {
    draw(frame) {
      const { t, dt } = frame
      clock = t
      rotation(
        0.1 * Math.sin(t * 0.23) + frame.pointerY * 0.2,
        0.12 * Math.sin(t * 0.17) - frame.pointerX * 0.24,
        t * 0.035,
        m,
      )
      const flight = foundAt < 0 ? 0 : Math.min(1, (t - foundAt) / FLIGHT)
      const home = flight >= 1
      // The empty orbit is dashed until its electron is back.
      const settled = home ? Math.min(1, (t - foundAt - FLIGHT) / 0.6) : 0

      for (let k = 0; k < 3; k++) {
        angles[k] += ATOM_ORBITS[k].speed * dt
        if (k === LOST.empty) {
          drawOrbit(frame, k, m, LOST.scale, 0.34 * (1 - settled), LOST.cx, LOST.cy, true)
          drawOrbit(frame, k, m, LOST.scale, 0.2 * settled, LOST.cx, LOST.cy)
        } else {
          drawOrbit(frame, k, m, LOST.scale, 0.2, LOST.cx, LOST.cy)
        }
      }
      glow(frame, LOST.cx, LOST.cy, 34, 0.45)
      dot(frame, LOST.cx, LOST.cy, 5.5, 1, frame.gold)
      for (let k = 0; k < 3; k++) {
        if (k !== LOST.empty || home) {
          drawElectron(
            frame,
            k,
            angles[k],
            m,
            LOST.scale,
            LOST.cx,
            LOST.cy,
            k === LOST.empty ? settled : 1,
          )
        }
      }
      if (home && settled >= 1) return

      if (foundAt < 0) {
        // Still lost: the cloud drifts a little around its place.
        strayX = LOST.homeX + 13 * Math.sin(t * 0.5) + 6 * Math.sin(t * 1.3 + 1)
        strayY = LOST.homeY + 9 * Math.sin(t * 0.37 + 2) + 5 * Math.cos(t * 1.1)
      } else {
        // Found: it flies in an arc to the place on its orbit where it should be by now.
        atomPoint(LOST.empty, angles[LOST.empty], LOST.scale, m, point, LOST.cx, LOST.cy)
        const u = easeInOut(flight)
        const lift = Math.sin(Math.PI * u) * 46
        strayX = fromX + (point[0] - fromX) * u
        strayY = fromY + (point[1] - fromY) * u - lift
      }

      // Measuring the electron squeezes the cloud to a point.
      const squeeze = foundAt < 0 ? 1 : Math.max(0, 1 - (t - foundAt) / 0.3)
      if (squeeze > 0) {
        for (let i = 0; i < DOTS * 4; i += 4) {
          if (t - cloud[i + 2] > cloud[i + 3]) {
            cloud[i] = bell() * SPREAD
            cloud[i + 1] = bell() * SPREAD
            cloud[i + 2] = t
            cloud[i + 3] = 0.25 + Math.random() * 0.6
          }
          const life = (t - cloud[i + 2]) / cloud[i + 3]
          dot(
            frame,
            strayX + cloud[i] * squeeze,
            strayY + cloud[i + 1] * squeeze,
            2,
            0.9 * Math.sin(Math.PI * life),
            frame.gold,
          )
        }
      }
      const fade = 1 - settled
      glow(frame, strayX, strayY, 32 - 15 * (1 - squeeze), (0.38 + 0.12 * (1 - squeeze)) * fade)
      if (squeeze < 1 && !home)
        dot(frame, strayX, strayY, 4 * LOST.scale + 1, 1 - squeeze, frame.gold)
    },
    dispose() {
      host.hit?.removeEventListener('click', find)
    },
  }
}

export default function start(stage: HTMLElement): () => void {
  return startScene(stage, create)
}
