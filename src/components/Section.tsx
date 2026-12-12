import { Fragment, type CSSProperties, type ReactNode } from 'react'
import { useEnter } from '../hooks/useEnter'
import { cn } from '../lib/cn'
import { Eyebrow } from './Blocks'
import { SectionDecor, type Glyph } from './SectionDecor'

/**
 * The surface a section sits on.
 * - `plain`: the page itself.
 * - `paper`: a sunken sheet with a faint graph-paper grid and a ruler along its top edge.
 * - `navy`: the GCG gradient from edge to edge, with light text. Once or twice per page.
 *
 * A tone re-declares the colour tokens on the section (sections.css), so everything inside
 * (cards, text, hairlines, buttons) adapts without knowing where it is.
 */
export type SectionTone = 'plain' | 'paper' | 'navy'

/**
 * Where the header goes on wide screens: above the content (`stack`), or in a narrow column
 * on the left that stays in view while the content scrolls past (`side`).
 */
export type SectionLayout = 'stack' | 'side'

interface SectionProps {
  id?: string
  eyebrow?: string
  title?: string
  intro?: string
  tone?: SectionTone
  layout?: SectionLayout
  /**
   * Number the section (01, 02 … counted per page) in its rule, beside the label.
   * On by default; turn it off for pages that are one long text.
   */
  index?: boolean
  /** A line drawing in the margin; on `navy` it becomes a large watermark in the corner. */
  decor?: Glyph
  children: ReactNode
}

/**
 * The heading, one word at a time, so each word can rise from behind a mask. The words stay
 * ordinary text with ordinary spaces between them: the heading reads and copies as before.
 */
function Words({ text }: { text: string }) {
  return text.split(' ').map((word, index) => (
    <Fragment key={index}>
      {index > 0 && ' '}
      <span className="sec-word" style={{ '--i': index } as CSSProperties}>
        <span>{word}</span>
      </span>
    </Fragment>
  ))
}

/**
 * One band of a page: a numbered rule with the small label, a heading and an intro (all
 * optional), then the content. The header draws itself when it scrolls into view.
 */
export function Section({
  id,
  eyebrow,
  title,
  intro,
  tone = 'plain',
  layout = 'stack',
  index = true,
  decor,
  children,
}: SectionProps) {
  const enter = useEnter<HTMLDivElement>()
  // The rule carries the label: a number alone above a block reads as a stray mark.
  const hasRule = Boolean(eyebrow)
  const side = layout === 'side' && Boolean(title)
  const hasHead = hasRule || Boolean(title)

  return (
    <section
      id={id}
      className={cn(
        'section',
        `section--${tone}`,
        index && 'section--indexed',
        side && 'section--side',
      )}
    >
      <span aria-hidden="true" className="sec-rail">
        <span className="sec-rail-cursor" />
      </span>
      {decor && <SectionDecor glyph={decor} mark={tone === 'navy'} />}

      <div className="section-inner">
        {hasHead && (
          <div className={cn('sec-head', !title && 'sec-head--bare')} {...enter}>
            {hasRule && (
              <div className="sec-rule">
                {index && <span aria-hidden="true" className="sec-index" />}
                {eyebrow && (
                  <div className="sec-label">
                    <Eyebrow>{eyebrow}</Eyebrow>
                  </div>
                )}
                <span aria-hidden="true" className="sec-line" />
              </div>
            )}
            {index && title && !side && <span aria-hidden="true" className="sec-ghost" />}
            {title && (
              <h2 className="sec-title">
                <Words text={title} />
              </h2>
            )}
            {title && intro && <p className="sec-intro">{intro}</p>}
          </div>
        )}
        <div className="sec-body">{children}</div>
      </div>
    </section>
  )
}
