import { useEffect, useRef } from 'react'
import { useMountedFromHtml } from './useHydrated'

/** How much of the block must be on screen, and how far above the bottom edge, to count. */
const AMOUNT = 0.15
const MARGIN = '0px 0px -6% 0px'

/**
 * Marks a block for a CSS entrance made of several parts (a section header: index, hairline,
 * heading words). Spread the result on the element and style its children by state:
 *
 *   no `data-enter`       the block is simply visible (no JavaScript, or in view at load)
 *   data-enter="armed"    waiting below the fold, parts hidden
 *   data-enter="shown"    in view, the parts are travelling to their place
 *   data-enter="done"     everything has settled; styles can drop what the travel needed
 *
 * Same rule as useReveal: a block that came with the page's HTML is only armed if it is still
 * below the fold once the page is alive. A block mounted later (after an in-site click) starts
 * armed and plays as soon as it is in view.
 */
export function useEnter<T extends HTMLElement = HTMLDivElement>(settleMs = 1600) {
  const fromHtml = useMountedFromHtml()
  const ref = useRef<T>(null)

  useEffect(() => {
    const element = ref.current
    if (!element) return
    if (typeof IntersectionObserver === 'undefined') {
      delete element.dataset.enter
      return
    }
    if (fromHtml) {
      if (element.getBoundingClientRect().top <= window.innerHeight) return
      element.dataset.enter = 'armed'
    }

    let timer = 0
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return
        observer.disconnect()
        element.dataset.enter = 'shown'
        timer = window.setTimeout(() => {
          element.dataset.enter = 'done'
        }, settleMs)
      },
      { threshold: AMOUNT, rootMargin: MARGIN },
    )
    observer.observe(element)
    return () => {
      observer.disconnect()
      window.clearTimeout(timer)
    }
  }, [fromHtml, settleMs])

  return { ref, 'data-enter': fromHtml ? undefined : ('armed' as const) }
}
