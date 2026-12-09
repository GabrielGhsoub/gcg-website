import { h, track } from './dom'
import { announce, record } from './notebook'

/**
 * Periodic spelling: a double-clicked word that can be written with the symbols of the
 * chemical elements alone is shown as a row of periodic-table tiles above it.
 */

// All 118 elements in the order of their atomic numbers, with the IUPAC spellings.
const TABLE =
  'H Hydrogen,He Helium,Li Lithium,Be Beryllium,B Boron,C Carbon,N Nitrogen,O Oxygen,F Fluorine,Ne Neon,' +
  'Na Sodium,Mg Magnesium,Al Aluminium,Si Silicon,P Phosphorus,S Sulfur,Cl Chlorine,Ar Argon,K Potassium,Ca Calcium,' +
  'Sc Scandium,Ti Titanium,V Vanadium,Cr Chromium,Mn Manganese,Fe Iron,Co Cobalt,Ni Nickel,Cu Copper,Zn Zinc,' +
  'Ga Gallium,Ge Germanium,As Arsenic,Se Selenium,Br Bromine,Kr Krypton,Rb Rubidium,Sr Strontium,Y Yttrium,Zr Zirconium,' +
  'Nb Niobium,Mo Molybdenum,Tc Technetium,Ru Ruthenium,Rh Rhodium,Pd Palladium,Ag Silver,Cd Cadmium,In Indium,Sn Tin,' +
  'Sb Antimony,Te Tellurium,I Iodine,Xe Xenon,Cs Caesium,Ba Barium,La Lanthanum,Ce Cerium,Pr Praseodymium,Nd Neodymium,' +
  'Pm Promethium,Sm Samarium,Eu Europium,Gd Gadolinium,Tb Terbium,Dy Dysprosium,Ho Holmium,Er Erbium,Tm Thulium,Yb Ytterbium,' +
  'Lu Lutetium,Hf Hafnium,Ta Tantalum,W Tungsten,Re Rhenium,Os Osmium,Ir Iridium,Pt Platinum,Au Gold,Hg Mercury,' +
  'Tl Thallium,Pb Lead,Bi Bismuth,Po Polonium,At Astatine,Rn Radon,Fr Francium,Ra Radium,Ac Actinium,Th Thorium,' +
  'Pa Protactinium,U Uranium,Np Neptunium,Pu Plutonium,Am Americium,Cm Curium,Bk Berkelium,Cf Californium,Es Einsteinium,Fm Fermium,' +
  'Md Mendelevium,No Nobelium,Lr Lawrencium,Rf Rutherfordium,Db Dubnium,Sg Seaborgium,Bh Bohrium,Hs Hassium,Mt Meitnerium,Ds Darmstadtium,' +
  'Rg Roentgenium,Cn Copernicium,Nh Nihonium,Fl Flerovium,Mc Moscovium,Lv Livermorium,Ts Tennessine,Og Oganesson'

export interface ChemicalElement {
  number: number
  symbol: string
  name: string
}

export const ELEMENTS: ChemicalElement[] = TABLE.split(',').map((entry, index) => {
  const [symbol, name] = entry.split(' ')
  return { number: index + 1, symbol, name }
})

const BY_SYMBOL = new Map(ELEMENTS.map((element) => [element.symbol.toLowerCase(), element]))

/**
 * Writes a word with element symbols, using as few tiles as possible (Physics is
 * P·H·Y·Si·Cs, not P·H·Y·S·I·C·S). Returns null when no spelling exists.
 */
export function spell(word: string): ChemicalElement[] | null {
  const letters = word.toLowerCase()
  const length = letters.length
  // fewest[i] is the smallest number of tiles that writes the letters from i to the end,
  // worked out from the end of the word backwards; size[i] is the first symbol of that way.
  const fewest = new Array<number>(length + 1).fill(Infinity)
  const size = new Array<number>(length + 1).fill(0)
  fewest[length] = 0
  for (let index = length - 1; index >= 0; index--) {
    for (const symbolLength of [2, 1]) {
      const rest = index + symbolLength
      if (rest > length || !BY_SYMBOL.has(letters.slice(index, rest))) continue
      if (fewest[rest] + 1 < fewest[index]) {
        fewest[index] = fewest[rest] + 1
        size[index] = symbolLength
      }
    }
  }
  if (!Number.isFinite(fewest[0])) return null

  const tiles: ChemicalElement[] = []
  for (let index = 0; index < length; index += size[index]) {
    const element = BY_SYMBOL.get(letters.slice(index, index + size[index]))
    if (!element) return null
    tiles.push(element)
  }
  return tiles
}

