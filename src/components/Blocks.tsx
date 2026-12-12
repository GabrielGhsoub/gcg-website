import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react'
import { ArrowRight, type LucideIcon } from 'lucide-react'
import { cn } from '../lib/cn'
import { url } from '../site'
import { Orbits } from './Orbits'
import { Reveal, stagger } from './Reveal'
import { SmartLink } from './SmartLink'

/** True inside the gradient contact card, where buttons and text switch to their light form. */
const OnGradient = createContext(false)

/** Small uppercase label above a heading, after a short gold tick. */
export function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <p className="gcg-eyebrow font-display text-[0.8125rem] font-bold tracking-[0.1em] text-accent uppercase">
      <span aria-hidden="true" className="gcg-eyebrow-tick" />
      {children}
    </p>
  )
}

/** The arrow at the end of a button or link. It moves a few pixels forward on hover. */
export function Arrow({ size = 16 }: { size?: number }) {
  return (
    <span aria-hidden="true" className="gcg-arrow" style={{ width: size, height: size }}>
      <ArrowRight size={size} />
    </span>
  )
}

interface ButtonLinkProps {
  href: string
  children: ReactNode
  /** Outline instead of filled. */
  outline?: boolean
  /** Add an arrow that moves forward on hover. */
  arrow?: boolean
}

/**
 * A pill-shaped link that looks like a button. Filled, or outlined (it fills on hover). Both
 * give a little when pressed (blocks.css).
 */
export function ButtonLink({ href, children, outline, arrow }: ButtonLinkProps) {
  const onGradient = useContext(OnGradient)
  const look = onGradient
    ? outline
      ? 'gcg-btn-outline gcg-btn-light'
      : 'gcg-btn-solid gcg-btn-light'
    : outline
      ? 'gcg-btn-outline'
      : 'gcg-btn-solid'
  // In the closing card the label stays on one line, with a little less padding on small
  // phones so the longest one still fits.
  const fit = onGradient && 'whitespace-nowrap max-[399px]:px-5'

  return (
    <SmartLink
      href={href}
      className={cn(
        'gcg-btn inline-flex min-h-12 items-center justify-center gap-2 rounded-full border px-6 font-display text-base font-bold no-underline',
        look,
        fit,
      )}
    >
      {children}
      {arrow && <Arrow />}
    </SmartLink>
  )
}

/** A text link that ends in an arrow; it is underlined on hover. */
export function TextLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <SmartLink
      href={href}
      className="gcg-link inline-flex min-h-11 items-center gap-2 font-medium no-underline"
    >
      <span className="gcg-link-text">{children}</span>
      <Arrow />
    </SmartLink>
  )
}

/**
 * The card every list on the site is made of: a soft hairline and a raised surface. Under a
 * mouse its border darkens and it lifts by 2px (blocks.css). Works on any element that
 * carries these classes.
 */
export const CARD = 'gcg-card relative rounded-xl border bg-surface'

export interface Feature {
  title: string
  text: string
  icon?: LucideIcon
}

/* Column counts that never leave one card alone on the last row. Three cards stay one column
   until all three fit side by side; five have their own grid (blocks.css). */
const COLUMNS: Record<number, string> = {
  2: 'sm:grid-cols-2',
  3: 'md:grid-cols-3',
  4: 'sm:grid-cols-2 lg:grid-cols-4',
  5: 'gcg-grid-5',
  6: 'sm:grid-cols-2 lg:grid-cols-3',
}

/**
 * Numbered steps: outlined numerals joined by a hairline from one step to the next. A row on
 * wide screens, a column on phones.
 */
