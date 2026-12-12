// Runs one hero drawing. Where the browser can, the canvas is handed to a worker of its own
// (sceneWorker.ts) and the page only passes on what the drawing needs to know: its size, the
// theme, the mouse, the scroll and a click on its hidden spot. A drawing on the page itself
// makes the page redo its styles and layers for every frame, which is what made scrolling
// stutter. Browsers that cannot hand a canvas over run the same loop here. Loaded only after
// the page is alive (useScene.ts).
import { clamp } from './frame'
import type { SceneName } from './geometry'
import { loadScene } from './index'
import { createRunner, type Input, type Output, type Runner } from './runner'
import type { Start } from './sceneWorker'

/** Hands `canvas` to a new drawing worker, or returns null where the browser cannot. */
function startWorker(
  canvas: HTMLCanvasElement,
  scene: SceneName,
  receive: (output: Output) => void,
): Worker | null {
  if (!('transferControlToOffscreen' in canvas) || typeof Worker === 'undefined') return null
  let worker: Worker
  try {
    worker = new Worker(new URL('./sceneWorker.ts', import.meta.url), {
      type: 'module',
      name: 'hero-drawing',
    })
  } catch {
    return null
  }
  try {
    const offscreen = canvas.transferControlToOffscreen()
    worker.onmessage = (event: MessageEvent<Output>) => receive(event.data)
    const start: Start = { type: 'start', scene, canvas: offscreen }
    worker.postMessage(start, [offscreen])
    return worker
  } catch {
    worker.terminate()
    return null
  }
}

/**
 * Paint the scene `name` on the canvas inside `stage` until the returned function is called.
 * The drawing sleeps while the hero is off screen, the tab is hidden, motion is paused from the
 * footer (data-motion="paused" on <html>) or the visitor asks for reduced motion.
 */
export function startScene(stage: HTMLElement, name: SceneName): () => void {
  const canvas = stage.querySelector('canvas')
  if (!canvas) return () => {}

  const root = document.documentElement
  const hero = stage.closest('section') ?? stage
  const caption = hero.querySelector<HTMLElement>('[data-scene-note]')
  const hit = hero.querySelector<HTMLElement>('[data-scene-hit]')
  const originalNote = caption?.textContent ?? ''
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
  const wide = window.matchMedia('(min-width: 1024px)')
  // Where CSS cannot follow the scroll position itself, hero.css reads it from --hero-away.
  const cssFollowsScroll = CSS.supports('animation-timeline: scroll()')
  let stopped = false

  const receive = (output: Output) => {
    if (stopped) return
    if (output.type === 'note') {
      if (caption) caption.textContent = output.text ?? originalNote
    } else if (!reduced.matches) {
      // The still drawing gives way to the canvas once there is a frame to show.
      stage.dataset.live = 'true'
    }
  }

  let send: (input: Input) => void
  let halt: () => void
  const worker = startWorker(canvas, name, receive)
  if (worker) {
    send = (input) => worker.postMessage(input)
    halt = () => worker.terminate()
  } else {
    let runner: Runner | null = null
    const waiting: Input[] = []
    send = (input) => {
      if (runner) runner.handle(input)
      else waiting.push(input)
    }
    halt = () => runner?.stop()
    loadScene(name)
      .then((create) => {
        if (stopped) return
        runner = createRunner({
          canvas,
          create,
          clock: {
            request: (callback) => requestAnimationFrame(callback),
            cancel: (id) => cancelAnimationFrame(id),
          },
          makeCanvas: (size) => {
            const fade = document.createElement('canvas')
            fade.width = size
            fade.height = size
            return fade
          },
          send: receive,
        })
        for (const input of waiting.splice(0)) runner.handle(input)
      })
      // Without its file (offline, or a new version just went live) the still drawing stays.
      .catch(() => {})
  }

  let onScreen = false
  let running = false
  let heroHeight = 1
  // Middle of the drawing: x in the window, y in the page.
  let centreX = 0
  let centreY = 0
  let away = -1
  let cssAway = -1

  const update = () => {
    const run = onScreen && !document.hidden && !reduced.matches && root.dataset.motion !== 'paused'
    if (run !== running) {
      running = run
      send({ type: 'run', on: run })
    }
    // Reduced motion asked for while the page is open: back to the still drawing.
    if (reduced.matches) delete stage.dataset.live
  }

  const sendTheme = () => {
    const style = getComputedStyle(stage)
    send({
      type: 'theme',
      ink: style.getPropertyValue('--scene-ink').trim() || '7 7 91',
      gold: style.getPropertyValue('--scene-gold').trim() || '186 157 108',
      line: parseFloat(style.getPropertyValue('--scene-line')) || 1,
    })
  }

  const sendAway = () => {
    const value = clamp(window.scrollY / heroHeight, 0, 1)
    if (value === away) return
    away = value
    send({ type: 'scroll', away: value })
    if (!cssFollowsScroll && Math.abs(value - cssAway) > 0.002) {
      cssAway = value
      hero.style.setProperty('--hero-away', value.toFixed(3))
    }
  }

  const measure = () => {
    const box = stage.getBoundingClientRect()
    heroHeight = Math.max(1, hero.getBoundingClientRect().height)
    centreX = box.left + box.width / 2
    centreY = box.top + window.scrollY + box.height / 2
    send({
      type: 'layout',
      size: canvas.clientWidth,
      // Sharp on dense screens, but never more than 2× the work.
      density: Math.min(window.devicePixelRatio || 1, 2),
      wide: wide.matches,
    })
    sendAway()
  }

  const onPointer = (event: PointerEvent) => {
    // A finger dragging the page is scrolling, not pointing.
    if (event.pointerType === 'touch') return
    send({
      type: 'pointer',
      x: clamp((event.clientX - centreX) / (window.innerWidth / 2), -1, 1),
      y: clamp((event.clientY + window.scrollY - centreY) / (window.innerHeight / 2), -1, 1),
    })
  }

  const onHit = () => send({ type: 'hit' })

  const resizes = new ResizeObserver(measure)
  resizes.observe(stage)
  const views = new IntersectionObserver((entries) => {
    onScreen = entries[entries.length - 1].isIntersecting
    update()
  })
  views.observe(hero)
  // The theme button and the footer's pause control both write on <html>.
  const attributes = new MutationObserver(() => {
    sendTheme()
    update()
  })
  attributes.observe(root, { attributes: true, attributeFilter: ['data-theme', 'data-motion'] })

  window.addEventListener('pointermove', onPointer, { passive: true })
  window.addEventListener('scroll', sendAway, { passive: true })
  document.addEventListener('visibilitychange', update)
  reduced.addEventListener('change', update)
  wide.addEventListener('change', measure)
  hit?.addEventListener('click', onHit)

  sendTheme()
  measure()

  return () => {
    stopped = true
    halt()
    resizes.disconnect()
    views.disconnect()
    attributes.disconnect()
    window.removeEventListener('pointermove', onPointer)
    window.removeEventListener('scroll', sendAway)
    document.removeEventListener('visibilitychange', update)
    reduced.removeEventListener('change', update)
    wide.removeEventListener('change', measure)
    hit?.removeEventListener('click', onHit)
    if (caption) caption.textContent = originalNote
    hero.style.removeProperty('--hero-away')
    delete stage.dataset.live
  }
}
