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
  let keys: string[] = []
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
      keys = []
    }
    lastKey = event.timeStamp

    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key
    keys = [...keys, key].slice(-KONAMI.length)
    if (keys.length === KONAMI.length && keys.every((value, index) => value === KONAMI[index])) {
      keys = []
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
