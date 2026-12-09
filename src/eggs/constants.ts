import { prefersStill } from './dom'
import { record } from './notebook'

/**
 * The row of constants in the footer (src/components/FooterConstants.tsx). Its tooltips work
 * with CSS alone; this adds what CSS cannot do: a tap keeps a tooltip open, Escape closes
 * it, the first look counts as a discovery, and c counts how far light has gone meanwhile.
 */

const CONSTANT = '.lab-constant'
// A pointer that only crosses the row on its way elsewhere has not looked at it.
const LOOK_MS = 450

const LIGHT_KM_PER_SECOND = 299_792.458
const MOON_KM = 384_400
const SUN_KM = 149_597_870.7

function lightReadout(): string {
  // performance.now() counts from the moment this page was opened.
  const km = (performance.now() / 1000) * LIGHT_KM_PER_SECOND
  const distance = Math.round(km).toLocaleString('en-US').replace(/,/g, ' ')
  const reach =
    km >= SUN_KM
      ? ' That is farther than the Sun.'
      : km >= MOON_KM
        ? ' That is farther than the Moon.'
        : ''
  return `Since you opened this page, light has travelled ${distance} km.${reach}`
}

export function startConstants(): { stop(): void; closeTips(): boolean } {
  let lookTimer = 0
  let lightTimer = 0

  const constantOf = (target: EventTarget | null) =>
    target instanceof Element ? target.closest<HTMLElement>(CONSTANT) : null

  const lightOutput = () =>
    document.querySelector<HTMLElement>(`${CONSTANT}[data-open] [data-light]`)

  // The light counter ticks once a second, only while its tooltip is open and the tab is
  // in view. With motion paused it shows one still value.
  const stopLight = () => {
    window.clearInterval(lightTimer)
    lightTimer = 0
  }
  const syncLight = () => {
    const output = lightOutput()
    if (!output || document.hidden) {
      stopLight()
      return
    }
    output.textContent = lightReadout()
    if (lightTimer) return
    lightTimer = window.setInterval(() => {
      const current = lightOutput()
      if (!current) stopLight()
      else if (!prefersStill()) current.textContent = lightReadout()
    }, 1000)
  }

  const close = (): boolean => {
    const open = document.querySelectorAll<HTMLElement>(`${CONSTANT}[data-open]`)
    for (const button of open) {
      delete button.dataset.open
      const light = button.querySelector('[data-light]')
      if (light) light.textContent = ''
    }
    stopLight()
    return open.length > 0
  }

  const onPointerOver = (event: PointerEvent) => {
    const button = constantOf(event.target)
    window.clearTimeout(lookTimer)
    if (button && event.pointerType === 'mouse') {
      lookTimer = window.setTimeout(() => record('constants', button), LOOK_MS)
    }
  }
  const onPointerOut = (event: PointerEvent) => {
    const button = constantOf(event.target)
    if (!button || button.contains(event.relatedTarget as Node | null)) return
    window.clearTimeout(lookTimer)
    delete button.dataset.hushed
  }
  const onFocusIn = (event: FocusEvent) => {
    const button = constantOf(event.target)
    if (button?.matches(':focus-visible')) record('constants', button)
  }
  const onFocusOut = (event: FocusEvent) => {
    const button = constantOf(event.target)
    if (button) delete button.dataset.hushed
  }
  const onClick = (event: MouseEvent) => {
    const button = constantOf(event.target)
    const wasOpen = button?.dataset.open !== undefined
    close()
    if (!button) return
    // A second click closes it, and keeps it closed while the pointer is still there.
    if (wasOpen) button.dataset.hushed = ''
    else button.dataset.open = ''
    syncLight()
    record('constants', button)
  }

  document.addEventListener('pointerover', onPointerOver)
  document.addEventListener('pointerout', onPointerOut)
  document.addEventListener('focusin', onFocusIn)
  document.addEventListener('focusout', onFocusOut)
  document.addEventListener('click', onClick)
  document.addEventListener('visibilitychange', syncLight)

  return {
    /** Escape: closes the tooltip in view. Returns false when there was none. */
    closeTips() {
      const showing = document.querySelectorAll<HTMLElement>(
        `${CONSTANT}:is(:hover, :focus-visible, [data-open])`,
      )
      // Hover and focus would show it again at once: it stays quiet until they move on.
      for (const button of showing) button.dataset.hushed = ''
      close()
      return showing.length > 0
    },
    stop() {
      window.clearTimeout(lookTimer)
      close()
      for (const button of document.querySelectorAll<HTMLElement>(`${CONSTANT}[data-hushed]`)) {
        delete button.dataset.hushed
      }
      document.removeEventListener('pointerover', onPointerOver)
      document.removeEventListener('pointerout', onPointerOut)
      document.removeEventListener('focusin', onFocusIn)
      document.removeEventListener('focusout', onFocusOut)
      document.removeEventListener('click', onClick)
      document.removeEventListener('visibilitychange', syncLight)
    },
  }
}
