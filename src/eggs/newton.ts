import { h, prefersStill, track } from './dom'

/**
 * Newton's apple: it hangs for a moment under the top bar, then falls with a constant
 * acceleration at a stated scale, bounces a few times and rolls away. Marks left at equal
 * time steps show the growing distance between them, as in a strobe photograph.
 */

/** Metres per second squared, and the scale of the drawing: one pixel is one centimetre. */
const G = 9.81
const PX_PER_METRE = 100
/** The share of its speed the apple keeps at each bounce. Apples are not bouncy. */
const RESTITUTION = 0.45
/** Below this rebound speed (px/s) it stays on the ground. */
const REST_SPEED = 60
const SIZE = 48
const MARK_SECONDS = 0.25
/** Seconds it hangs at rest before it is let go, so the start from zero speed is seen. */
const HANG_SECONDS = 0.45

const SCALE_NOTE = '1 px = 1 cm · g = 9.81 m/s² · y = ½gt²'
const LOCAL_NOTE = 'Beirut (33.9° N, sea level): g ≈ 9.796 m/s². Standard gravity: 9.806 65 m/s².'

const APPLE =
  '<svg viewBox="0 0 48 48" width="48" height="48" fill="none" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">' +
  '<path class="lab-apple-body" d="M24 15.5c-3.2-3.4-9-3.8-12.6-.3-4 3.9-4.4 11-1.4 17.3 2.5 5.3 6.8 9 10.2 8 1.6-.4 2.4-1.1 3.8-1.1s2.2.7 3.8 1.1c3.4 1 7.7-2.7 10.2-8 3-6.3 2.6-13.4-1.4-17.3-3.6-3.5-9.4-3.1-12.6.3Z"/>' +
  '<path class="lab-apple-stem" d="M24 15.5c-.2-3.2.8-6 3-8.3"/>' +
  '<path class="lab-apple-leaf" d="M27.5 9.5c2.3-3 6-4 9-2.8-1 3.3-4.8 5-9 2.8Z"/>' +
  '</svg>'

let stopCurrent = () => {}

export function dropApple(): void {
  // One apple at a time: a new one replaces the one still on screen.
  stopCurrent()

  const width = window.innerWidth
  const height = window.innerHeight
  const gravity = G * PX_PER_METRE
  const ground = height - SIZE - 10
  // It starts under the top bar; on a narrow screen also under the caption, which is there.
  const startY = width < 1024 ? 124 : 92
  const startX = width * (0.3 + Math.random() * 0.4) - SIZE / 2
  // After the first bounce it rolls towards the middle, so it never leaves the window.
  const towardsMiddle = startX + SIZE / 2 < width / 2 ? 1 : -1

  const apple = h('div', { class: 'lab-apple' })
  apple.innerHTML = APPLE
  const local = h('span', { class: 'lab-caption-more' }, LOCAL_NOTE)
  const caption = h('p', { class: 'lab-caption' }, h('span', {}, SCALE_NOTE), local)
  const overlay = h('div', { class: 'lab-overlay', 'aria-hidden': 'true' }, caption, apple)

  // One mark every quarter second of the first fall: 0.31 m, 1.23 m, 2.76 m, 4.91 m...
  const marks: { time: number; element: HTMLElement }[] = []
  for (let step = 1; ; step++) {
    const time = step * MARK_SECONDS
    const metres = 0.5 * G * time * time
    const y = startY + metres * PX_PER_METRE
    if (y > ground) break
    const mark = h('span', { class: 'lab-mark' }, `${time.toFixed(2)} s · ${metres.toFixed(2)} m`)
    mark.style.top = `${y + SIZE / 2}px`
    if (towardsMiddle > 0) mark.style.left = `${startX + SIZE + 6}px`
    else {
      mark.style.right = `${width - startX + 6}px`
      mark.dataset.side = 'left'
    }
    marks.push({ time, element: mark })
    overlay.append(mark)
  }
  document.body.append(overlay)

  let x = startX
  let y = startY
  let speedX = 0
  let speedY = 0
  let angle = 0
  let floor = ground
  let hanging = HANG_SECONDS
  let fallTime = 0
  let landed = false
  let resting = false
  let restTime = 0
  let frame = 0
  let last = performance.now()

  const stop = track(() => {
    cancelAnimationFrame(frame)
    overlay.remove()
    stopCurrent = () => {}
  })
  stopCurrent = stop

  // The note of the discovery may lie in the way: the apple then lands on it, not behind it.
  const landingHeight = () => {
    const note = document.querySelector('.lab-toast')?.getBoundingClientRect()
    const centre = startX + SIZE / 2
    const reach = 70
    if (!note || note.top < startY + SIZE * 2) return ground
    if (centre - reach < note.left || centre + reach > note.right) return ground
    return Math.min(ground, note.top - SIZE + 1)
  }

  const draw = () => {
    apple.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${angle}rad)`
  }

  const step = (now: number) => {
    // Motion was paused while it fell: take it away rather than leave it hanging in the air.
    if (prefersStill()) {
      stop()
      return
    }
    // A tab that was hidden resumes where it stopped instead of jumping ahead.
    const dt = Math.min((now - last) / 1000, 1 / 30)
    last = now

    if (hanging > 0) {
      hanging -= dt
      if (hanging <= 0) floor = landingHeight()
    } else if (!resting) {
      // Exact for a constant acceleration: y = y0 + v·t + ½·g·t².
      y += speedY * dt + 0.5 * gravity * dt * dt
      speedY += gravity * dt
      if (!landed) {
        fallTime += dt
        for (const mark of marks) {
          if (fallTime >= mark.time) mark.element.dataset.shown = ''
        }
      }
      if (y >= floor) {
        y = floor
        if (!landed) {
          landed = true
          speedX = towardsMiddle * 70
        }
        speedY = -speedY * RESTITUTION
        if (Math.abs(speedY) < REST_SPEED) {
          speedY = 0
          resting = true
          caption.dataset.landed = ''
        }
      }
    } else {
      restTime += dt
      // Rolling friction slows it down.
      speedX *= Math.exp(-1.4 * dt)
      if (restTime > 0.9) apple.dataset.leaving = ''
      if (restTime > 6.5) overlay.dataset.leaving = ''
      if (restTime > 7) {
        stop()
        return
      }
    }
    x += speedX * dt
    // Rolling without slipping: it turns by the distance covered over its radius.
    angle += (speedX * dt) / (SIZE / 2)
    draw()
    frame = requestAnimationFrame(step)
  }

  draw()
  frame = requestAnimationFrame(step)
}
