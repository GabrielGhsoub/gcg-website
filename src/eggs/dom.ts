/** Small helpers shared by the surprises. They build their own pieces of page by hand. */

type Child = Node | string

/** Creates an element: h('p', { class: 'note' }, 'text'). */
export function h<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  attributes: Record<string, string> = {},
  ...children: Child[]
): HTMLElementTagNameMap[K] {
  const element = document.createElement(tag)
  for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, value)
  element.append(...children)
  return element
}

/**
 * True when the visitor asked for less motion, in the system settings or with the "Pause
 * motion" button of the footer. A moving surprise then shows a still note instead.
 */
export function prefersStill(): boolean {
  return (
    window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
    document.documentElement.dataset.motion === 'paused'
  )
}

/** True on phones and tablets, where there is no keyboard to type a word on the page. */
export function isTouchDevice(): boolean {
  return window.matchMedia('(hover: none), (pointer: coarse)').matches
}

// Everything a surprise puts on the page registers how to take it away again, so that
// stopping the surprises leaves nothing behind.
const cleanups = new Set<() => void>()

export function track(cleanup: () => void): () => void {
  const done = () => {
    if (!cleanups.delete(done)) return
    cleanup()
  }
  cleanups.add(done)
  return done
}

export function cleanUpAll(): void {
  for (const done of [...cleanups]) done()
}
