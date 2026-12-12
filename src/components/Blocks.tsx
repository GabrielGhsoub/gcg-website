import {
  createContext,
  Fragment,
  useContext,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react'
import { ArrowRight, type LucideIcon } from 'lucide-react'
import { useOnScreen } from '../hooks/useOnScreen'
import { usePointerGlow } from '../hooks/usePointerGlow'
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

/**
 * The arrow at the end of a button or link. On hover it leaves to the right while a second
 * one arrives from the left. It moves when the link, button or card around it is hovered.
 */
export function Arrow({ size = 16 }: { size?: number }) {
  return (
    <span aria-hidden="true" className="gcg-arrow" style={{ width: size, height: size }}>
      <ArrowRight size={size} />
      <ArrowRight size={size} />
    </span>
  )
}

interface ButtonLinkProps {
  href: string
  children: ReactNode
  /** Outline instead of filled. */
  outline?: boolean
  /** Add an arrow that travels forward on hover. */
  arrow?: boolean
}

/**
 * A pill-shaped link that looks like a button. Filled: a gold light sweeps across on hover.
 * Outline: it fills from where the pointer came in. Both give a little when pressed
 * (blocks.css).
 */
export function ButtonLink({ href, children, outline, arrow }: ButtonLinkProps) {
  const onGradient = useContext(OnGradient)
  // An outline button fills from where the pointer came in.
  usePointerGlow()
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
        'gcg-btn relative isolate inline-flex min-h-12 items-center justify-center gap-2 overflow-hidden rounded-full border px-6 font-display text-base font-bold no-underline',
        look,
        fit,
      )}
    >
      {children}
      {arrow && <Arrow />}
    </SmartLink>
  )
}

/** A text link that ends in an arrow; its underline draws itself on hover. */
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
 * The card every list on the site is made of: a hairline and a raised surface. Under a mouse
 * a soft gold light follows the pointer across it and along its border, and the card lifts a
 * little; a finger gets a pressed state, the keyboard the same light as the mouse
 * (blocks.css). Works on any element that carries these classes.
 */
export const CARD = 'gcg-card relative isolate rounded-xl border bg-surface'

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
 * Numbered steps: large outlined numerals that count up into place, joined by a line that
 * draws itself from one step to the next. A row on wide screens, a column on phones.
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
      {items.map((item, index) => {
        const number = String(index + 1).padStart(2, '0')
        const last = Number(number.slice(-1))
        return (
          <Reveal
            as="li"
            key={item.title}
            variant="fade"
            delay={stagger(index)}
            className="gcg-step"
            style={{ '--i': index } as CSSProperties}
          >
            <span aria-hidden="true" className="gcg-step-dot" />
            <span aria-hidden="true" className="gcg-step-line" />
            {/* The last digit sits on a strip of 0 to itself, which rolls up to show it. */}
            <span aria-hidden="true" className="gcg-step-num">
              {number.slice(0, -1)}
              <span className="gcg-step-roll">
                <span style={{ '--k': last } as CSSProperties}>
                  {Array.from({ length: last + 1 }, (_, digit) => (
                    <span key={digit}>{digit}</span>
                  ))}
                </span>
              </span>
            </span>
            <h3 className="mt-3 font-display text-lg leading-snug font-bold text-ink">
              {item.title}
            </h3>
            <p className="mt-1.5 max-w-md text-[0.9375rem] leading-relaxed text-muted">
              {item.text}
            </p>
          </Reveal>
        )
      })}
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
            variant="rise"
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

/**
 * A ruled list of terms and their descriptions. The hairlines draw themselves as the rows
 * come into view; a row under the pointer gets a soft highlight that slides in.
 */
