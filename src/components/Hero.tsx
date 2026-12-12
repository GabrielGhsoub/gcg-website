import { useEffect, useRef, useState, type ReactNode } from 'react'
import { cn } from '../lib/cn'
import { discover, type DiscoveryId } from '../lib/discovery'
import { Eyebrow } from './Blocks'
import type { SceneName } from './scenes/geometry'
import { SceneStill } from './scenes/Still'
import { useScene } from './scenes/useScene'

/** The science drawing behind a page's headline. */
export type HeroScene = SceneName

interface HeroProps {
  eyebrow?: string
  title: string
  /** One word or phrase of the title to set in gold. */
  accent?: string
  lead: string
  /** The drawing behind the headline; plain orbits when left out. */
  scene?: HeroScene
  /** The home page gets the largest headline. */
  home?: boolean
  /** Buttons under the lead. */
  children?: ReactNode
  /** Extra content between the lead and the buttons. */
  aside?: ReactNode
}

/** The drawings with a hidden surprise, and what finding it is called. */
const SECRETS: Partial<Record<HeroScene, DiscoveryId>> = { atom: 'atom', lost: 'electron' }

/**
 * True until the first hero of the visit has shown. The build never runs effects, so every
 * prerendered page (and the first render in the browser) gets the full entrance; heroes of
 * later pages, reached by a click, get the quick one.
 */
let firstHero = true

/** The headline as plain text, with its gold phrase (if any) in a span of its own. */
function headline(title: string, accent?: string): ReactNode {
  const start = accent ? title.indexOf(accent) : -1
  if (!accent || start < 0) return title
  return (
    <>
      {title.slice(0, start)}
      <span className="hero-accent text-accent-display">{accent}</span>
      {title.slice(start + accent.length)}
    </>
  )
}

/**
 * The top of every page: a large headline that rises into place, in front of a science
 * drawing that fits the page. The headline is in the page's HTML and its entrance is plain
 * CSS, so it is there at first paint; the drawing starts as a still SVG and, on wide screens,
 * comes to life once the page is alive (src/components/scenes).
 */
export function Hero({
  eyebrow,
  title,
  accent,
  lead,
  scene = 'orbits',
  home,
  children,
  aside,
}: HeroProps) {
  const stage = useRef<HTMLDivElement>(null)
  const [found, setFound] = useState(false)
  // Each click on the nucleus sends out a ring (hero.css), seen where the drawing stays still.
  const [pulses, setPulses] = useState(0)
  const [quick] = useState(() => !firstHero)
  useEffect(() => {
    firstHero = false
  }, [])
  useScene(stage, scene)

  const secret = SECRETS[scene]

  return (
    <section
      className={cn(
        'hero relative isolate px-6 pt-40 lg:pt-36 lg:pb-16',
        // Without buttons (legal pages, contact) the lead ends the hero: less room under it.
        children ? 'pb-14' : 'pb-10',
      )}
      data-scene={scene}
      data-found={found ? 'true' : undefined}
      data-quick={quick ? '' : undefined}
    >
      <div aria-hidden="true" className="hero-wash" />
      <div aria-hidden="true" className="hero-backdrop">
        <div ref={stage} className="hero-stage">
          <div className="hero-art">
            <SceneStill scene={scene} />
            <canvas className="hero-canvas" />
          </div>
        </div>
      </div>
      {secret && (
        // The one clickable spot of the drawing, in a second box of the same size that lies
        // above the text. Mouse and touch only, on purpose: it is a hidden extra.
        <div aria-hidden="true" className="hero-stage">
          <span
            className="hero-hit"
            data-scene-hit=""
            onClick={() => {
              discover(secret)
              if (scene === 'lost') setFound(true)
              else setPulses((count) => count + 1)
            }}
          >
            {pulses > 0 && <span key={pulses} className="hero-pulse" />}
          </span>
        </div>
      )}

      <div className="hero-content mx-auto w-full max-w-[1200px]">
        {eyebrow && (
          <div className="hero-eyebrow">
            <Eyebrow>{eyebrow}</Eyebrow>
          </div>
        )}
        <h1
          className={cn(
            'hero-title font-display font-extrabold tracking-tight text-balance text-ink',
            eyebrow && 'mt-3',
            home ? 'text-[length:var(--text-display)]' : 'text-[length:var(--text-title)]',
            // After the size, which would otherwise reset it.
            'leading-[1.08]',
          )}
        >
          {headline(title, accent)}
        </h1>
        <p className="hero-lead mt-5 text-lg leading-relaxed text-muted md:text-xl">{lead}</p>
        {aside && <div className="hero-aside">{aside}</div>}
        {children && (
          <div className="hero-actions mt-7 flex flex-wrap items-center gap-3">{children}</div>
        )}
      </div>
    </section>
  )
}
