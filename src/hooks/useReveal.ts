import { useEffect, useRef } from 'react'
import { useMountedFromHtml } from './useHydrated'

/** The site's one reveal: fade in and rise 16px in 0.4s, once, when the block comes into view. */
const HIDDEN = { opacity: 0, y: 16 }
const VISIBLE = { opacity: 1, y: 0 }
const DURATION = 0.4
const EASE = [0.22, 1, 0.36, 1] as const
const AMOUNT = 0.1

interface RevealOptions {
  /** Seconds to wait before starting, so items in a row arrive one after another. */
  delay?: number
}

/**
 * Props to spread on an `m.*` element to give it the reveal.
 *
 * A block that was already in the page's HTML stays visible, so the page reads fully before
 * (and without) JavaScript. Once the page is alive, only blocks still below the fold are
 * hidden ("armed") and then revealed with a CSS transition (see main.css).
 *
 * A block mounted later, after an in-site click, is animated by framer-motion with the same
 * numbers.
 */
export function useReveal<T extends HTMLElement = HTMLDivElement>({
  delay = 0,
}: RevealOptions = {}) {
  const fromHtml = useMountedFromHtml()
  const ref = useRef<T>(null)

  useEffect(() => {
    const element = ref.current
    if (!fromHtml || !element || typeof IntersectionObserver === 'undefined') return
    if (element.getBoundingClientRect().top <= window.innerHeight) return

    element.style.transitionDelay = delay ? `${delay}s` : ''
    element.dataset.reveal = 'armed'
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return
        element.dataset.reveal = 'shown'
        observer.disconnect()
      },
      { threshold: AMOUNT },
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [fromHtml, delay])

  if (fromHtml) return { ref, initial: false as const }
  return {
    ref,
    initial: HIDDEN,
    whileInView: VISIBLE,
    viewport: { once: true, amount: AMOUNT },
    transition: { duration: DURATION, delay, ease: EASE },
  }
}
