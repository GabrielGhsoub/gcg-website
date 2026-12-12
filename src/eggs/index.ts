import './lab.css'
import { discover } from '../lib/discovery'
import { startConsole } from './console'
import { cleanUpAll, prefersStill } from './dom'
import { startKeys } from './keys'
import { closeNotebook, setWords, showNote, startNotebook } from './notebook'
import { enterQuantum, leaveQuantum, quantumIsOn } from './quantum'

/**
 * The hidden science surprises. This file is loaded after the page is alive and idle
 * (see App.tsx), so nothing here delays the first paint. The heavier surprises (the apple,
 * the big bang) are fetched only when a visitor triggers them.
 */

export { openNotebook } from './notebook'

/** Words that start a surprise: typed anywhere on a page, or in the notebook's field. */
const WORDS = ['newton', 'quantum', 'bigbang'] as const

// A dialog is open (the notebook or the phone menu): Escape belongs to it.
const OPEN_DIALOG = 'dialog[open], [role="dialog"][aria-modal="true"]'

// A surprise that would move becomes its note, standing still, for visitors who asked for
// less motion. The note is the same line of science.
function stillNote(id: 'newton' | 'bigbang' | 'quantum', fresh: boolean): void {
  if (!fresh) showNote(id)
}

function newton(): void {
  const fresh = discover('newton')
  if (prefersStill()) return stillNote('newton', fresh)
  void import('./newton').then((module) => module.dropApple()).catch(() => {})
}

function bigBang(): void {
  const fresh = discover('bigbang')
  if (prefersStill()) return stillNote('bigbang', fresh)
  void import('./bigbang').then((module) => module.bigBang()).catch(() => {})
}

function quantum(): void {
  if (quantumIsOn()) return leaveQuantum()
  const fresh = discover('quantum')
  // The shimmer is the whole point of the mode: with reduced motion, only the explanation.
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return stillNote('quantum', fresh)
  }
  enterQuantum()
}

/** Words only the notebook's field answers to: keyboard routes to the drawings' secrets. */
const FIELD_WORDS = [...WORDS, 'nucleus', 'atom', 'electron'] as const

// The atom's nucleus (home page) and the stray electron (404 page) answer a click on the
// drawing; from the notebook, the same click is made for the visitor, on the right page.
function touchDrawing(scene: 'atom' | 'lost'): boolean {
  const spot = document.querySelector<HTMLElement>(`.hero[data-scene='${scene}'] [data-scene-hit]`)
  if (!spot) return false
  closeNotebook()
  spot.click()
  return true
}

function runWord(word: string): boolean {
  if (word === 'nucleus' || word === 'atom') return touchDrawing('atom')
  if (word === 'electron') return touchDrawing('lost')
  // Typed while the notebook is open: it steps aside so the surprise can be seen.
  closeNotebook()
  if (word === 'newton') newton()
  else if (word === 'quantum') quantum()
  else if (word === 'bigbang') bigBang()
  return true
}

// The notebook's "Try a word" field works as soon as the panel can open, even when the
// button in the footer is clicked before the surprises have started.
setWords(FIELD_WORDS, runWord)

export function startEggs(): () => void {
  const stopNotebook = startNotebook()
  const stopConsole = startConsole()

  const stopKeys = startKeys({
    words: WORDS,
    onWord: (word) => void runWord(word),
    onKonami: bigBang,
    onEscape() {
      if (quantumIsOn() && !document.querySelector(OPEN_DIALOG)) leaveQuantum()
    },
  })

  return () => {
    stopKeys()
    stopConsole()
    leaveQuantum()
    cleanUpAll()
    stopNotebook()
  }
}
