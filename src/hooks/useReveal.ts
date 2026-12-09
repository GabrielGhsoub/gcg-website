import { useEffect, useRef, useState } from 'react'
import { useMountedFromHtml } from './useHydrated'

/**
 * The ways a block can arrive. Left out, a block gets the site's plain reveal: fade in and
 * rise 16px in 0.4s.
 * - `rise`: a longer rise, for cards.
 * - `scale`: grows into place, for one large block.
 * - `blur`: comes into focus, for text.
 * - `wipe`: uncovered from left to right, for pictures.
 * - `fade`: only fades; for blocks whose parts move on their own (see `data-seen` below).
 */
export type RevealVariant = 'rise' | 'scale' | 'blur' | 'wipe' | 'fade'

const EASE = [0.22, 1, 0.36, 1] as const
const AMOUNT = 0.1
/** Longest CSS reveal (see blocks.css), plus a little: after this a block is left alone. */
const SETTLE = 1.2
/** The same for the parts inside a block, which start later and take longer. */
const SETTLE_PARTS = 3.2

// A wiped block shows a strip on the left before it opens. It is never clipped to nothing:
// a browser does not count (or lazy-load the images of) a block that has no visible area.
// The clip reaches past the other three edges so shadows and labels outside are kept.
const WIPE_FROM = 'inset(-2.5rem 92% -2.5rem -2.5rem)'
const WIPE_TO = 'inset(-2.5rem 0% -2.5rem -2.5rem)'

const PLAIN = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0 },
  duration: 0.4,
}

// The same numbers as the CSS in blocks.css, for blocks animated by framer-motion.
const VARIANTS = {
  rise: {
    hidden: { opacity: 0, y: 28 },
    visible: { opacity: 1, y: 0 },
    duration: 0.7,
  },
  scale: {
    hidden: { opacity: 0, scale: 0.95 },
    visible: { opacity: 1, scale: 1 },
    duration: 0.8,
  },
  blur: {
    hidden: { opacity: 0, y: 14, filter: 'blur(10px)' },
    visible: { opacity: 1, y: 0, filter: 'blur(0px)', transitionEnd: { filter: 'none' } },
    duration: 0.8,
  },
  wipe: {
    hidden: { opacity: 0, clipPath: WIPE_FROM },
    visible: { opacity: 1, clipPath: WIPE_TO, transitionEnd: { clipPath: 'none' } },
    duration: 0.9,
  },
  fade: {
    hidden: { opacity: 0 },
    visible: { opacity: 1 },
    duration: 0.5,
  },
}

const FADE = VARIANTS.fade

interface RevealOptions {
  /** Seconds to wait before starting, so items in a row arrive one after another. */
  delay?: number
  /** How the block arrives; the plain fade-and-rise when left out. */
  variant?: RevealVariant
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

/**
 * Props to spread on an `m.*` element to give it a reveal.
 *
 * A block that was already in the page's HTML stays visible, so the page reads fully before
 * (and without) JavaScript. Once the page is alive, only blocks still below the fold are
 * hidden ("armed") and then revealed with a CSS transition (main.css for the plain reveal,
 * blocks.css for the variants). When the transition is over the block is left as it was
 * found, so its own hover transitions are not slowed by the reveal's delay.
 *
 * A block mounted later, after an in-site click, is animated by framer-motion with the same
 * numbers. Visitors who ask for reduced motion get a plain fade.
 *
 * Both kinds of block also carry `data-seen`: "no" while they wait out of view, "yes" for a
 * few seconds from the moment they come into view. The parts inside a block (a line that
 * draws, a number that counts) hang their own entrance on it in blocks.css. A block that was
 * on screen when the page came alive never gets the attribute and its parts stay as they are.
 */
export function useReveal<T extends HTMLElement = HTMLDivElement>({
  delay = 0,
  variant,
}: RevealOptions = {}) {
  const fromHtml = useMountedFromHtml()
  const ref = useRef<T>(null)
  // Only read for blocks mounted in the browser after the page came alive.
  const [reduced] = useState(() => !fromHtml && prefersReducedMotion())

  useEffect(() => {
    const element = ref.current
    if (!element || typeof IntersectionObserver === 'undefined') return
    if (fromHtml && element.getBoundingClientRect().top <= window.innerHeight) return

    let observer: IntersectionObserver | undefined
    let settled = 0
    let partsSettled = 0
    let cancelled = false

    afterMeasuring(() => {
      if (cancelled) return
      if (fromHtml) {
        element.style.transitionDelay = delay && !prefersReducedMotion() ? `${delay}s` : ''
        element.dataset.reveal = 'armed'
      }
      element.dataset.seen = 'no'

      observer = new IntersectionObserver(
        (entries) => {
          if (!entries.some((entry) => entry.isIntersecting)) return
          observer?.disconnect()
          element.dataset.seen = 'yes'
          partsSettled = window.setTimeout(
            () => delete element.dataset.seen,
            (delay + SETTLE_PARTS) * 1000,
          )
          if (!fromHtml) return
          element.dataset.reveal = 'shown'
          settled = window.setTimeout(
            () => {
              delete element.dataset.reveal
              element.style.transitionDelay = ''
            },
            (delay + SETTLE) * 1000,
          )
        },
        // A wiped block is mostly clipped while it waits, so it cannot be asked for a share
        // of its area: it counts once its top is a little way into the screen.
        variant === 'wipe'
          ? { threshold: 0, rootMargin: '0px 0px -8% 0px' }
          : { threshold: AMOUNT },
      )
      observer.observe(element)
    })

    return () => {
      cancelled = true
      observer?.disconnect()
      window.clearTimeout(settled)
      window.clearTimeout(partsSettled)
    }
  }, [fromHtml, delay, variant])

  if (fromHtml) return { ref, initial: false as const, 'data-reveal-kind': variant }

  const motion = reduced ? FADE : variant ? VARIANTS[variant] : PLAIN
  return {
    ref,
    initial: motion.hidden,
    whileInView: motion.visible,
    viewport:
      variant === 'wipe' && !reduced
        ? { once: true, amount: 0, margin: '0px 0px -8% 0px' }
        : { once: true, amount: AMOUNT },
    transition: {
      duration: motion.duration,
      delay,
      ease: EASE,
      // The fade is quicker than the movement, so a block is readable while it still travels.
      opacity: { duration: Math.min(motion.duration, 0.5), delay, ease: EASE },
    },
  }
}
