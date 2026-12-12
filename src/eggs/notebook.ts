import {
  DISCOVERY_EVENT,
  closeDiscoveries,
  openDiscoveries,
  type DiscoveryId,
} from '../lib/discovery'
import {
  DISCOVERIES,
  TOTAL,
  discoveryOf,
  isDiscoveryId,
  tileNumber,
  type Discovery,
} from './discoveries'
import { h, isTouchDevice } from './dom'

/**
 * The lab notebook: it remembers which surprises this visitor has found, says so in a small
 * note at the bottom of the screen, and lists all eight in a panel opened from the footer.
 */

const STORAGE_KEY = 'gcg-lab'
const TOAST_MS = 9000
const CLOSE_ICON =
  '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path d="M3.5 3.5l9 9M12.5 3.5l-9 9"/></svg>'

const found = new Set<DiscoveryId>()
let loaded = false

function load(): void {
  if (loaded) return
  loaded = true
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]')
    if (Array.isArray(saved)) {
      for (const id of saved) if (isDiscoveryId(id)) found.add(id)
    }
  } catch {
    // Storage is blocked or the entry is damaged: the notebook starts empty.
  }
}

function save(): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...found]))
  } catch {
    // Without storage the notebook lasts until the page is closed.
  }
}

/** The discoveries with their state, for the panel and for `gcg.lab()` in the console. */
export function notebookState(): { discovery: Discovery; found: boolean }[] {
  load()
  return DISCOVERIES.map((discovery) => ({ discovery, found: found.has(discovery.id) }))
}

/* ---------- Words for screen readers ---------- */

let live: HTMLElement | null = null

/** Says a line to screen readers, politely, without moving focus. */
export function announce(text: string): void {
  if (!live) {
    live = h('div', { class: 'lab-sr', role: 'status', 'aria-live': 'polite' })
    document.body.append(live)
  }
  const region = live
  // Emptied first, so the same line said twice is read twice.
  region.textContent = ''
  window.setTimeout(() => {
    region.textContent = text
  }, 60)
}

/* ---------- The note at the bottom of the screen ---------- */

let toasts: HTMLElement | null = null
let dismissToast = () => {}

function tile(discovery: Discovery, known: boolean): HTMLElement {
  const element = h(
    'span',
    { class: 'lab-tile', 'aria-hidden': 'true' },
    h('span', { class: 'lab-tile-number' }, tileNumber(discovery.id)),
    known ? discovery.symbol : '?',
  )
  if (!known) element.dataset.unknown = ''
  return element
}

function iconButton(label: string): HTMLButtonElement {
  const button = h('button', { type: 'button', class: 'lab-x', 'aria-label': label })
  button.innerHTML = CLOSE_ICON
  return button
}

function showToast(discovery: Discovery, fresh: boolean, near?: Element | null): void {
  dismissToast()
  if (!toasts) {
    toasts = h('div', { class: 'lab-toasts' })
    document.body.append(toasts)
  }
  const region = toasts

  // On a narrow screen the note sits over the bottom of the page. If that is where the
  // visitor is busy (the constants of the footer), it goes to the top instead.
  const narrow = window.innerWidth < 1024
  const busyBelow = near ? near.getBoundingClientRect().bottom > window.innerHeight - 190 : false
  if (narrow && busyBelow) region.dataset.place = 'top'
  else delete region.dataset.place

  const complete = found.size === TOTAL
  const eyebrow = fresh
    ? `Discovery ${found.size} of ${TOTAL}${complete ? ' · notebook complete' : ''}`
    : 'From your notebook'
  const open = h('button', { type: 'button', class: 'lab-link' }, 'Open the notebook')
  const close = iconButton('Dismiss')
  const toast = h(
    'div',
    { class: 'lab-toast' },
    tile(discovery, true),
    h(
      'div',
      { class: 'lab-toast-text' },
      h('p', { class: 'lab-eyebrow' }, eyebrow),
      h('p', { class: 'lab-toast-title' }, discovery.title),
      h('p', { class: 'lab-toast-note' }, discovery.note),
      open,
    ),
    close,
  )

  let timer = 0
  let gone = false
  const dismiss = () => {
    if (gone) return
    gone = true
    window.clearTimeout(timer)
    dismissToast = () => {}
    toast.dataset.leaving = ''
    window.setTimeout(() => toast.remove(), 260)
  }
  const hold = () => window.clearTimeout(timer)
  const arm = () => {
    window.clearTimeout(timer)
    if (!gone) timer = window.setTimeout(dismiss, TOAST_MS)
  }
  // It waits while the visitor is reading it with the pointer or the keyboard.
  toast.addEventListener('pointerenter', hold)
  toast.addEventListener('pointerleave', arm)
  toast.addEventListener('focusin', hold)
  toast.addEventListener('focusout', arm)
  close.addEventListener('click', dismiss)
  open.addEventListener('click', () => {
    dismiss()
    openNotebook()
  })

  dismissToast = dismiss
  region.append(toast)
  arm()
  announce(`${eyebrow}: ${discovery.title}. ${discovery.note}`)
}

