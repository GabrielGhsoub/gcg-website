/** Listens for words typed on the page (not in a form field) and for the Konami code. */

const KONAMI = [
  'ArrowUp',
  'ArrowUp',
  'ArrowDown',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'ArrowLeft',
  'ArrowRight',
  'b',
  'a',
]
// A pause this long between two keys starts the word or the code over.
const GAP_MS = 5000

interface KeyHandlers {
  words: readonly string[]
  onWord(word: string): void
  onKonami(): void
  onEscape(): void
}

function isFormField(target: EventTarget | null): boolean {
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable || target.matches('input, textarea, select'))
  )
}

export function startKeys({ words, onWord, onKonami, onEscape }: KeyHandlers): () => void {
  const longest = Math.max(...words.map((word) => word.length))
  let typed = ''
  // How many keys of the code have been played, in order, up to now.
  let konami = 0
  let lastKey = 0

  const onKeyDown = (event: KeyboardEvent) => {
    // Shortcuts (Ctrl+A, Cmd+B) and text being written into a field are none of our business.
    if (event.ctrlKey || event.metaKey || event.altKey || event.isComposing) return
    if (isFormField(event.target)) return
    if (event.key === 'Shift' || event.key === 'CapsLock') return
    if (event.key === 'Escape') {
      onEscape()
      return
    }

    if (event.timeStamp - lastKey > GAP_MS) {
      typed = ''
      konami = 0
    }
    lastKey = event.timeStamp

    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key
    // A wrong key starts the code over. Only its opening overlaps itself: after two ups, a
    // third up still leaves two in place.
    if (key === KONAMI[konami]) konami++
    else if (key === KONAMI[0]) konami = konami === 2 ? 2 : 1
    else konami = 0
    if (konami === KONAMI.length) {
      konami = 0
      typed = ''
      onKonami()
      return
    }

    if (!/^[a-z]$/.test(key)) {
      typed = ''
      return
    }
    typed = (typed + key).slice(-longest)
    const word = words.find((candidate) => typed.endsWith(candidate))
    if (word) {
      typed = ''
      onWord(word)
    }
  }

  window.addEventListener('keydown', onKeyDown)
  return () => window.removeEventListener('keydown', onKeyDown)
}
