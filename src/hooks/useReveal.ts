import { useEffect, useRef, useState } from 'react'
import { useMountedFromHtml } from './useHydrated'

const EASE = [0.22, 1, 0.36, 1] as const
const AMOUNT = 0.1
/** The reveal (main.css) and the longest delay of a row, plus a little: then it is left alone. */
const SETTLE = 0.8

// The same numbers as the CSS reveal in main.css, for blocks animated by framer-motion.
const HIDDEN = { opacity: 0, y: 16 }
const VISIBLE = { opacity: 1, y: 0 }
const DURATION = 0.4

interface RevealOptions {
  /** Seconds to wait before starting, so items in a row arrive one after another. */
  delay?: number
}

// Every block measures itself when the page comes alive. The changes that follow are held
// back until all of them have measured, so the browser lays the page out once, not per block.
let pending: Array<() => void> | null = null

function afterMeasuring(change: () => void) {
  if (pending) {
    pending.push(change)
    return
  }
  pending = [change]
  queueMicrotask(() => {
    const changes = pending ?? []
    pending = null
    for (const run of changes) run()
  })
}

function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/** True while the visitor has paused motion with the button in the footer. */
function motionPaused(): boolean {
  return document.documentElement.dataset.motion === 'paused'
}

/**
 * Props to spread on an `m.*` element to give it a reveal: it fades in and rises 16px in
 * 0.4s, once, when it scrolls into view.
 *
 * A block that was already in the page's HTML stays visible, so the page reads fully before
 * (and without) JavaScript. Once the page is alive, only blocks still below the fold are
 * hidden ("armed") and then revealed with a CSS transition (main.css). When the transition is
 * over the block is left as it was found, so its own hover transitions are not slowed by the
 * reveal's delay. With motion paused from the footer, an armed block shows at once (blocks.css).
 *
 * A block mounted later, after an in-site click, is animated by framer-motion with the same
 * numbers (MotionConfig drops the movement for visitors who ask for reduced motion), or not at
 * all while motion is paused.
 */
export function useReveal<T extends HTMLElement = HTMLDivElement>({
  delay = 0,
}: RevealOptions = {}) {
  const fromHtml = useMountedFromHtml()
  const ref = useRef<T>(null)
  // Only read for blocks mounted in the browser after the page came alive.
  const [still] = useState(() => !fromHtml && motionPaused())

  useEffect(() => {
    const element = ref.current
    if (!fromHtml || !element || typeof IntersectionObserver === 'undefined') return
    if (element.getBoundingClientRect().top <= window.innerHeight) return

    let observer: IntersectionObserver | undefined
    let settled = 0
    let cancelled = false

    afterMeasuring(() => {
      if (cancelled) return
      element.style.transitionDelay = delay && !prefersReducedMotion() ? `${delay}s` : ''
      element.dataset.reveal = 'armed'

      observer = new IntersectionObserver(
        (entries) => {
          if (!entries.some((entry) => entry.isIntersecting)) return
          observer?.disconnect()
          element.dataset.reveal = 'shown'
          settled = window.setTimeout(
            () => {
              delete element.dataset.reveal
              element.style.transitionDelay = ''
            },
            (delay + SETTLE) * 1000,
          )
        },
        { threshold: AMOUNT },
      )
      observer.observe(element)
    })

    return () => {
      cancelled = true
      observer?.disconnect()
      window.clearTimeout(settled)
    }
  }, [fromHtml, delay])

  if (fromHtml || still) return { ref, initial: false as const }

  return {
    ref,
    initial: HIDDEN,
    whileInView: VISIBLE,
    viewport: { once: true, amount: AMOUNT },
    transition: { duration: DURATION, delay, ease: EASE },
  }
}
