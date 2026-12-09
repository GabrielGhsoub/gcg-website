import { useEffect, type RefObject } from 'react'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import type { SceneName } from './geometry'
import { loadScene } from './index'

/**
 * Brings the drawing inside `stage` to life: once the page is alive and the browser has a
 * quiet moment, the scene's own file is downloaded and takes over from the still drawing.
 * Visitors who ask for reduced motion keep the still drawing and download nothing.
 */
export function useScene(stage: RefObject<HTMLElement | null>, scene: SceneName): void {
  const reduced = useReducedMotion()

  useEffect(() => {
    const element = stage.current
    // Asked directly as well: the hook above only knows after its own first effect.
    if (!element || reduced || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return
    }

    let cancelled = false
    let stop = () => {}
    const load = () => {
      loadScene(scene)
        .then((start) => {
          if (!cancelled) stop = start(element)
        })
        // Without its file (offline, or a new version just went live) the still drawing stays.
        .catch(() => {})
    }
    const idle = window.requestIdleCallback
      ? window.requestIdleCallback(load, { timeout: 1500 })
      : window.setTimeout(load, 300)

    return () => {
      cancelled = true
      if (window.cancelIdleCallback) window.cancelIdleCallback(idle)
      else window.clearTimeout(idle)
      stop()
    }
  }, [stage, scene, reduced])
}