/**
 * The visitor found a surprise. Returns true the first time: it is then written down and a
 * note appears. `near` is the part of the page the visitor is busy with, if any.
 */
export function record(id: DiscoveryId, near?: Element | null): boolean {
  load()
  const discovery = discoveryOf(id)
  if (!discovery || found.has(id)) return false
  found.add(id)
  save()
  refresh()
  showToast(discovery, true, near)
  return true
}

/** Shows the note of a discovery again: the still version of a surprise that would move. */
export function showNote(id: DiscoveryId): void {
  const discovery = discoveryOf(id)
  if (discovery) showToast(discovery, false)
}

/* ---------- The panel ---------- */

let panel: HTMLDialogElement | null = null
let opener: HTMLElement | null = null
let words: readonly string[] = []
let runWord: (word: string) => boolean = () => false
let spellWord: (word: string) => Promise<boolean> = async () => false
let unlockScroll = () => {}

/**
 * The words the "Try a word" field of the panel answers to, and what they start (`run` says
 * whether anything happened). Any other word is offered to the periodic table on Enter, so
 * the surprises that need a pointer can be found from the keyboard too.
 */
export function setWords(
  known: readonly string[],
  run: (word: string) => boolean,
  spell: (word: string) => Promise<boolean>,
): void {
  words = known
  runWord = run
  spellWord = spell
}

const cleanWord = (value: string) => value.toLowerCase().replace(/[^a-z]/g, '')

function tryWord(value: string): boolean {
  const word = cleanWord(value)
  return words.includes(word) && runWord(word)
}

function entry({ discovery, found: known }: { discovery: Discovery; found: boolean }): HTMLElement {
  const hint =
    isTouchDevice() && discovery.touchHint
      ? `${discovery.hint} ${discovery.touchHint}`
      : discovery.hint
  const item = h(
    'li',
    { class: 'lab-entry' },
    tile(discovery, known),
    h(
      'div',
      {},
      h('p', { class: 'lab-entry-title' }, known ? discovery.title : 'Not found yet'),
      h('p', { class: 'lab-entry-note' }, known ? discovery.note : hint),
    ),
  )
  if (known) item.dataset.found = ''
  return item
}