const WORD_CHARACTER = /[\p{L}\p{M}\p{N}'’-]/u
const SHOWN_MS = 6000

interface FoundWord {
  text: string
  box: DOMRect
}

/** The word under a point of the window, without touching the visitor's selection. */
function wordAtPoint(x: number, y: number): FoundWord | null {
  let node: Node | null = null
  let offset = 0
  if ('caretPositionFromPoint' in document) {
    const position = document.caretPositionFromPoint(x, y)
    if (position) {
      node = position.offsetNode
      offset = position.offset
    }
  } else if ('caretRangeFromPoint' in document) {
    const caret = (document as Document).caretRangeFromPoint(x, y)
    if (caret) {
      node = caret.startContainer
      offset = caret.startOffset
    }
  }
  if (!node || node.nodeType !== Node.TEXT_NODE) return null

  const text = node.textContent ?? ''
  let start = offset
  let end = offset
  while (start > 0 && WORD_CHARACTER.test(text[start - 1])) start--
  while (end < text.length && WORD_CHARACTER.test(text[end])) end++
  if (start === end) return null

  const range = document.createRange()
  range.setStart(node, start)
  range.setEnd(node, end)
  const box = range.getBoundingClientRect()
  // A double click on empty space beside a line finds the nearest word: not what was meant.
  const margin = 4
  const inside =
    x >= box.left - margin &&
    x <= box.right + margin &&
    y >= box.top - margin &&
    y <= box.bottom + margin
  return inside ? { text: text.slice(start, end), box } : null
}

/** The word the browser selected on the double click, where the point cannot be asked. */
function selectedWord(): FoundWord | null {
  const selection = window.getSelection()
  if (!selection || selection.rangeCount === 0) return null
  const text = selection.toString().trim()
  return text ? { text, box: selection.getRangeAt(0).getBoundingClientRect() } : null
}

const noTiles = () => {}
let dismissCurrent = noTiles

/** Takes the tiles away. Returns false when none were showing. */
export function dismissElements(): boolean {
  const showing = dismissCurrent !== noTiles
  dismissCurrent()
  return showing
}

/** A double click at this point of the window: shows the tiles if the word there allows. */
export function showElementsAt(x: number, y: number): void {
  const word = wordAtPoint(x, y) ?? selectedWord()
  if (word) showTiles(word)
}

/** Shows `text` in element tiles above (or below) the box `box` of the window. */
export function showElementsFor(text: string, box: DOMRect): void {
  showTiles({ text, box })
}

function showTiles(word: FoundWord): void {
  if (!/^[a-z]{3,24}$/i.test(word.text)) return
  const tiles = spell(word.text)
  if (!tiles) return

  dismissCurrent()

  // Tiles with the element's name inside need room. A long word on a narrow screen gets
  // smaller tiles and the names in a line below.
  const compact = tiles.length * 71 > window.innerWidth - 24
  const row = h('div', { class: 'lab-elements-row' })
  tiles.forEach((element, index) => {
    const tile = h(
      'span',
      { class: 'lab-element' },
      h('span', { class: 'lab-element-number' }, String(element.number)),
      h('span', { class: 'lab-element-symbol' }, element.symbol),
    )
    if (!compact) tile.append(h('span', { class: 'lab-element-name' }, element.name))
    tile.style.setProperty('--lab-order', String(index))
    row.append(tile)
  })
  const names = tiles.map((element) => element.name)
  const overlay = h('div', { class: 'lab-elements', 'aria-hidden': 'true' }, row)
  if (compact) {
    overlay.dataset.compact = ''
    overlay.append(h('p', { class: 'lab-elements-names' }, names.join(' · ')))
  }
  document.body.append(overlay)

  // Above the word, or below it when the top bar is in the way; never off the sides.
  const width = overlay.offsetWidth
  const height = overlay.offsetHeight
  const centre = word.box.left + word.box.width / 2
  const left = Math.max(8, Math.min(centre - width / 2, window.innerWidth - width - 8))
  const above = word.box.top - height - 10
  const top = above >= 76 ? above : word.box.bottom + 10
  overlay.style.left = `${Math.round(left)}px`
  overlay.style.top = `${Math.round(top)}px`
  overlay.dataset.shown = ''

  let timer = 0
  const onKey = (event: KeyboardEvent) => {
    if (event.key === 'Escape') dismiss()
  }
  const dismiss = track(() => {
    window.clearTimeout(timer)
    window.removeEventListener('scroll', dismiss, true)
    window.removeEventListener('pointerdown', dismiss, true)
    window.removeEventListener('resize', dismiss)
    window.removeEventListener('keydown', onKey)
    dismissCurrent = noTiles
    delete overlay.dataset.shown
    window.setTimeout(() => overlay.remove(), 220)
  })
  dismissCurrent = dismiss
  timer = window.setTimeout(dismiss, SHOWN_MS)
  window.addEventListener('scroll', dismiss, { capture: true, passive: true })
  window.addEventListener('pointerdown', dismiss, { capture: true, passive: true })
  window.addEventListener('resize', dismiss)
  // Escape also works from inside a form field, where the page-wide key listener is silent.
  window.addEventListener('keydown', onKey)

  announce(`${word.text}, written with chemical elements: ${names.join(', ')}.`)
  record('elements')
}
