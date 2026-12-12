// Runs one hero drawing on its canvas. Loaded only after the page is alive, together with the
// one scene the page shows (see index.ts), and only on wide screens (see useScene.ts).
import { STAGE } from './geometry'

/** What a scene gets for every frame. Reused from frame to frame: do not keep it. */
export interface Frame {
  ctx: CanvasRenderingContext2D
  /** Seconds the drawing has been running (it stands still while paused). */
  t: number
  /** Seconds since the previous frame. */
  dt: number
  /** Stage units in one CSS pixel: multiply by it for hairlines that stay 1px on any screen. */
  px: number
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

/** The parts of the page a scene may touch. */
export interface Host {
  /** The square the drawing lives in. */
  stage: HTMLElement
  /** The invisible click target of scenes that have a hidden surprise. */
  hit: HTMLElement | null
}

export type CreateScene = (host: Host) => Scene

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

/** About 30 frames a second: plenty for drawings this slow, and half the work of 60. */
const FRAME_MS = 1000 / 30
/** The drawing rests after this long without a pointer, key, wheel or scroll. */
const IDLE_MS = 12_000
/** The wait between frames ends this much early, so the next frame is not a whole one late. */
const FRAME_SLACK_MS = 8
/** Canvas pixels per CSS pixel, at most: sharp enough behind the text, about half of 2×. */
const MAX_DENSITY = 1.5

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

/**
 * The same fade as the still drawing's mask (hero.css): round, towards the text, and at the
 * top, where the square can reach up under the links of the top bar. Painted once for each
 * size of the canvas, then laid over every frame in a single step.
 */
function makeFade(pixels: number): HTMLCanvasElement | null {
  const fade = document.createElement('canvas')
  fade.width = pixels
  fade.height = pixels
  const ctx = fade.getContext('2d')
  if (!ctx) return null
  const scale = pixels / STAGE
  ctx.setTransform(scale, 0, 0, scale, 0, 0)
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
  ctx.fillStyle = round
  ctx.fillRect(0, 0, STAGE, STAGE)
  ctx.globalCompositeOperation = 'destination-in'
  for (const gradient of [side, top]) {
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, STAGE, STAGE)
  }
  return fade
}

/**
 * Paint `create`'s scene on the canvas inside `stage` until the returned function is called,
 * about 30 times a second. The loop sleeps while the hero is off screen, the tab is hidden,
 * motion is paused from the footer (data-motion="paused" on <html>) or the visitor asks for
 * reduced motion.
 */
export function startScene(stage: HTMLElement, create: CreateScene): () => void {
  const canvas = stage.querySelector('canvas')
  const ctx = canvas?.getContext('2d')
  if (!canvas || !ctx) return () => {}

  const root = document.documentElement
  const hero = stage.closest('section') ?? stage
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
  // Touch screens (tablets, mostly) get one canvas pixel per CSS pixel.
  const coarse = window.matchMedia('(pointer: coarse)')

  const frame: Frame = {
    ctx,
    t: 0,
    dt: 0,
    px: 1,
    ink: '',
    gold: '',
    goldSoft: '',
    goldClear: '',
    line: 1,
  }

  const scene = create({ stage, hit: hero.querySelector<HTMLElement>('[data-scene-hit]') })

  let request = 0
  let timer = 0
  let last = 0
  let onScreen = false
  // A page left alone stops drawing after a while and starts again at the next sign of life,
  // so an open tab in the background of a laptop costs nothing.
  let awake = true
  let dozeTimer = 0
  let size = 0
  // The fade is painted by the canvas itself: a CSS mask over a canvas that changes every
  // frame would be recomposited every frame.
  let fade: HTMLCanvasElement | null = null

  const readTheme = () => {
    const style = getComputedStyle(stage)
    const gold = style.getPropertyValue('--scene-gold').trim() || '186 157 108'
    frame.ink = `rgb(${style.getPropertyValue('--scene-ink').trim() || '7 7 91'})`
    frame.gold = `rgb(${gold})`
    frame.goldSoft = `rgb(${gold} / 0.3)`
    frame.goldClear = `rgb(${gold} / 0)`
    frame.line = parseFloat(style.getPropertyValue('--scene-line')) || 1
  }

  const paint = () => {
    if (!size || !canvas.width) return
    const scale = canvas.width / STAGE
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

  const running = () => request !== 0 || timer !== 0

  const tick = (now: number) => {
    request = 0
    // A long gap (a slow frame, a debugger) must not make the drawing jump.
    frame.dt = clamp((now - last) / 1000, 0, 0.1)
    last = now
    frame.t += frame.dt
    paint()
    // The still drawing gives way to the canvas once there is a frame to show.
    if (stage.dataset.live !== 'true') stage.dataset.live = 'true'
    // Between two frames the page is left alone: no callback runs until the next one is due.
    const wait = FRAME_MS - FRAME_SLACK_MS - (performance.now() - now)
    timer = window.setTimeout(next, Math.max(0, wait))
  }

  const next = () => {
    timer = 0
    request = requestAnimationFrame(tick)
  }

  const halt = () => {
    cancelAnimationFrame(request)
    window.clearTimeout(timer)
    request = 0
    timer = 0
  }

  const update = () => {
    const run =
      awake && onScreen && !document.hidden && !reduced.matches && root.dataset.motion !== 'paused'
    if (run && !running()) {
      last = performance.now()
      request = requestAnimationFrame(tick)
    } else if (!run && running()) {
      halt()
    }
    // Reduced motion asked for while the page is open: back to the still drawing.
    if (reduced.matches) delete stage.dataset.live
  }

  const measure = () => {
    size = canvas.clientWidth
    const density = Math.min(window.devicePixelRatio || 1, coarse.matches ? 1 : MAX_DENSITY)
    const pixels = Math.round(size * density)
    if (canvas.width !== pixels || !fade) {
      canvas.width = pixels
      canvas.height = pixels
      fade = pixels ? makeFade(pixels) : null
    }
    frame.px = size ? STAGE / size : 1
    // Resizing wipes a canvas: repaint at once, also while the loop sleeps.
    if (stage.dataset.live === 'true') paint()
  }

  const resizes = new ResizeObserver(measure)
  resizes.observe(stage)
  const views = new IntersectionObserver((entries) => {
    onScreen = entries[entries.length - 1].isIntersecting
    update()
  })
  views.observe(hero)
  // The theme button and the footer's pause control both write on <html>.
  const attributes = new MutationObserver(() => {
    readTheme()
    update()
    if (!running() && stage.dataset.live === 'true') paint()
  })
  attributes.observe(root, { attributes: true, attributeFilter: ['data-theme', 'data-motion'] })

  const doze = () => {
    awake = false
    update()
  }
  const wake = () => {
    window.clearTimeout(dozeTimer)
    dozeTimer = window.setTimeout(doze, IDLE_MS)
    if (!awake) {
      awake = true
      update()
    }
  }
  const signs = ['pointermove', 'pointerdown', 'keydown', 'scroll', 'wheel'] as const
  for (const sign of signs) window.addEventListener(sign, wake, { passive: true })

  document.addEventListener('visibilitychange', update)
  reduced.addEventListener('change', update)

  readTheme()
  measure()
  wake()

  return () => {
    halt()
    window.clearTimeout(dozeTimer)
    for (const sign of signs) window.removeEventListener(sign, wake)
    resizes.disconnect()
    views.disconnect()
    attributes.disconnect()
    document.removeEventListener('visibilitychange', update)
    reduced.removeEventListener('change', update)
    scene.dispose?.()
    delete stage.dataset.live
  }
}
