import type { DiscoveryId } from '../lib/discovery'

export interface Discovery {
  id: DiscoveryId
  /** Shown in a small tile, the way a periodic table shows an element. */
  symbol: string
  title: string
  /** One true line of science, shown once the surprise is found. */
  note: string
  /** A nudge shown while it is still hidden. It points the way without giving it away. */
  hint: string
  /** Added to the hint on a phone or tablet, where there is no keyboard to type on. */
  touchHint?: string
}

const FIELD = 'On a phone, type it in the field below.'

/** The eight surprises, in the order of the notebook: roughly from easiest to hardest. */
export const DISCOVERIES: Discovery[] = [
  {
    id: 'atom',
    symbol: 'p⁺',
    title: 'The nucleus',
    note: 'A nucleus holds more than 99.9% of its atom’s mass, yet it is tens of thousands of times narrower than the atom.',
    hint: 'Every atom has a heart. The one on the home page answers a click, or its name typed below.',
  },
  {
    id: 'constants',
    symbol: 'π',
    title: 'Constants of nature',
    note: 'Since 2019, every SI unit is defined by fixing the values of seven constants, among them c and h.',
    hint: 'The small print in the footer never changes. Point at it.',
  },
  {
    id: 'elements',
    symbol: 'Og',
    title: 'Periodic spelling',
    note: '118 elements are known, from hydrogen (1) to oganesson (118). Some words can be written with their symbols alone.',
    hint: 'Some words are made of elements. Double-click a word, or enter one below: “Physics” passes.',
  },
  {
    id: 'newton',
    symbol: 'g',
    title: 'Newton’s apple',
    note: 'Near the ground, everything falls with the same acceleration, g ≈ 9.81 m/s², once air is out of the way.',
    hint: 'Something famous fell beside a physicist. Try typing his surname.',
    touchHint: FIELD,
  },
  {
    id: 'quantum',
    symbol: 'ψ',
    title: 'Superposition',
    note: 'A quantum system can be in a blend of several states at once; a measurement finds it in only one of them.',
    hint: 'Some things are in two states until you look. Type the seven-letter name of that physics.',
    touchHint: FIELD,
  },
  {
    id: 'bigbang',
    symbol: 't₀',
    title: 'Big bang',
    note: 'The universe has been expanding and cooling for about 13.8 billion years.',
    hint: 'A famous cheat code from 1986, played on the arrow keys and finished with B, A, starts something far older.',
    touchHint: 'On a phone, type what it starts, as one word, in the field below.',
  },
  {
    id: 'electron',
    symbol: 'e⁻',
    title: 'Stray electron',
    note: 'Every electron carries the same charge, −1.602 176 634 × 10⁻¹⁹ C: an exact value since 2019.',
    hint: 'One electron has wandered off. Look for it on a page that does not exist, then click it or name it below.',
  },
  {
    id: 'console',
    symbol: '>_',
    title: 'Raw data',
    note: 'Pulsars were discovered in 1967 as a “bit of scruff” on a paper chart. Raw output is worth reading.',
    hint: 'Good scientists read the instruments. Open the browser console and call what it offers.',
  },
]

export const TOTAL = DISCOVERIES.length

export function discoveryOf(id: DiscoveryId): Discovery | undefined {
  return DISCOVERIES.find((discovery) => discovery.id === id)
}

export function isDiscoveryId(value: unknown): value is DiscoveryId {
  return DISCOVERIES.some((discovery) => discovery.id === value)
}

/** Two digits, as in "03": the number printed in a discovery's tile. */
export function tileNumber(id: DiscoveryId): string {
  return String(DISCOVERIES.findIndex((discovery) => discovery.id === id) + 1).padStart(2, '0')
}