function Steps({ items }: { items: Feature[] }) {
  return (
    // Without list bullets some screen readers stop announcing a list: say it again.
    <ol
      role="list"
      className="gcg-steps"
      data-row={items.length <= 3 ? 'md' : 'lg'}
      style={{ '--n': items.length } as CSSProperties}
    >
      {items.map((item, index) => (
        <Reveal as="li" key={item.title} delay={stagger(index)} className="gcg-step">
          <span aria-hidden="true" className="gcg-step-dot" />
          <span aria-hidden="true" className="gcg-step-line" />
          <span aria-hidden="true" className="gcg-step-num">
            {String(index + 1).padStart(2, '0')}
          </span>
          <h3 className="mt-3 font-display text-lg leading-snug font-bold text-ink">
            {item.title}
          </h3>
          <p className="mt-1.5 max-w-md text-[0.9375rem] leading-relaxed text-muted">{item.text}</p>
        </Reveal>
      ))}
    </ol>
  )
}

/**
 * How a grid of cards behaves on phones (below 640px), where it would otherwise be a long
 * column of tall cards. Wider screens show the usual grid either way.
 * - `compact`: the icon sits beside the title and the cards are tighter.
 * - `row`: compact cards in a row that scrolls sideways and snaps to each card; the next card
 *   peeks in from the edge and a thin gold mark shows how far along the row you are.
 */
export type PhonePlan = 'compact' | 'row'

/**
 * True once the element really scrolls sideways. Only then is it worth a stop in the Tab
 * order (where the arrow keys scroll it) and a name for screen readers; on wider screens the
 * same element is a plain grid. Starts false, as in the page's HTML.
 */
function useScrollsSideways<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const [scrolls, setScrolls] = useState(false)
  useEffect(() => {
    const element = ref.current
    if (!element || typeof ResizeObserver === 'undefined') return
    const measure = () => setScrolls(element.scrollWidth - element.clientWidth > 1)
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    measure()
    return () => observer.disconnect()
  }, [])
  return [ref, scrolls] as const
}

interface FeaturesProps {
  items: Feature[]
  /** Show them as steps 01, 02, 03. */
  numbered?: boolean
  /** A shorter layout for phones (see PhonePlan). */
  phone?: PhonePlan
  /** For `phone="row"`: the id of the heading that names the row for screen readers. */
  labelledBy?: string
}

/** A grid of cards, each with an optional icon. `numbered` shows them as steps 01, 02, 03. */
export function Features({ items, numbered, phone, labelledBy }: FeaturesProps) {
  const [row, scrolls] = useScrollsSideways<HTMLDivElement>()
  if (numbered) return <Steps items={items} />
  const columns = COLUMNS[items.length] ?? COLUMNS[3]
  const list = (
    <ul
      className={cn(
        phone === 'row' ? 'gcg-row-list flex gap-3 sm:grid sm:gap-4' : 'grid',
        phone === 'compact' && 'gap-3 sm:gap-4',
        !phone && 'gap-4',
        columns,
      )}
    >
      {items.map((item, index) => {
        const Icon = item.icon
        return (
          <Reveal
            as="li"
            key={item.title}
            delay={stagger(index)}
            className={cn(CARD, phone ? 'p-4 sm:p-5' : 'p-5', phone && Icon && 'gcg-feature')}
          >
            {Icon && (
              <span aria-hidden="true" className="gcg-icon">
                <Icon size={22} />
              </span>
            )}
            <h3
              className={cn(
                'font-display text-lg leading-snug font-bold text-ink',
                Icon && (phone ? 'sm:mt-4' : 'mt-4'),
              )}
            >
              {item.title}
            </h3>
            <p
              className={cn(
                'text-[0.9375rem] leading-relaxed text-muted',
                phone ? 'mt-2 sm:mt-1.5' : 'mt-1.5',
              )}
            >
              {item.text}
            </p>
          </Reveal>
        )
      })}
    </ul>
  )
  if (phone !== 'row') return list
  return (
    <div className="gcg-row-wrap" style={{ '--n': items.length } as CSSProperties}>
      <div
        ref={row}
        className="gcg-row"
        role={scrolls ? 'region' : undefined}
        aria-labelledby={scrolls ? labelledBy : undefined}
        tabIndex={scrolls ? 0 : undefined}
      >
        {list}
      </div>
      <span aria-hidden="true" className="gcg-row-hint">
        <span className="gcg-row-thumb" />
      </span>
    </div>
  )
}

