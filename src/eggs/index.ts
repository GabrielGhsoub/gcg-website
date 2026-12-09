import './lab.css'
import { startConsole } from './console'
import { startConstants } from './constants'
import { cleanUpAll, prefersStill } from './dom'
import { startKeys } from './keys'
import { closeNotebook, record, setWords, showNote, startNotebook } from './notebook'
import { enterQuantum, leaveQuantum, quantumIsOn } from './quantum'

/**
 * The hidden science surprises. This file is loaded after the page is alive and idle
 * (see App.tsx), so nothing here delays the first paint. The heavier surprises (the apple,
 * the big bang, the periodic table) are fetched only when a visitor triggers them.
 */

export { openNotebook } from './notebook'

/** Words that start a surprise: typed anywhere on a page, or in the notebook's field. */
const WORDS = ['newton', 'quantum', 'bigbang'] as const

// A dialog is open (the notebook or the phone menu): Escape belongs to it.
const OPEN_DIALOG = 'dialog[open], [role="dialog"][aria-modal="true"]'
// A double click here is the visitor using the page, not asking about a word.
const INTERACTIVE =
  'a, button, input, textarea, select, summary, label, dialog, [contenteditable], [role="button"], .lab-toast'

// Once fetched, the periodic table can be asked to put its tiles away.
let periodicTable: typeof import('./elements') | null = null

// A surprise that would move becomes its note, standing still, for visitors who asked for
// less motion. The note is the same line of science.
function stillNote(id: 'newton' | 'bigbang' | 'quantum', fresh: boolean): void {
  if (!fresh) showNote(id)
}

function newton(): void {
  const fresh = record('newton')
  if (prefersStill()) return stillNote('newton', fresh)
  void import('./newton').then((module) => module.dropApple()).catch(() => {})
}

function bigBang(): void {
  const fresh = record('bigbang')
  if (prefersStill()) return stillNote('bigbang', fresh)
  void import('./bigbang').then((module) => module.bigBang()).catch(() => {})
}

function quantum(): void {
  if (quantumIsOn()) return leaveQuantum()
  const fresh = record('quantum')
  // The shimmer is the whole point of the mode: with reduced motion, only the explanation.
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return stillNote('quantum', fresh)
  }
  enterQuantum()
}

function runWord(word: string): void {
  // Typed while the notebook is open: it steps aside so the surprise can be seen.
  closeNotebook()
  if (word === 'newton') newton()
  else if (word === 'quantum') quantum()
  else if (word === 'bigbang') bigBang()
}

// The notebook's "Try a word" field works as soon as the panel can open, even when the
// button in the footer is clicked before the surprises have started.
setWords(WORDS, runWord)

export function startEggs(): () => void {
  const stopNotebook = startNotebook()
  const constants = startConstants()
  const stopConsole = startConsole()

  const stopKeys = startKeys({
    words: WORDS,
    onWord: runWord,
    onKonami: bigBang,
    // One press closes one thing, the most recent first.
    onEscape() {
      if (document.querySelector(OPEN_DIALOG)) return
      if (periodicTable?.dismissElements()) return
      if (constants.closeTips()) return
      leaveQuantum()
    },
  })

  // Never prevented: the browser still selects the word as it always does.
  const onDoubleClick = (event: MouseEvent) => {
    if (!(event.target instanceof Element) || event.target.closest(INTERACTIVE)) return
    const { clientX, clientY } = event
    void import('./elements')
      .then((module) => {
        periodicTable = module
        module.showElementsAt(clientX, clientY)
      })
      .catch(() => {})
  }
  document.addEventListener('dblclick', onDoubleClick)

  return () => {
    stopKeys()
    document.removeEventListener('dblclick', onDoubleClick)
    constants.stop()
    stopConsole()
    leaveQuantum()
    cleanUpAll()
    stopNotebook()
  }
}
