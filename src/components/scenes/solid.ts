// VR in schools page: an icosahedron with its dual, a dodecahedron, inside. It turns slowly
// in real perspective and the mouse turns it further, like looking around an object.
import { dot, startScene, type CreateScene, type Frame } from './engine'
import { project, rotation, SOLID, solidShapes, type Matrix, type Wireframe } from './geometry'

const create: CreateScene = () => {
  const { outer, inner } = solidShapes()
  const m: Matrix = []
  const point = [0, 0, 0, 0]
  // Projected corners: x, y, depth, scale for each.
  const outerAt = new Float32Array(outer.points.length * 4)
  const innerAt = new Float32Array(inner.points.length * 4)

  const place = (shape: Wireframe, at: Float32Array) => {
    shape.points.forEach(([x, y, z], i) => {
      project(m, x, y, z, SOLID.focal, point)
      at.set(point, i * 4)
    })
  }

  // Edges near the viewer are drawn stronger than those at the back.
  const edges = (
    frame: Frame,
    shape: Wireframe,
    at: Float32Array,
    reach: number,
    far: number,
    near: number,
  ) => {
    const { ctx } = frame
    for (const [i, j] of shape.edges) {
      const front = ((at[i * 4 + 2] + at[j * 4 + 2]) / 2 / reach + 1) / 2
      ctx.globalAlpha = far + (near - far) * front * front
      ctx.beginPath()
      ctx.moveTo(at[i * 4], at[i * 4 + 1])
      ctx.lineTo(at[j * 4], at[j * 4 + 1])
      ctx.stroke()
    }
  }

  return {
    draw(frame) {
      const { ctx, t, px } = frame
      rotation(
        SOLID.rest[0] + 0.1 * Math.sin(t * 0.21) + frame.pointerY * 0.5,
        SOLID.rest[1] + t * 0.16 + frame.pointerX * 0.8,
        SOLID.rest[2],
        m,
      )
      place(outer, outerAt)
      place(inner, innerAt)

      ctx.lineWidth = 1.1 * px
      ctx.strokeStyle = frame.gold
      edges(frame, inner, innerAt, SOLID.inner, 0.14, 0.7)
      ctx.lineWidth = 1.25 * px
      ctx.strokeStyle = frame.ink
      edges(frame, outer, outerAt, SOLID.outer, 0.07, 0.44)

      for (let i = 0; i < innerAt.length; i += 4) {
        const front = (innerAt[i + 2] / SOLID.inner + 1) / 2
        dot(frame, innerAt[i], innerAt[i + 1], 1.9 * innerAt[i + 3], 0.2 + 0.7 * front, frame.gold)
      }
      for (let i = 0; i < outerAt.length; i += 4) {
        const front = (outerAt[i + 2] / SOLID.outer + 1) / 2
        dot(frame, outerAt[i], outerAt[i + 1], 3.1 * outerAt[i + 3], 0.16 + 0.5 * front, frame.ink)
      }
    },
  }
}

export default function start(stage: HTMLElement): () => void {
  return startScene(stage, create)
}
