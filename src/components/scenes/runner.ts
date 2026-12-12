// The drawing loop of a hero scene. The worker (sceneWorker.ts) runs it on a canvas the page has
// handed over, so the drawing never asks the page for a frame of its own; engine.ts runs it on
// the page itself in browsers that cannot hand a canvas over. It touches no page elements.
import { clamp, type CreateScene, type Frame } from './frame'
import { STAGE } from './geometry'

/** A canvas on the page, or one handed to the worker. */
export type AnyCanvas = HTMLCanvasElement | OffscreenCanvas

/** What the page tells the loop. */
export type Input =
  /** The drawing's size in CSS pixels, pixels per CSS pixel, and whether it sits beside the text. */
  | { type: 'layout'; size: number; density: number; wide: boolean }
  /** Colours as "r g b", and the line strength, from the stage's CSS variables. */
  | { type: 'theme'; ink: string; gold: string; line: number }
  /** Where the mouse is, -1 to 1 around the middle of the drawing. */
  | { type: 'pointer'; x: number; y: number }
  /** How far the hero has scrolled away, 0 to 1. */
  | { type: 'scroll'; away: number }
  /** Whether the drawing should move (on screen, tab shown, motion not paused). */
  | { type: 'run'; on: boolean }
  /** The visitor clicked the drawing's hidden spot. */
  | { type: 'hit' }

/** What the loop tells the page. */
export type Output = { type: 'live' } | { type: 'note'; text: string | null }

export interface Clock {
  request(callback: (now: number) => void): number
  cancel(id: number): void
}

export interface Runner {
  handle(input: Input): void
  stop(): void
}

interface Options {
  canvas: AnyCanvas
  create: CreateScene
  clock: Clock
  /** A blank canvas `size` pixels square (only the page can make one of its own elements). */
  makeCanvas(size: number): AnyCanvas
  send(output: Output): void
}

/**
 * The fade of the still drawing's mask on wide screens (hero.css), painted once per size into
 * its own canvas: round, towards the text, and at the top, where the square can reach up under
 * the links of the top bar. Each frame then needs one copy of it instead of three gradients.
 */
function paintFade(fade: AnyCanvas, scale: number): void {
  const ctx = (fade as HTMLCanvasElement).getContext('2d')
  if (!ctx) return
  const middle = STAGE / 2
  const round = ctx.createRadialGradient(middle, middle, 0, middle, middle, middle)
  round.addColorStop(0, '#000')
  round.addColorStop(0.66, '#000')
  round.addColorStop(1, 'rgb(0 0 0 / 0)')
  const side = ctx.createLinearGradient(0, 0, STAGE, 0)
  side.addColorStop(0, 'rgb(0 0 0 / 0)')
  side.addColorStop(0.03, 'rgb(0 0 0 / 0)')
  side.addColorStop(0.36, '#000')
  side.addColorStop(1, '#000')
  const top = ctx.createLinearGradient(0, 0, 0, STAGE)
  top.addColorStop(0, 'rgb(0 0 0 / 0)')
  top.addColorStop(0.14, 'rgb(0 0 0 / 0)')
  top.addColorStop(0.3, '#000')
  top.addColorStop(1, '#000')
  ctx.setTransform(scale, 0, 0, scale, 0, 0)
  ctx.fillStyle = '#000'
  ctx.fillRect(0, 0, STAGE, STAGE)
  ctx.globalCompositeOperation = 'destination-in'
  for (const gradient of [round, side, top]) {
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, STAGE, STAGE)
  }
}

/** Starts `create`'s scene on `canvas`; it moves once told `run` and has a layout and a theme. */
export function createRunner({ canvas, create, clock, makeCanvas, send }: Options): Runner {
  const ctx = (canvas as HTMLCanvasElement).getContext('2d')
  if (!ctx) return { handle() {}, stop() {} }

  const frame: Frame = {
    ctx,
    t: 0,
    dt: 0,
    px: 1,
    pointerX: 0,
    pointerY: 0,
    scroll: 0,
    ink: '',
    gold: '',
    goldSoft: '',
    goldClear: '',
    line: 1,
  }

  const hits = new Set<() => void>()
  const scene = create({
    onHit(listener) {
      hits.add(listener)
      return () => hits.delete(listener)
    },
    note(text) {
      send({ type: 'note', text })
    },
  })

  let request = 0
  let last = 0
  let live = false
  let size = 0
  let density = 1
  let fade: AnyCanvas | null = null
  let targetX = 0
  let targetY = 0
  let away = 0

  const paint = () => {
    if (!size || !frame.ink) return
    const scale = (size * density) / STAGE
    ctx.setTransform(scale, 0, 0, scale, 0, 0)
    ctx.clearRect(0, 0, STAGE, STAGE)
    ctx.globalAlpha = 1
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    scene.draw(frame)
    if (fade) {
      ctx.setTransform(1, 0, 0, 1, 0, 0)
      ctx.globalAlpha = 1
      ctx.globalCompositeOperation = 'destination-in'
      ctx.drawImage(fade, 0, 0)
      ctx.globalCompositeOperation = 'source-over'
    }
  }

  const tick = (now: number) => {
    request = clock.request(tick)
    // A long gap (a slow frame, a debugger) must not make the drawing jump.
    frame.dt = clamp((now - last) / 1000, 0, 0.05)
    last = now
    frame.t += frame.dt
    const ease = 1 - Math.exp(-frame.dt * 3.5)
    frame.pointerX += (targetX - frame.pointerX) * ease
    frame.pointerY += (targetY - frame.pointerY) * ease
    frame.scroll = away
    paint()
    // The still drawing gives way to the canvas once there is a frame to show.
    if (!live && size && frame.ink) {
      live = true
      send({ type: 'live' })
    }
  }

  const run = (on: boolean) => {
    if (on && !request) {
      last = performance.now()
      request = clock.request(tick)
    } else if (!on && request) {
      clock.cancel(request)
      request = 0
    }
  }

  return {
    handle(input) {
      switch (input.type) {
        case 'layout': {
          size = input.size
          density = input.density
          const pixels = Math.round(size * density)
          const resized = canvas.width !== pixels
          if (resized) {
            canvas.width = pixels
            canvas.height = pixels
          }
          frame.px = size ? STAGE / size : 1
          // Beside the text (wide screens) the canvas fades itself out: a CSS mask over a canvas
          // that changes every frame would be recomposited every frame, which laptops feel.
          if (!input.wide || !pixels) fade = null
          else if (!fade || resized || fade.width !== pixels) {
            fade = makeCanvas(pixels)
            paintFade(fade, (size * density) / STAGE)
          }
          // Resizing wipes a canvas: repaint at once, also while the loop sleeps.
          if (live) paint()
          break
        }
        case 'theme':
          frame.ink = `rgb(${input.ink})`
          frame.gold = `rgb(${input.gold})`
          frame.goldSoft = `rgb(${input.gold} / 0.3)`
          frame.goldClear = `rgb(${input.gold} / 0)`
          frame.line = input.line
          if (live && !request) paint()
          break
        case 'pointer':
          targetX = input.x
          targetY = input.y
          break
        case 'scroll':
          away = input.away
          break
        case 'run':
          run(input.on)
          break
        case 'hit':
          for (const listener of hits) listener()
          break
      }
    },
    stop() {
      run(false)
      hits.clear()
      scene.dispose?.()
    },
  }
}
