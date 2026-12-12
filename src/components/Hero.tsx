import { Fragment, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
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

/** The lab caption of each drawing: its figure number and name, and a formula that fits it. */
const FIGURES: Record<HeroScene, { label: string; note?: string }> = {
  atom: { label: 'Fig. 01 — Atom', note: 'E = hν' },
  wave: { label: 'Fig. 02 — Interference', note: 'y = y₁ + y₂' },
  solid: { label: 'Fig. 03 — Icosahedron', note: 'V − E + F = 2' },
  helix: { label: 'Fig. 04 — DNA', note: '10.5 bp / turn' },
  field: { label: 'Fig. 05 — Dipole field', note: '∇ · B = 0' },
  signal: { label: 'Fig. 06 — Wavefronts', note: 'v = f λ' },
  lost: { label: 'Fig. 404 — Lost electron', note: 'Δx · Δp ≥ ħ / 2' },
  orbits: { label: 'Fig. 00 — Orbits' },
}

/** The drawings with a hidden surprise, and what finding it is called. */
const SECRETS: Partial<Record<HeroScene, DiscoveryId>> = { atom: 'atom', lost: 'electron' }

/**
 * True until the first hero of the visit has shown. The build never runs effects, so every
 * prerendered page (and the first render in the browser) gets the full entrance; heroes of
 * later pages, reached by a click, get the quick one.
 */
let firstHero = true

/**
 * The headline, one word at a time, so each word can rise into place on its own (hero.css).
 * The words stay separated by ordinary spaces: copying the headline gives the same sentence.
 */
function words(title: string, accent?: string): { nodes: ReactNode; count: number } {
  const start = accent ? title.indexOf(accent) : -1
  const end = start < 0 ? -1 : start + accent!.length
  let offset = 0
  const list = title.split(' ')
  const nodes = list.map((word, index) => {
    const from = offset
    const to = from + word.length
    offset = to + 1
    // The part of this word that belongs to the gold phrase, if any.
    const goldFrom = Math.max(from, start)
    const goldTo = Math.min(to, end)
    const gold = goldFrom < goldTo
    return (
      <Fragment key={index}>
        {index > 0 && ' '}
        <span className="hero-word" style={{ '--i': index } as CSSProperties}>
          <span>
            {gold ? (
              <>
                {title.slice(from, goldFrom)}
                <span
                  className={cn(
                    'hero-accent text-accent-display',
                    // The underline of a phrase runs on under the space to its next word.
                    end > to && 'hero-accent-joined',
                  )}
                  style={
                    { '--j': title.slice(start, goldFrom).split(' ').length - 1 } as CSSProperties
                  }
                >
                  {title.slice(goldFrom, goldTo)}
                </span>
                {title.slice(goldTo, to)}
              </>
            ) : (
              word
            )}
          </span>
        </span>
      </Fragment>
    )
  })
  return { nodes, count: list.length }
}

/**
 * The top of every page: a large headline that rises into place word by word, in front of a
 * science drawing that fits the page. The headline is in the page's HTML and its entrance is
 * plain CSS, so it is there at first paint; the drawing starts as a still SVG and comes to
 * life once the page is alive (src/components/scenes).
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
  const [quick] = useState(() => !firstHero)
  useEffect(() => {
    firstHero = false
  }, [])
  useScene(stage, scene)

  const figure = FIGURES[scene]
  const secret = SECRETS[scene]
  const headline = words(title, accent)
  // Long headlines start their words closer together, so every headline lands in under a second.
  const step = Math.min(70, Math.round(360 / headline.count))

  return (
    <section
      className={cn(
        'hero relative isolate px-6 pt-40 lg:pt-36 lg:pb-16',
        // Without buttons (legal pages, contact) the short caption ends the hero: less room under it.
        children ? 'pb-10' : 'pb-4',
      )}
      data-scene={scene}
      data-found={found ? 'true' : undefined}
      data-quick={quick ? '' : undefined}
      style={{ '--hero-step': `${step}ms`, '--hero-words': headline.count } as CSSProperties}
    >
      <div aria-hidden="true" className="hero-wash" />
      <div aria-hidden="true" className="hero-backdrop">
        <div ref={stage} className="hero-stage">
          <div className="hero-figure">
            <div className="hero-art">
              <SceneStill scene={scene} />
              <canvas className="hero-canvas" />
            </div>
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
            }}
          />
        </div>
      )}

      <div className="hero-content mx-auto w-full max-w-[1200px]">
        {eyebrow && (
          <div className="hero-eyebrow">
            <Eyebrow>{eyebrow}</Eyebrow>
          </div>
        )}
        {/* Screen readers get the sentence in one piece; the words below are its picture. */}
        <h1
          aria-label={title}
          className={cn(
            'hero-title font-display font-extrabold tracking-tight text-balance text-ink',
            eyebrow && 'mt-3',
            home ? 'text-[length:var(--text-display)]' : 'text-[length:var(--text-title)]',
            // After the size, which would otherwise reset it.
            'leading-[1.08]',
          )}
        >
          <span aria-hidden="true">{headline.nodes}</span>
        </h1>
        <p className="hero-lead mt-5 text-lg leading-relaxed text-muted md:text-xl">{lead}</p>
        {aside && <div className="hero-aside">{aside}</div>}
        {children && (
          <div className="hero-actions mt-7 flex flex-wrap items-center gap-3">{children}</div>
        )}
        <p aria-hidden="true" className="hero-caption">
          <span className="hero-caption-rule" />
          <span>{figure.label}</span>
          {figure.note && (
            <span className="hero-note" data-scene-note="">
              {figure.note}
            </span>
          )}
        </p>
      </div>
    </section>
  )
}
