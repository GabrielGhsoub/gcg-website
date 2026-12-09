import { useEffect } from 'react'

/**
 * What the pointer lights up: cards, buttons, the closing card, and anything else that asks
 * with `data-glow`. Each one receives the pointer's place inside it as `--x` and `--y`
 * (pixels from its top left corner); blocks.css draws the light from those.
 */
const LIT = '.gcg-card, .gcg-btn, .gcg-cta, [data-glow]'

let users = 0
let stop: (() => void) | null = null

/** One listener for the whole page, however many cards there are. Returns how to remove it. */
function listen(): () => void {
  // A finger has no hover: touch screens get a pressed state instead (blocks.css).
  if (!window.matchMedia('(pointer: fine)').matches) return () => {}

  let frame = 0
  let target: EventTarget | null = null
  let x = 0
  let y = 0

  const paint = () => {
    frame = 0
    if (!(target instanceof Element)) return
    // A button inside a card lights both. Measure everything first, then write.
    const lit: Array<[HTMLElement, DOMRect]> = []
    let element = target.closest<HTMLElement>(LIT)
    while (element) {
      lit.push([element, element.getBoundingClientRect()])
      element = element.parentElement?.closest<HTMLElement>(LIT) ?? null
    }
    for (const [node, box] of lit) {
      node.style.setProperty('--x', `${Math.round(x - box.left)}px`)
      node.style.setProperty('--y', `${Math.round(y - box.top)}px`)
    }
  }

  const onMove = (event: PointerEvent) => {
    if (event.pointerType === 'touch') return
    target = event.target
    x = event.clientX
    y = event.clientY
    // At most one update per frame, however fast the pointer reports.
    if (!frame) frame = requestAnimationFrame(paint)
  }

  document.addEventListener('pointermove', onMove, { passive: true })
  return () => {
    document.removeEventListener('pointermove', onMove)
    if (frame) cancelAnimationFrame(frame)
  }
}

/**
 * Feeds the pointer's position to the blocks that glow under it. Any number of components
 * may call this: the page gets a single listener, added when the first one mounts (after the
 * page is alive) and removed when the last one is gone.
 */
export function usePointerGlow(): void {
  useEffect(() => {
    if (users === 0) stop = listen()
    users += 1
    return () => {
      users -= 1
      if (users === 0) {
        stop?.()
        stop = null
      }
    }
  }, [])
}
