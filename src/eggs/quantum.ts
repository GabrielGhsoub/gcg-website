import { h, isTouchDevice } from './dom'
import { announce } from './notebook'

/**
 * Superposition mode: every heading and card of the page shows two faint ghosts of itself
 * (the CSS is in lab.css) until the visitor "observes" it with the pointer or the keyboard.
 * An observed element stays sharp for as long as the mode lasts.
 */

// The same elements as in lab.css: headings, and the rounded cards of the site.
const SUPERPOSED = 'main :is(h1, h2, h3, [class~="rounded-xl"], [class~="rounded-2xl"])'

let on = false
let badge: HTMLElement | null = null

function observe(event: Event): void {
  if (!(event.target instanceof Element)) return
  // A heading inside a card: looking at it settles the card as well.
  let element = event.target.closest(SUPERPOSED)
  while (element) {
    element.setAttribute('data-observed', '')
    element = element.parentElement?.closest(SUPERPOSED) ?? null
  }
}

export function quantumIsOn(): boolean {
  return on
}

export function enterQuantum(): void {
  if (on) return
  on = true
  document.documentElement.dataset.quantum = ''
  const leave = isTouchDevice()
    ? 'Type quantum in the notebook again to leave.'
    : 'Esc, or typing quantum again, leaves.'
  badge = h(
    'p',
    { class: 'lab-badge', 'aria-hidden': 'true' },
    h('span', { class: 'lab-badge-symbol' }, 'ψ'),
    `Superposition: headings and cards are in two states until you observe them. ${leave}`,
  )
  document.body.append(badge)
  document.addEventListener('pointerover', observe, { passive: true })
  document.addEventListener('focusin', observe)
  announce(
    `Superposition mode is on. Headings and cards show two faint ghost states until you hover or focus them. ${leave}`,
  )
}

export function leaveQuantum(): void {
  if (!on) return
  on = false
  delete document.documentElement.dataset.quantum
  badge?.remove()
  badge = null
  document.removeEventListener('pointerover', observe)
  document.removeEventListener('focusin', observe)
  for (const element of document.querySelectorAll('[data-observed]')) {
    element.removeAttribute('data-observed')
  }
  announce('Superposition mode is off.')
}
