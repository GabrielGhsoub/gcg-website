import type { MouseEvent, ReactNode } from 'react'
import { FlaskConical } from 'lucide-react'

interface Constant {
  id: string
  symbol: ReactNode
  /**
   * A symbol of two letters, as plain text. It reads as a word on the button, so the button's
   * name starts with it and voice control finds the button by what is shown.
   */
  letters?: string
  name: string
  /** What follows the symbol in the tooltip: "= 299 792 458 m/s (exact)". */
  value: string
}

// Narrow no-break space: groups the digits in threes and keeps a number on one line.
const S = '\u202f'

// "Exact" values are fixed by the definition of the SI units; G is the CODATA 2018 value.
const CONSTANTS: Constant[] = [
  { id: 'pi', symbol: 'π', name: 'Pi', value: `≈ 3.141${S}592${S}653${S}59` },
  { id: 'e', symbol: 'e', name: 'Euler’s number', value: `≈ 2.718${S}281${S}828${S}46` },
  { id: 'phi', symbol: 'φ', name: 'Golden ratio', value: `≈ 1.618${S}033${S}988${S}75` },
  { id: 'c', symbol: 'c', name: 'Speed of light', value: `= 299${S}792${S}458 m/s (exact)` },
  {
    id: 'h',
    symbol: 'h',
    name: 'Planck constant',
    value: `= 6.626${S}070${S}15 × 10⁻³⁴ J·s (exact)`,
  },
  {
    id: 'G',
    symbol: 'G',
    name: 'Gravitational constant',
    value: `≈ 6.674${S}30 × 10⁻¹¹ m³·kg⁻¹·s⁻² (CODATA 2018)`,
  },
  {
    id: 'kB',
    symbol: (
      <>
        k<sub>B</sub>
      </>
    ),
    letters: 'kB',
    name: 'Boltzmann constant',
    value: `= 1.380${S}649 × 10⁻²³ J/K (exact)`,
  },
  {
    id: 'NA',
    symbol: (
      <>
        N<sub>A</sub>
      </>
    ),
    letters: 'NA',
    name: 'Avogadro constant',
    value: `= 6.022${S}140${S}76 × 10²³ mol⁻¹ (exact)`,
  },
]

// The lab notebook lives in a file that is fetched after the page (src/eggs). A click that
// comes before it has arrived simply waits for it.
function openNotebook(event: MouseEvent<HTMLButtonElement>) {
  const button = event.currentTarget
  void import('../eggs').then((module) => module.openNotebook(button)).catch(() => {})
}

/**
 * A quiet row of physical constants in the footer, like notes in the margin of a notebook.
 * Each shows its value on hover, focus or tap (CSS only, see eggs.css). Beside them, the
 * button that opens the lab notebook of the site's hidden surprises.
 */
export function FooterConstants() {
  return (
    <div className="lab-margin">
      <div className="lab-constants" role="group" aria-label="Physical constants">
        {CONSTANTS.map((constant) => (
          <button
            key={constant.id}
            type="button"
            className="lab-constant"
            aria-label={constant.letters ? `${constant.letters}, ${constant.name}` : constant.name}
            aria-describedby={`constant-${constant.id}`}
          >
            <span aria-hidden="true">{constant.symbol}</span>
            <span className="lab-tip" role="tooltip">
              <span className="lab-tip-name" aria-hidden="true">
                {constant.name}
              </span>
              <span id={`constant-${constant.id}`}>
                {constant.symbol} {constant.value}
              </span>
              {/* Filled in after a click on c: how far light has travelled meanwhile. */}
              {constant.id === 'c' && <span className="lab-tip-light" data-light="" />}
            </span>
          </button>
        ))}
      </div>

      <button type="button" className="lab-open" aria-haspopup="dialog" onClick={openNotebook}>
        <FlaskConical size={15} strokeWidth={1.5} aria-hidden="true" />
        Lab notebook {/* The count is written here once the notebook has loaded. */}
        <span className="lab-open-count" data-lab-count="" />
      </button>
    </div>
  )
}
