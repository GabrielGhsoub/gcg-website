// Runs one hero drawing on its canvas. Loaded only after the page is alive, together with the
// one scene the page shows (see index.ts).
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

/** The parts of the page a scene may touch. */
export interface Host {
  /** The square the drawing lives in. */
  stage: HTMLElement
  /** The invisible click target of scenes that have a hidden surprise. */
  hit: HTMLElement | null
  /** Replace the small formula in the caption; null puts the original back. */
  note(text: string | null): void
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

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

/**
 * The same fade as the still drawing's mask on wide screens (hero.css): round, towards the
 * text, and at the top, where the square can reach up under the links of the top bar.
 */
function makeFades(ctx: CanvasRenderingContext2D): CanvasGradient[] {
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
  return [round, side, top]
}

/**
 * Paint `create`'s scene on the canvas inside `stage` until the returned function is called.
 * The loop sleeps while the hero is off screen, the tab is hidden, motion is paused from the
 * footer (data-motion="paused" on <html>) or the visitor asks for reduced motion.
 */
export function startScene(stage: HTMLElement, create: CreateScene): () => void {
  const canvas = stage.querySelector('canvas')
  const ctx = canvas?.getContext('2d')
  if (!canvas || !ctx) return () => {}

  const root = document.documentElement
  const hero = stage.closest('section') ?? stage
  const caption = hero.querySelector<HTMLElement>('[data-scene-note]')
  const originalNote = caption?.textContent ?? ''
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
  // Where CSS cannot follow the scroll position itself, hero.css reads it from --hero-away.
  const cssFollowsScroll = CSS.supports('animation-timeline: scroll()')
  let away = 0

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

  const scene = create({
    stage,
    hit: hero.querySelector<HTMLElement>('[data-scene-hit]'),
    note(text) {
      if (caption) caption.textContent = text ?? originalNote
    },
  })

  let request = 0
  let last = 0
  let onScreen = false
  let size = 0
  let density = 1
  let heroHeight = 1
  // Middle of the drawing: x in the window, y in the page.
  let centreX = 0
  let centreY = 0
  let targetX = 0
  let targetY = 0
  let scrollY = window.scrollY
  // Beside the text (wide screens) the canvas fades itself out: a CSS mask over a canvas that
  // changes every frame would be recomposited every frame, which laptops feel.
  const wide = window.matchMedia('(min-width: 1024px)')
  let fades: CanvasGradient[] = []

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
    if (!size) return
    const scale = (size * density) / STAGE
    ctx.setTransform(scale, 0, 0, scale, 0, 0)
    ctx.clearRect(0, 0, STAGE, STAGE)
    ctx.globalAlpha = 1
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    scene.draw(frame)
    if (wide.matches) {
      if (!fades.length) fades = makeFades(ctx)
      ctx.globalAlpha = 1
      ctx.globalCompositeOperation = 'destination-in'
      for (const fade of fades) {
        ctx.fillStyle = fade
        ctx.fillRect(0, 0, STAGE, STAGE)
      }
      ctx.globalCompositeOperation = 'source-over'
    }
  }

  const tick = (now: number) => {
    request = requestAnimationFrame(tick)
    // A long gap (a slow frame, a debugger) must not make the drawing jump.
    frame.dt = clamp((now - last) / 1000, 0, 0.05)
    last = now
    frame.t += frame.dt
    const ease = 1 - Math.exp(-frame.dt * 3.5)
    frame.pointerX += (targetX - frame.pointerX) * ease
    frame.pointerY += (targetY - frame.pointerY) * ease
    frame.scroll = clamp(scrollY / heroHeight, 0, 1)
    if (!cssFollowsScroll && Math.abs(frame.scroll - away) > 0.002) {
      away = frame.scroll
      hero.style.setProperty('--hero-away', away.toFixed(3))
    }
    paint()
    // The still drawing gives way to the canvas once there is a frame to show.
    if (stage.dataset.live !== 'true') stage.dataset.live = 'true'
  }

  const update = () => {
    const run = onScreen && !document.hidden && !reduced.matches && root.dataset.motion !== 'paused'
    if (run && !request) {
      last = performance.now()
      request = requestAnimationFrame(tick)
    } else if (!run && request) {
      cancelAnimationFrame(request)
      request = 0
    }
    // Reduced motion asked for while the page is open: back to the still drawing.
    if (reduced.matches) delete stage.dataset.live
  }

  const measure = () => {
    const box = stage.getBoundingClientRect()
    size = canvas.clientWidth
    // Sharp on dense screens, but never more than 2× the work.
    density = Math.min(window.devicePixelRatio || 1, 2)
    const pixels = Math.round(size * density)
    if (canvas.width !== pixels) {
      canvas.width = pixels
      canvas.height = pixels
    }
    frame.px = size ? STAGE / size : 1
    heroHeight = Math.max(1, hero.getBoundingClientRect().height)
    scrollY = window.scrollY
    centreX = box.left + box.width / 2
    centreY = box.top + window.scrollY + box.height / 2
    // Resizing wipes a canvas: repaint at once, also while the loop sleeps.
    if (stage.dataset.live === 'true') paint()
  }

  const onPointer = (event: PointerEvent) => {
    // A finger dragging the page is scrolling, not pointing.
    if (event.pointerType === 'touch') return
    targetX = clamp((event.clientX - centreX) / (window.innerWidth / 2), -1, 1)
    targetY = clamp((event.clientY + window.scrollY - centreY) / (window.innerHeight / 2), -1, 1)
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
    if (!request && stage.dataset.live === 'true') paint()
  })
  attributes.observe(root, { attributes: true, attributeFilter: ['data-theme', 'data-motion'] })

  const onScroll = () => {
    scrollY = window.scrollY
  }

  window.addEventListener('pointermove', onPointer, { passive: true })
  window.addEventListener('scroll', onScroll, { passive: true })
  document.addEventListener('visibilitychange', update)
  reduced.addEventListener('change', update)

  readTheme()
  measure()

  return () => {
    cancelAnimationFrame(request)
    request = 0
    resizes.disconnect()
    views.disconnect()
    attributes.disconnect()
    window.removeEventListener('pointermove', onPointer)
    window.removeEventListener('scroll', onScroll)
    document.removeEventListener('visibilitychange', update)
    reduced.removeEventListener('change', update)
    scene.dispose?.()
    if (caption) caption.textContent = originalNote
    hero.style.removeProperty('--hero-away')
    delete stage.dataset.live
  }
}
