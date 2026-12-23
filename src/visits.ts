import { ORIGIN, VISIT_COUNTER } from './site'

/*
 * Counts visits without following anybody. Each page view adds one to a daily total kept on
 * GCG's own server (server/visits): there is no cookie, nothing is saved in the browser and
 * nothing that names the visitor is sent. The privacy policy describes it.
 */

interface PageView {
  /** The page, as in "/tutoring/". */
  p: string
  /** 1 on the first page of a visit; the fields below only go with it. */
  v?: 1
  /** The site the visitor came from: its name only, never the full address. */
  r?: string
  /** The kind of screen. */
  w?: 'phone' | 'tablet' | 'desktop'
  /** The campaign named in the link, as in ?utm_source=flyer. */
  c?: string
}

const SITE_HOST = new URL(ORIGIN).hostname
let pagesSeen = 0

/** Only the real site is counted: not a copy on a developer's machine, not a test program. */
function counts(): boolean {
  return window.location.hostname.replace(/^www\./, '') === SITE_HOST && !navigator.webdriver
}

function send(hit: PageView | { e: 'contact-sent' }) {
  // A plain text beacon: it never delays the page and nobody waits for the answer.
  navigator.sendBeacon?.(VISIT_COUNTER, JSON.stringify(hit))
}

function cameFrom(): string {
  try {
    return new URL(document.referrer).hostname.replace(/^www\./, '')
  } catch {
    return ''
  }
}

function screenKind(): PageView['w'] {
  const width = window.innerWidth
  return width < 640 ? 'phone' : width < 1024 ? 'tablet' : 'desktop'
}

/** A visit starts when somebody arrives from outside, not when they reload or go back. */
function startsVisit(from: string): boolean {
  const [entry] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[]
  return pagesSeen === 1 && from !== SITE_HOST && (entry?.type ?? 'navigate') === 'navigate'
}

/** Counts one page view. */
export function countPage(pathname: string) {
  if (!counts()) return
  // A browser may load a page before the visitor has decided to open it.
  if ('prerendering' in document && document.prerendering) {
    document.addEventListener('prerenderingchange', () => countPage(pathname), { once: true })
    return
  }

  pagesSeen += 1
  const from = cameFrom()
  if (!startsVisit(from)) return send({ p: pathname })
  const campaign = new URLSearchParams(window.location.search).get('utm_source')
  send({
    p: pathname,
    v: 1,
    r: from || undefined,
    w: screenKind(),
    c: campaign?.toLowerCase().slice(0, 40) || undefined,
  })
}

/** Counts one message sent with the contact form: that it was sent, nothing about it. */
export function countMessage() {
  if (counts()) send({ e: 'contact-sent' })
}