/** A ruled list of terms and their descriptions. */
export function Definitions({ items }: { items: Feature[] }) {
  return (
    // Term and description sit side by side only when the list itself is wide enough, so
    // the terms are not squeezed when the list shares a row with a photo.
    <ul className="gcg-defs @container">
      {items.map((item, index) => (
        <Reveal
          as="li"
          key={item.title}
          delay={stagger(index)}
          className="gcg-def grid gap-x-10 gap-y-1 py-5 @xl:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]"
        >
          <h3 className="gcg-def-title font-display text-lg leading-snug font-bold text-ink">
            <span aria-hidden="true" className="gcg-def-mark" />
            {item.title}
          </h3>
          <p className="leading-relaxed text-muted">{item.text}</p>
        </Reveal>
      ))}
    </ul>
  )
}

interface PhotoProps {
  /** File name in public/images, without the size and extension. */
  name: string
  alt: string
  width: number
  height: number
  /** Load at once (for a photo near the top of a page). */
  eager?: boolean
}

/** A photo in a rounded frame with a soft hairline. */
export function Photo({ name, alt, width, height, eager }: PhotoProps) {
  return (
    <Reveal as="figure">
      <div className="overflow-hidden rounded-xl border border-line bg-sunken">
        <img
          src={url(`images/${name}-960.webp`)}
          srcSet={`${url(`images/${name}-640.webp`)} 640w, ${url(`images/${name}-960.webp`)} 960w`}
          sizes="(min-width: 1024px) 560px, 100vw"
          alt={alt}
          width={width}
          height={height}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          className="block h-auto w-full"
        />
      </div>
    </Reveal>
  )
}

/** Two columns side by side on wide screens, stacked on phones and tablets. */
export function Split({ children, top }: { children: ReactNode; top?: boolean }) {
  return (
    <div
      className={cn('grid gap-8 lg:grid-cols-2 lg:gap-14', top ? 'items-start' : 'items-center')}
    >
      {children}
    </div>
  )
}

/** The text column of a Split: small label, heading, then paragraphs. */
export function SplitText({
  eyebrow,
  title,
  id,
  children,
}: {
  eyebrow?: string
  title: string
  /** An id for the heading, so a block further down can be named after it. */
  id?: string
  children?: ReactNode
}) {
  return (
    // A comfortable line length when the column spans the whole width (tablets).
    <Reveal className="max-w-2xl">
      {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
      <h2
        id={id}
        className={cn(
          'font-display text-3xl font-extrabold tracking-tight text-balance text-ink md:text-4xl',
          eyebrow && 'mt-2',
        )}
      >
        {title}
      </h2>
      {children && <div className="[&>p]:mt-4 [&>p]:leading-relaxed">{children}</div>}
    </Reveal>
  )
}

/**
 * The closing card of a page, on the GCG gradient, with the atom's orbits drawn faintly in
 * its corner. Nothing in it moves once it has arrived.
 */
export function Cta({
  title,
  text,
  children,
}: {
  title: string
  text: string
  children: ReactNode
}) {
  return (
    <section className="px-4 py-12 min-[400px]:px-6 md:py-20">
      <Reveal className="gcg-cta relative isolate mx-auto max-w-[1200px] overflow-hidden rounded-2xl border border-white/10 bg-brand-gradient p-6 text-white min-[400px]:p-8 md:p-14">
        <span aria-hidden="true" className="gcg-cta-orbits">
          <Orbits className="block h-full w-full" />
        </span>
        <h2 className="max-w-3xl font-display text-3xl font-extrabold tracking-tight text-balance md:text-4xl">
          {title}
        </h2>
        <p className="mt-4 max-w-xl text-lg leading-relaxed text-[#c9cce6]">{text}</p>
        <div className="mt-7 flex flex-wrap items-center gap-3">
          <OnGradient.Provider value={true}>{children}</OnGradient.Provider>
        </div>
      </Reveal>
    </section>
  )
}
