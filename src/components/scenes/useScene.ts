import { useEffect, type RefObject } from 'react'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import type { SceneName } from './geometry'
import { loadScene } from './index'

/**
 * Where the drawing comes to life: wide screens, where it stands beside the headline (the same
 * breakpoint as hero.css). On phones and tablets it is a narrow band above the headline, and
 * the still drawing is all there is to see.
 */
const LIVE_SCREENS = '(min-width: 1024px)'

/**
 * Brings the drawing inside `stage` to life on wide screens: once the page is alive and the
 * browser has a quiet moment, the scene's own file is downloaded and takes over from the still
 * drawing. Smaller screens, and visitors who ask for reduced motion, keep the still drawing
 * and download nothing.
 */
export function useScene(stage: RefObject<HTMLElement | null>, scene: SceneName): void {
  const reduced = useReducedMotion()

  useEffect(() => {
    const element = stage.current
    // Asked directly as well: the hook above only knows after its own first effect.
    if (!element || reduced || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return
    }

    const wide = window.matchMedia(LIVE_SCREENS)
    let cancelled = false
    let idle: number | undefined
    let stop: (() => void) | undefined

    const cancelIdle = () => {
      if (idle === undefined) return
      if (window.cancelIdleCallback) window.cancelIdleCallback(idle)
      else window.clearTimeout(idle)
      idle = undefined
    }

    const load = () => {
      idle = undefined
      loadScene(scene)
        .then((start) => {
          if (!cancelled && !stop && wide.matches) stop = start(element)
        })
        // Without its file (offline, or a new version just went live) the still drawing stays.
        .catch(() => {})
    }

    // A window made narrower goes back to the still drawing; made wider, it comes alive.
    const follow = () => {
      if (wide.matches) {
        if (stop || idle !== undefined) return
        idle = window.requestIdleCallback
          ? window.requestIdleCallback(load, { timeout: 1500 })
          : window.setTimeout(load, 300)
      } else {
        cancelIdle()
        stop?.()
        stop = undefined
      }
    }

    follow()
    wide.addEventListener('change', follow)

    return () => {
      cancelled = true
      wide.removeEventListener('change', follow)
      cancelIdle()
      stop?.()
    }
  }, [stage, scene, reduced])
}
