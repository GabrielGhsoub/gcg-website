import { useEffect, useId, useState, type ReactNode } from 'react'
import { ChevronDown } from 'lucide-react'
import { SmartLink } from './SmartLink'

/** One numbered clause of a legal page: the address of its heading and the heading itself. */
export interface Clause {
  id: string
  title: string
}

/** The clause number as the heading shows it (§01, §02 …), so the list and the text agree. */
function number(index: number): string {
  return `§${String(index + 1).padStart(2, '0')}`
}

/**
 * The id of the clause being read: the last heading that has passed a line a quarter of the way
 * down the screen. An IntersectionObserver reports headings as they cross that line, so
 * nothing runs while the page scrolls. Null in the page's HTML and until a heading has passed.
 */
function useReadingClause(clauses: Clause[]): string | null {
  const [current, setCurrent] = useState<string | null>(null)

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return
    const headings = clauses
      .map((clause) => document.getElementById(clause.id))
      .filter((heading): heading is HTMLElement => heading !== null)
    const passed = new Map<Element, boolean>()

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const top = entry.rootBounds?.top ?? 0
          passed.set(entry.target, entry.isIntersecting || entry.boundingClientRect.top < top)
        }
        const last = headings.filter((heading) => passed.get(heading)).pop()
        setCurrent(last ? last.id : null)
      },
      // The band from the top of the screen to that line: a heading in it, or above it, is read.
      { rootMargin: '0px 0px -75% 0px' },
    )
    headings.forEach((heading) => observer.observe(heading))
    return () => observer.disconnect()
  }, [clauses])

  return current
}

function ClauseLinks({ clauses, current }: { clauses: Clause[]; current: string | null }) {
  return (
    <ol className="legal-toc-list">
      {clauses.map((clause, index) => (
        <li key={clause.id}>
          <SmartLink
            href={`#${clause.id}`}
            className="legal-toc-link"
            data-active={clause.id === current ? '' : undefined}
          >
            <span aria-hidden="true" className="legal-toc-num">
              {number(index)}
            </span>
            <span>{clause.title}</span>
          </SmartLink>
        </li>
      ))}
    </ol>
  )
}

const LABEL = 'On this page'

/**
 * A legal page laid out as text and contents. On wide screens the contents sit in the right
 * column and stay in view, with the clause being read marked in gold; on phones and tablets
 * they fold into one line above the text. Each link glides to its clause and moves the focus
 * there (SmartLink), so keyboard users carry on reading from the clause they picked.
 */
export function LegalContents({ clauses, children }: { clauses: Clause[]; children: ReactNode }) {
  const current = useReadingClause(clauses)
  const foldedLabel = useId()
  const railLabel = useId()

  return (
    <div className="legal">
      {/* Only one of the two is ever displayed: folded on small screens, open beside the text on wide ones. */}
      <nav aria-labelledby={foldedLabel} className="legal-toc legal-toc--folded">
        <details className="legal-toc-fold">
          <summary className="legal-toc-summary">
            <span id={foldedLabel} className="legal-toc-label">
              {LABEL}
            </span>
            <span className="legal-toc-count" aria-hidden="true">
              {number(0)}–{number(clauses.length - 1)}
            </span>
            <ChevronDown size={16} aria-hidden="true" className="legal-toc-chevron" />
          </summary>
          <ClauseLinks clauses={clauses} current={current} />
        </details>
      </nav>
      <nav aria-labelledby={railLabel} className="legal-toc legal-toc--rail">
        <p id={railLabel} className="legal-toc-label">
          <span aria-hidden="true" className="legal-toc-rule" />
          {LABEL}
        </p>
        <ClauseLinks clauses={clauses} current={current} />
      </nav>
      <div className="legal-text">{children}</div>
    </div>
  )
}

/** The heading of a clause, with the id its link in the contents points to. */
export function ClauseHeading({ clause }: { clause: Clause }) {
  return <h2 id={clause.id}>{clause.title}</h2>
}
