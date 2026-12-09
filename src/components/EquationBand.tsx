import type { CSSProperties, ReactNode } from 'react'
import { useHydrated } from '../hooks/useHydrated'
import { useOnScreen } from '../hooks/useOnScreen'

interface Equation {
  /** Whose law it is, or what it describes: shown as a tiny label after the equation. */
  tag: string
  math: ReactNode
}

/*
 * Real equations and constants, typeset by hand: variables in italics, vectors in bold,
 * operators, numbers, units and function names upright.
 */
const EQUATIONS = {
  // The ones everybody has met.
  classic: [
    {
      tag: 'Einstein',
      math: (
        <>
          <i>E</i> = <i>mc</i>
          <sup>2</sup>
        </>
      ),
    },
    {
      tag: 'Newton II',
      math: (
        <>
          <i>F</i> = <i>ma</i>
        </>
      ),
    },
    {
      tag: 'Ideal gas',
      math: (
        <>
          <i>PV</i> = <i>nRT</i>
        </>
      ),
    },
    {
      tag: 'Euler',
      math: (
        <>
          <i>e</i>
          <sup>
            <i>iπ</i>
          </sup>{' '}
          + 1 = 0
        </>
      ),
    },
    {
      tag: 'Gauss',
      math: (
        <>
          ∇ · <b>E</b> = <i>ρ</i>/<i>ε</i>
          <sub>0</sub>
        </>
      ),
    },
    {
      tag: 'Heisenberg',
      math: (
        <>
          Δ<i>x</i> Δ<i>p</i> ≥ <i>ħ</i>/2
        </>
      ),
    },
    {
      tag: 'Pythagoras',
      math: (
        <>
          <i>a</i>
          <sup>2</sup> + <i>b</i>
          <sup>2</sup> = <i>c</i>
          <sup>2</sup>
        </>
      ),
    },
    {
      tag: 'Boltzmann',
      math: (
        <>
          <i>S</i> = <i>k</i>
          <sub>B</sub> ln <i>W</i>
        </>
      ),
    },
    {
      tag: 'de Broglie',
      math: (
        <>
          <i>λ</i> = <i>h</i>/<i>p</i>
        </>
      ),
    },
    {
      tag: 'Speed of light',
      math: (
        <>
          <i>c</i> = 299 792 458 m/s
        </>
      ),
    },
    {
      tag: 'Avogadro',
      math: (
        <>
          <i>N</i>
          <sub>A</sub> = 6.022 × 10<sup>23</sup> mol<sup>−1</sup>
        </>
      ),
    },
  ],

  // School science and mathematics.
  school: [
    {
      tag: 'Quadratic formula',
      math: (
        <>
          <i>x</i> = [−<i>b</i> ± √(<i>b</i>
          <sup>2</sup> − 4<i>ac</i>)] / (2<i>a</i>)
        </>
      ),
    },
    {
      tag: 'Kinematics',
      math: (
        <>
          <i>v</i> = <i>u</i> + <i>at</i>
        </>
      ),
    },
    {
      tag: 'Acidity',
      math: (
        <>
          pH = −log<sub>10</sub> [H<sup>+</sup>]
        </>
      ),
    },
    {
      tag: 'Trigonometry',
      math: (
        <>
          sin<sup>2</sup> <i>θ</i> + cos<sup>2</sup> <i>θ</i> = 1
        </>
      ),
    },
    {
      tag: 'Photosynthesis',
      math: (
        <>
          6 CO<sub>2</sub> + 6 H<sub>2</sub>O → C<sub>6</sub>H<sub>12</sub>O<sub>6</sub> + 6 O
          <sub>2</sub>
        </>
      ),
    },
    {
      tag: 'Ohm',
      math: (
        <>
          <i>V</i> = <i>IR</i>
        </>
      ),
    },
    {
      tag: 'Power rule',
      math: (
        <>
          d/d<i>x</i> (<i>x</i>
          <sup>
            <i>n</i>
          </sup>
          ) = <i>nx</i>
          <sup>
            <i>n</i>−1
          </sup>
        </>
      ),
    },
    {
      tag: 'Moles',
      math: (
        <>
          <i>n</i> = <i>m</i>/<i>M</i>
        </>
      ),
    },
    {
      tag: 'Kinetic energy',
      math: (
        <>
          <i>E</i>
          <sub>k</sub> = ½ <i>mv</i>
          <sup>2</sup>
        </>
      ),
    },
  ],

  // Light, lenses and the sky: what a headset lets a class look at.
  sight: [
    {
      tag: 'Thin lens',
      math: (
        <>
          1/<i>f</i> = 1/<i>d</i>
          <sub>o</sub> + 1/<i>d</i>
          <sub>i</sub>
        </>
      ),
    },
    {
      tag: 'Snell',
      math: (
        <>
          <i>n</i>
          <sub>1</sub> sin <i>θ</i>
          <sub>1</sub> = <i>n</i>
          <sub>2</sub> sin <i>θ</i>
          <sub>2</sub>
        </>
      ),
    },
    {
      tag: 'Gravitation',
      math: (
        <>
          <i>F</i> = <i>Gm</i>
          <sub>1</sub>
          <i>m</i>
          <sub>2</sub>/<i>r</i>
          <sup>2</sup>
        </>
      ),
    },
    {
      tag: 'Kepler III',
      math: (
        <>
          <i>T</i>
          <sup>2</sup> ∝ <i>a</i>
          <sup>3</sup>
        </>
      ),
    },
    {
      tag: 'Light',
      math: (
        <>
          <i>c</i> = <i>λν</i>
        </>
      ),
    },
    {
      tag: 'Water',
      math: <>H–O–H = 104.5°</>,
    },
    {
      tag: 'Planck',
      math: (
        <>
          <i>E</i> = <i>hν</i>
        </>
      ),
    },
    {
      tag: 'Hubble–Lemaître',
      math: (
        <>
          <i>v</i> = <i>H</i>
          <sub>0</sub>
          <i>d</i>
        </>
      ),
    },
    {
      tag: 'Earth',
      math: (
        <>
          <i>g</i> ≈ 9.81 m/s<sup>2</sup>
        </>
      ),
    },
  ],

  // First-year university material.
  university: [
    {
      tag: 'Faraday',
      math: (
        <>
          ∇ × <b>E</b> = −∂<b>B</b>/∂<i>t</i>
        </>
      ),
    },
    {
      tag: 'Schrödinger',
      math: (
        <>
          <i>iħ</i> ∂<i>ψ</i>/∂<i>t</i> = <i>Ĥψ</i>
        </>
      ),
    },
    {
      tag: 'Gibbs',
      math: (
        <>
          Δ<i>G</i> = Δ<i>H</i> − <i>T</i>Δ<i>S</i>
        </>
      ),
    },
    {
      tag: 'Eigenvalues',
      math: (
        <>
          det(<b>A</b> − <i>λ</i>
          <b>I</b>) = 0
        </>
      ),
    },
    {
      tag: 'Hardy–Weinberg',
      math: (
        <>
          <i>p</i>
          <sup>2</sup> + 2<i>pq</i> + <i>q</i>
          <sup>2</sup> = 1
        </>
      ),
    },
    {
      tag: 'Arrhenius',
      math: (
        <>
          <i>k</i> = <i>Ae</i>
          <sup>
            −<i>E</i>
            <sub>a</sub>/<i>RT</i>
          </sup>
        </>
      ),
    },
    {
      tag: 'Lorentz',
      math: (
        <>
          <b>F</b> = <i>q</i>(<b>E</b> + <b>v</b> × <b>B</b>)
        </>
      ),
    },
    {
      tag: 'Harmonic oscillator',
      math: (
        <>
          d<sup>2</sup>
          <i>x</i>/d<i>t</i>
          <sup>2</sup> + <i>ω</i>
          <sup>2</sup>
          <i>x</i> = 0
        </>
      ),
    },
    {
      tag: 'Taylor',
      math: (
        <>
          <i>e</i>
          <sup>
            <i>x</i>
          </sup>{' '}
          = Σ
          <sub>
            <i>n</i>=0
          </sub>
          <sup>∞</sup> <i>x</i>
          <sup>
            <i>n</i>
          </sup>
          /<i>n</i>!
        </>
      ),
    },
  ],

  // Energy and information, for the research page.
  energy: [
    {
      tag: 'Wind power',
      math: (
        <>
          <i>P</i> = ½ <i>ρAv</i>
          <sup>3</sup>
        </>
      ),
    },
    {
      tag: 'Betz limit',
      math: (
        <>
          <i>C</i>
          <sub>p</sub> ≤ 16/27
        </>
      ),
    },
    {
      tag: 'Carnot',
      math: (
        <>
          <i>η</i> ≤ 1 − <i>T</i>
          <sub>c</sub>/<i>T</i>
          <sub>h</sub>
        </>
      ),
    },
    {
      tag: 'Photon',
      math: (
        <>
          <i>E</i> = <i>hν</i>
        </>
      ),
    },
    {
      tag: 'Electric power',
      math: (
        <>
          <i>P</i> = <i>IV</i>
        </>
      ),
    },
    {
      tag: 'First law',
      math: (
        <>
          Δ<i>U</i> = <i>Q</i> − <i>W</i>
        </>
      ),
    },
    {
      tag: 'Energy',
      math: <>1 kWh = 3.6 MJ</>,
    },
    {
      tag: 'Stefan–Boltzmann',
      math: (
        <>
          <i>j</i> = <i>σT</i>
          <sup>4</sup>
        </>
      ),
    },
    {
      tag: 'Shannon',
      math: (
        <>
          <i>H</i> = −Σ <i>p</i>
          <sub>
            <i>i</i>
          </sub>{' '}
          log<sub>2</sub> <i>p</i>
          <sub>
            <i>i</i>
          </sub>
        </>
      ),
    },
  ],

  // Waves and signals, for the contact page.
  signal: [
    {
      tag: 'Wave speed',
      math: (
        <>
          <i>v</i> = <i>fλ</i>
        </>
      ),
    },
    {
      tag: 'Travelling wave',
      math: (
        <>
          <i>y</i> = <i>A</i> sin(<i>kx</i> − <i>ωt</i>)
        </>
      ),
    },
    {
      tag: 'Frequency',
      math: (
        <>
          <i>f</i> = 1/<i>T</i>
        </>
      ),
    },
    {
      tag: 'Shannon–Hartley',
      math: (
        <>
          <i>C</i> = <i>B</i> log<sub>2</sub>(1 + <i>S</i>/<i>N</i>)
        </>
      ),
    },
    {
      tag: 'Photon',
      math: (
        <>
          <i>E</i> = <i>hf</i>
        </>
      ),
    },
    {
      tag: 'Euler',
      math: (
        <>
          <i>e</i>
          <sup>
            <i>iθ</i>
          </sup>{' '}
          = cos <i>θ</i> + <i>i</i> sin <i>θ</i>
        </>
      ),
    },
    {
      tag: 'Angular frequency',
      math: (
        <>
          <i>ω</i> = 2π<i>f</i>
        </>
      ),
    },
    {
      tag: 'Speed of light',
      math: (
        <>
          <i>c</i> = 299 792 458 m/s
        </>
      ),
    },
  ],

  // Zeros, limits and uncertainty, for the page that is not there.
  lost: [
    {
      tag: 'Heisenberg',
      math: (
        <>
          Δ<i>x</i> Δ<i>p</i> ≥ <i>ħ</i>/2
        </>
      ),
    },
    {
      tag: 'Empty set',
      math: <>|∅| = 0</>,
    },
    {
      tag: 'Limit',
      math: (
        <>
          lim
          <sub>
            <i>x</i>→∞
          </sub>{' '}
          1/<i>x</i> = 0
        </>
      ),
    },
    {
      tag: 'No magnetic monopoles',
      math: (
        <>
          ∇ · <b>B</b> = 0
        </>
      ),
    },
    {
      tag: 'Factorial',
      math: <>0! = 1</>,
    },
    {
      tag: 'Absolute zero',
      math: <>0 K = −273.15 °C</>,
    },
    {
      tag: 'Logarithm',
      math: <>ln 1 = 0</>,
    },
    {
      tag: 'Euler',
      math: (
        <>
          <i>e</i>
          <sup>
            <i>iπ</i>
          </sup>{' '}
          + 1 = 0
        </>
      ),
    },
  ],
} satisfies Record<string, Equation[]>

