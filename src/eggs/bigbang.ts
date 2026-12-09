import { prefersStill, track } from './dom'

/**
 * A big bang on a canvas: particles leave the centre of the window, spread and cool from
 * white-gold to the navy of the brand, and fade. The canvas exists only while it plays.
 */

const SECONDS = 3.2
const HOT = [255, 246, 220]
const GOLD = [186, 157, 108]
const NAVY = [7, 7, 91]

interface Particle {
  angle: number
  /** How far it ends up from the centre, in px. */
  reach: number
  size: number
}

function mix(from: number[], to: number[], amount: number): string {
  const channel = (index: number) => Math.round(from[index] + (to[index] - from[index]) * amount)
  return `${channel(0)} ${channel(1)} ${channel(2)}`
}

/** White-gold while hot, gold as it cools, navy when cold. `cooling` runs from 0 to 1. */
function colour(cooling: number): string {
  return cooling < 0.4 ? mix(HOT, GOLD, cooling / 0.4) : mix(GOLD, NAVY, (cooling - 0.4) / 0.6)
}

let stopCurrent = () => {}

export function bigBang(): void {
  stopCurrent()

  const canvas = document.createElement('canvas')
  const context = canvas.getContext('2d')
  if (!context) return

  const width = window.innerWidth
  const height = window.innerHeight
  const ratio = Math.min(window.devicePixelRatio || 1, 2)
  canvas.className = 'lab-overlay'
  canvas.setAttribute('aria-hidden', 'true')
  canvas.width = Math.round(width * ratio)
  canvas.height = Math.round(height * ratio)
  context.scale(ratio, ratio)
  document.body.append(canvas)

  const centreX = width / 2
  const centreY = height / 2
  const edge = Math.hypot(centreX, centreY)
  const count = Math.round(Math.min(420, Math.max(160, (width * height) / 3600)))
  const particles: Particle[] = Array.from({ length: count }, () => ({
    angle: Math.random() * Math.PI * 2,
    // The square root spreads them evenly over the disc instead of crowding the centre.
    reach: edge * (0.08 + 1.05 * Math.sqrt(Math.random())),
    size: 0.7 + Math.random() * 1.9,
  }))

  let frame = 0
  const start = performance.now()
  const stop = track(() => {
    cancelAnimationFrame(frame)
    canvas.remove()
    stopCurrent = () => {}
  })
  stopCurrent = stop

  const draw = (now: number) => {
    // The first frame can carry a time from just before the start: never below zero.
    const seconds = Math.max(0, (now - start) / 1000)
    if (seconds >= SECONDS || document.hidden || prefersStill()) {
      stop()
      return
    }
    const time = seconds / SECONDS
    // The scale factor of a universe filled with matter grows as t^(2/3): fast, then slower.
    const scale = Math.pow(time, 2 / 3)

    context.clearRect(0, 0, width, height)

    // A moment of night, so the first light shows on a light page too.
    const veil = Math.min(1, seconds / 0.12) * Math.min(1, Math.max(0, (2.7 - seconds) / 1.6))
    context.fillStyle = `rgb(4 4 58 / ${0.9 * veil})`
    context.fillRect(0, 0, width, height)

    // The first glow at the centre.
    const glow = Math.max(0, 1 - seconds / 0.7)
    if (glow > 0) {
      const radius = 40 + edge * 0.45 * scale
      const gradient = context.createRadialGradient(centreX, centreY, 0, centreX, centreY, radius)
      gradient.addColorStop(0, `rgb(255 246 220 / ${0.85 * glow})`)
      gradient.addColorStop(0.4, `rgb(186 157 108 / ${0.3 * glow})`)
      gradient.addColorStop(1, 'rgb(186 157 108 / 0)')
      context.fillStyle = gradient
      context.fillRect(0, 0, width, height)
    }

    // Everything recedes in proportion to its distance, and cools as space stretches.
    const fade = Math.min(1, (1 - time) / 0.35)
    context.fillStyle = `rgb(${colour(scale)} / ${fade})`
    context.beginPath()
    for (const particle of particles) {
      const distance = particle.reach * scale
      const x = centreX + Math.cos(particle.angle) * distance
      const y = centreY + Math.sin(particle.angle) * distance
      context.moveTo(x + particle.size, y)
      context.arc(x, y, particle.size, 0, Math.PI * 2)
    }
    context.fill()

    // A caption, while the night lasts.
    const caption = Math.min(1, Math.max(0, (seconds - 0.4) / 0.4)) * veil
    if (caption > 0) {
      context.font = '12px ui-monospace, SFMono-Regular, Menlo, monospace'
      context.textAlign = 'center'
      context.fillStyle = `rgb(255 246 220 / ${0.85 * caption})`
      // Under the centre, clear of the note that sits at the bottom of the window.
      context.fillText(
        't = 0 · about 13.8 billion years ago',
        centreX,
        centreY + Math.min(height * 0.3, 220),
      )
    }

    frame = requestAnimationFrame(draw)
  }

  frame = requestAnimationFrame(draw)
}