function renderPanel(dialog: HTMLDialogElement): void {
  const state = notebookState()
  const count = found.size

  const close = iconButton('Close the lab notebook')
  close.addEventListener('click', closeNotebook)

  const progress = h('div', { class: 'lab-progress', 'aria-hidden': 'true' })
  for (const item of state) {
    const tick = h('span')
    if (item.found) tick.dataset.found = ''
    progress.append(tick)
  }

  const list = h('ol', { class: 'lab-list' }, ...state.map(entry))

  const input = h('input', {
    id: 'lab-word',
    class: 'lab-word',
    type: 'text',
    autocomplete: 'off',
    autocapitalize: 'none',
    autocorrect: 'off',
    spellcheck: 'false',
    maxlength: '24',
    enterkeyhint: 'go',
    'aria-describedby': 'lab-word-help',
  })
  const status = h('p', { class: 'lab-bench-status', role: 'status' })
  const bench = h(
    'form',
    { class: 'lab-bench' },
    h('label', { for: 'lab-word', class: 'lab-eyebrow' }, 'Try a word'),
    input,
    h(
      'p',
      { id: 'lab-word-help', class: 'lab-bench-help' },
      'Some discoveries answer to a word. On a keyboard you can also type it anywhere on a page. Press Enter to see whether a word can be written with chemical elements.',
    ),
    status,
  )
  input.addEventListener('input', () => {
    status.textContent = ''
    tryWord(input.value)
  })
  bench.addEventListener('submit', (event) => {
    event.preventDefault()
    if (tryWord(input.value)) return
    void spellWord(cleanWord(input.value)).then((spelled) => {
      if (!spelled) status.textContent = 'Nothing stirs. Try another word, or another page.'
    })
  })

  const foot = h(
    'div',
    { class: 'lab-panel-foot' },
    h('p', {}, 'Your notebook is kept in this browser only.'),
  )
  if (count > 0) {
    const reset = h('button', { type: 'button', class: 'lab-link' }, 'Start over')
    reset.addEventListener('click', () => {
      found.clear()
      save()
      refresh()
      dialog.querySelector<HTMLElement>('.lab-x')?.focus()
    })
    foot.append(reset)
  }

  dialog.replaceChildren(
    h(
      'div',
      { class: 'lab-panel-head' },
      h(
        'div',
        {},
        h('h2', { id: 'lab-panel-title', class: 'lab-panel-title' }, 'Lab notebook'),
        h(
          'p',
          { class: 'lab-eyebrow' },
          count === TOTAL
            ? `All ${TOTAL} discoveries found`
            : `${count} of ${TOTAL} discoveries found`,
        ),
      ),
      close,
    ),
    progress,
    h(
      'div',
      { class: 'lab-panel-body', tabindex: '0', role: 'group', 'aria-label': 'Discoveries' },
      list,
      bench,
      foot,
    ),
  )
}

/** Opens the notebook panel. `from` is the button that asked: focus returns to it. */
export function openNotebook(from?: HTMLElement | null): void {
  load()
  if (panel?.open) return
  if (typeof HTMLDialogElement === 'undefined') return

  if (!panel) {
    const dialog = h('dialog', { class: 'lab-panel', 'aria-labelledby': 'lab-panel-title' })
    // A click on the dimmed page around the panel closes it.
    dialog.addEventListener('click', (event) => {
      if (event.target === dialog) dialog.close()
    })
    dialog.addEventListener('close', () => {
      unlockScroll()
      opener?.focus({ preventScroll: true })
      opener = null
    })
    document.body.append(dialog)
    panel = dialog
  }

  const active = document.activeElement
  opener = from ?? (active instanceof HTMLElement ? active : null)
  dismissToast()
  renderPanel(panel)

  // The page behind stays put where that costs nothing: with a classic scrollbar, hiding it
  // would make the whole page jump sideways.
  if (window.innerWidth === document.documentElement.clientWidth) {
    const before = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    unlockScroll = () => {
      document.body.style.overflow = before
      unlockScroll = () => {}
    }
  }
  panel.showModal()
}

export function closeNotebook(): void {
  if (panel?.open) panel.close()
}

/* ---------- Keeping the page in step ---------- */

function refresh(): void {
  for (const count of document.querySelectorAll('[data-lab-count]')) {
    count.textContent = `${found.size} of ${TOTAL}`
  }
  if (panel?.open) renderPanel(panel)
}

/** Starts listening for discoveries made anywhere on the site. Returns how to stop. */
export function startNotebook(): () => void {
  load()
  const onDiscovery = (event: Event) => {
    const id: unknown = (event as CustomEvent).detail
    if (isDiscoveryId(id)) record(id)
  }
  window.addEventListener(DISCOVERY_EVENT, onDiscovery)
  refresh()
  // Surprises found while this file was still on its way.
  for (const id of openDiscoveries()) record(id)

  return () => {
    window.removeEventListener(DISCOVERY_EVENT, onDiscovery)
    closeDiscoveries()
    dismissToast()
    closeNotebook()
    panel?.remove()
    panel = null
    toasts?.remove()
    toasts = null
    live?.remove()
    live = null
    for (const count of document.querySelectorAll('[data-lab-count]')) count.textContent = ''
  }
}
