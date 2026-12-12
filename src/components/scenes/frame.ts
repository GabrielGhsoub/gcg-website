// What a hero scene works with. Nothing here touches the page, so the same scenes run in the
// drawing worker (sceneWorker.ts) and, where a browser cannot hand a canvas to a worker, on the
// page itself (engine.ts).

/** What a scene gets for every frame. Reused from frame to frame: do not keep it. */
export interface Frame {
  /** In the worker this is the context of the handed-over canvas, which draws the same way. */
  ctx: CanvasRenderingContext2D
  /** Seconds the drawing has been running (it stands still while paused). */
  t: number
  /** Seconds since the previous frame. */
  dt: number
  /** Stage units in one CSS pixel: multiply by it for hairlines that stay 1px on any screen. */
  px: number
  /** Where the mouse is, from -1 to 1 around the middle of the drawing, eased. */
  pointerX: number
  pointerY: number
  /** How far the hero has scrolled away, 0 to 1. */
  scroll: number
  /** Line colour and energy colour of the current theme. */
  ink: string
  gold: string
  /** The energy colour at a third of its strength and fully clear, for glows. */
  goldSoft: string
  goldClear: string
  /** How strongly the theme wants the line colour drawn: 1, or a little more (hero.css). */
  line: number
}

export interface Scene {
  draw(frame: Frame): void
  dispose?(): void
}

/** What a scene may ask of the page around it. */
export interface Host {
  /** Calls `listener` when the visitor clicks the drawing's hidden spot; returns the undo. */
  onHit(listener: () => void): () => void
  /** Replace the small formula in the caption; null puts the original back. */
  note(text: string | null): void
}

export type CreateScene = (host: Host) => Scene

export const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value))

/** A soft round glow in the energy colour. */
export function glow(frame: Frame, x: number, y: number, radius: number, strength: number): void {
  const { ctx } = frame
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius)
  gradient.addColorStop(0, frame.gold)
  gradient.addColorStop(0.35, frame.goldSoft)
  gradient.addColorStop(1, frame.goldClear)
  ctx.globalAlpha = strength
  ctx.fillStyle = gradient
  ctx.beginPath()
  ctx.arc(x, y, radius, 0, Math.PI * 2)
  ctx.fill()
}

/** A filled dot. */
export function dot(
  frame: Frame,
  x: number,
  y: number,
  radius: number,
  strength: number,
  colour: string,
): void {
  const { ctx } = frame
  ctx.globalAlpha = strength
  ctx.fillStyle = colour
  ctx.beginPath()
  ctx.arc(x, y, radius, 0, Math.PI * 2)
  ctx.fill()
}