export function Definitions({ items }: { items: Feature[] }) {
  return (
    // Term and description sit side by side only when the list itself is wide enough, so
    // the terms are not squeezed when the list shares a row with a photo.
    <ul className="gcg-defs @container">
      {items.map((item, index) => (
        <Reveal
          as="li"
          key={item.title}
          variant="fade"
          delay={stagger(index)}
          className="gcg-def grid gap-x-10 gap-y-1 py-5 @xl:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]"
          style={{ '--i': index } as CSSProperties}
        >
          <span aria-hidden="true" className="gcg-def-rule" />
          <h3 className="gcg-def-title font-display text-lg leading-snug font-bold text-ink">
            <span aria-hidden="true" className="gcg-def-mark" />
            {item.title}
          </h3>
          <p className="gcg-def-text leading-relaxed text-muted">{item.text}</p>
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

/**
 * A photo framed like a plate in a lab notebook: corner ticks and a plate number, counted
 * per page. It is uncovered from left to right and settles; where the browser can tie an
 * animation to scrolling, the picture drifts a little inside its frame (blocks.css).
 */
export function Photo({ name, alt, width, height, eager }: PhotoProps) {
  return (
    <Reveal as="figure" variant="wipe" className="gcg-photo relative">
      <div className="gcg-photo-frame rounded-xl border border-line bg-sunken">
        <img
          src={url(`images/${name}-960.webp`)}
          srcSet={`${url(`images/${name}-640.webp`)} 640w, ${url(`images/${name}-960.webp`)} 960w`}
          sizes="(min-width: 1024px) 560px, 100vw"
          alt={alt}
          width={width}
          height={height}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          className="gcg-photo-img block h-auto w-full"
        />
      </div>
      <span aria-hidden="true" className="gcg-photo-ticks" />
      <span aria-hidden="true" className="gcg-photo-label" />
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
    <Reveal variant="blur" className="max-w-2xl">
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
 * A heading one word at a time, so each word can rise from behind a mask. The words stay
 * ordinary text with ordinary spaces between them: the heading reads and copies as before.
 */
function Words({ text }: { text: string }) {
  return text.split(' ').map((word, index) => (
    <Fragment key={index}>
      {index > 0 && ' '}
      <span className="gcg-word" style={{ '--i': index } as CSSProperties}>
        <span>{word}</span>
      </span>
    </Fragment>
  ))
}

/**
 * The closing card of a page, on the GCG gradient: the atom's orbits turn with their
 * electrons, a few stars glimmer over a dot grid, a gold glow follows the pointer and the
 * heading rises word by word.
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
  // The orbits, the halo and the stars only move while the card is on screen (or nearly).
  const [section, onScreen] = useOnScreen<HTMLElement>()
  return (
    <section ref={section} data-live={onScreen} className="px-4 py-12 min-[400px]:px-6 md:py-20">
      <Reveal
        variant="scale"
        className="gcg-cta relative isolate mx-auto max-w-[1200px] overflow-hidden rounded-2xl border border-white/10 bg-brand-gradient p-6 text-white min-[400px]:p-8 md:p-14"
      >
        <span aria-hidden="true" className="gcg-cta-grid" />
        <span aria-hidden="true" className="gcg-cta-stars" />
        <span aria-hidden="true" className="gcg-cta-glow" />
        {/* The fade sits on a still box around the drawing, so the turning drawing stays a
            plain layer the compositor can rotate without repainting. */}
        <span aria-hidden="true" className="gcg-cta-orbits">
          <Orbits alive={onScreen} className="block h-full w-full" />
        </span>
        <h2 className="max-w-3xl font-display text-3xl font-extrabold tracking-tight text-balance md:text-4xl">
          <Words text={title} />
        </h2>
        <p className="gcg-cta-text mt-4 max-w-xl text-lg leading-relaxed text-[#c9cce6]">{text}</p>
        <div className="gcg-cta-actions mt-7 flex flex-wrap items-center gap-3">
          <OnGradient.Provider value={true}>{children}</OnGradient.Provider>
        </div>
      </Reveal>
    </section>
  )
}