export type EquationTopic = keyof typeof EQUATIONS

/* Enough copies of the row to fill the widest screens while it loops. */
const COPIES = [0, 1, 2]
/* Seconds each equation takes to cross: the strip is slow enough to read in passing. */
const SECONDS_PER_EQUATION = 8

/**
 * A strip of equations that drifts slowly between two sections, like a line copied across the
 * top of a notebook page. Decoration only: hidden from assistive technology, never focusable,
 * clipped so it cannot make the page scroll sideways. Visitors who ask for reduced motion get
 * a still row (sections.css).
 */
export function EquationBand({ topic = 'classic' }: { topic?: EquationTopic }) {
  const equations: Equation[] = EQUATIONS[topic]
  const style = { '--eq-time': `${equations.length * SECONDS_PER_EQUATION}s` } as CSSProperties
  // The strip rests while it is out of sight, once the browser has said where it is.
  const [band, onScreen] = useOnScreen<HTMLDivElement>()
  const hydrated = useHydrated()

  return (
    <div
      ref={band}
      className="eq-band"
      data-off={hydrated && !onScreen ? '' : undefined}
      aria-hidden="true"
    >
      <div className="eq-shift">
        <div className="eq-track" style={style}>
          {COPIES.map((copy) => (
            <div className="eq-group" key={copy}>
              {equations.map((equation) => (
                <span className="eq" key={equation.tag}>
                  <span className="eq-math">{equation.math}</span>
                  <span className="eq-tag">{equation.tag}</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
