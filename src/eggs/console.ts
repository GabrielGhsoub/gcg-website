import { discover } from '../lib/discovery'
import { SITE } from '../site'
import { TOTAL, tileNumber } from './discoveries'
import { notebookState } from './notebook'

/** A greeting for visitors who open the browser console, and the `gcg` object it mentions. */

interface LabConsole {
  /** Prints the lab notebook. */
  lab(): string
  /** Prints a nudge towards a surprise that is still hidden. */
  hint(): string
}

declare global {
  interface Window {
    gcg?: LabConsole
  }
}

const MONO = 'font-family: ui-monospace, SFMono-Regular, Menlo, monospace;'
const BADGE = `${MONO} font-weight: 700; color: #ffffff; background: #07075b; padding: 3px 8px; border-radius: 4px;`
const TAGLINE = 'font-weight: 700; font-size: 13px; padding-left: 6px;'
const GOLD = `${MONO} color: #9a7b45; line-height: 1.25;`
const PLAIN = 'font-size: 12px;'
const CODE = `${MONO} font-weight: 700;`

// One electron (o) on its orbit around a nucleus.
const ATOM = [
  '        . - ~ - .',
  "     .'           '.",
  '    /     .---.     \\',
  '   o     ( (+) )     |',
  "    \\     '---'     /",
  "     '.           .'",
  "        ' - ~ - '",
].join('\n')

// Printed once per page, even if the surprises are started twice.
let greeted = false

function greet(): void {
  console.log(`%c${SITE.shortName}%c${SITE.tagline}`, BADGE, TAGLINE)
  console.log(`%c${ATOM}\n\n        iħ ∂ψ/∂t = Ĥψ`, GOLD)
  console.info(
    `%c${TOTAL} discoveries are hidden on this site. Call %cgcg.lab()%c to open your notebook, or %cgcg.hint()%c for a nudge.`,
    PLAIN,
    CODE,
    PLAIN,
    CODE,
    PLAIN,
  )
}

function lab(): string {
  // Calling this is itself one of the discoveries.
  discover('console')
  const state = notebookState()
  const count = state.filter((item) => item.found).length
  const lines = state.map(({ discovery, found }) =>
    found
      ? `  [x] ${tileNumber(discovery.id)}  ${discovery.title}: ${discovery.note}`
      : `  [ ] ${tileNumber(discovery.id)}  ${discovery.hint}`,
  )
  console.log(`%cLab notebook · ${count} of ${TOTAL}`, CODE)
  console.log(lines.join('\n'))
  return `${count} of ${TOTAL}`
}

function hint(): string {
  const hidden = notebookState().filter((item) => !item.found && item.discovery.id !== 'console')
  if (hidden.length === 0) return 'Nothing left to hint at. Try gcg.lab().'
  return hidden[Math.floor(Math.random() * hidden.length)].discovery.hint
}

export function startConsole(): () => void {
  if (!greeted) {
    greeted = true
    greet()
  }
  const api: LabConsole = { lab, hint }
  window.gcg = api
  return () => {
    if (window.gcg === api) delete window.gcg
  }
}
