// Legal pages: the quiet version of the atom. Three orbits turning slowly, two electrons.
import { drawElectron, drawOrbit } from './atomKit'
import { dot, startScene, type CreateScene } from './engine'
import { ATOM_ORBITS, MID, rotation, type Matrix } from './geometry'

const create: CreateScene = () => {
  const m: Matrix = []
  const angles = ATOM_ORBITS.map((orbit) => orbit.start)
  return {
    draw(frame) {
      const { t, dt } = frame
      rotation(
        0.08 * Math.sin(t * 0.2) + frame.pointerY * 0.12,
        0.1 * Math.sin(t * 0.15) - frame.pointerX * 0.16,
        t * 0.03,
        m,
      )
      for (let k = 0; k < 3; k++) {
        angles[k] += ATOM_ORBITS[k].speed * dt * 0.75
        drawOrbit(frame, k, m, 1, 0.18)
      }
      dot(frame, MID, MID, 4, 0.3, frame.ink)
      drawElectron(frame, 0, angles[0], m, 1, MID, MID, 0.9)
      drawElectron(frame, 1, angles[1], m, 1, MID, MID, 0.9)
    },
  }
}

export default function start(stage: HTMLElement): () => void {
  return startScene(stage, create)
}
