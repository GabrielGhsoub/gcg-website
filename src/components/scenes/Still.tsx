// The still version of each hero drawing: a light SVG written into the page's HTML, so there
// is something to see at first paint. It is also what phones, tablets and visitors who ask for
// reduced motion keep. Each one is the first frame of its moving version (same numbers, from
// geometry.ts).
import type { ReactNode } from 'react'
import {
  ATOM_ORBITS,
  atomPoint,
  FIELD,
  fieldPoint,
  fieldStart,
  HELIX,
  helixPoint,
  LOST,
  MID,
  project,
  ringStrength,
  rotation,
  SIGNAL,
  SIGNAL_RINGS,
  signalCrossings,
  SOLID,
  solidShapes,
  STAGE,
  TAU,
  WAVE,
  wave,
  type SceneName,
  type Wireframe,
} from './geometry'

const FLAT = rotation(0, 0, 0)
const GLOW = 'url(#scene-glow)'

/** One decimal is plenty for a drawing, and keeps the HTML short. */
const n = (value: number) => Math.round(value * 10) / 10
const at = (point: number[]) => `${n(point[0])} ${n(point[1])}`

function Orbit({
  k,
  scale = 1,
  cx = MID,
  cy = MID,
  dashes,
  opacity = 0.2,
  className = 's-ink',
}: {
  k: number
  scale?: number
  cx?: number
  cy?: number
  dashes?: boolean
  opacity?: number
  className?: string
}) {
  const point = [0, 0, 0, 0]
  let d = ''
  // Dashes, as on the canvas: the ring is cut finer and one short stroke in three is drawn.
  const segments = dashes ? 180 : 72
  for (let i = 0; i <= segments; i++) {
    atomPoint(k, (i / segments) * TAU, scale, FLAT, point, cx, cy)
    d += (i === 0 || (dashes && i % 3 !== 1) ? 'M' : 'L') + at(point)
  }
  return <path className={className} d={d} opacity={opacity} />
}

function Electron({
  k,
  scale = 1,
  cx = MID,
  cy = MID,
}: {
  k: number
  scale?: number
  cx?: number
  cy?: number
}) {
  const point = [0, 0, 0, 0]
  const theta = ATOM_ORBITS[k].start
  let trail = ''
  for (let i = 0; i <= 10; i++) {
    atomPoint(k, theta - (0.95 * i) / 10, scale, FLAT, point, cx, cy)
    trail += (i ? 'L' : 'M') + at(point)
  }
  atomPoint(k, theta, scale, FLAT, point, cx, cy)
  return (
    <>
      <path className="s-gold" d={trail} opacity="0.22" />
      <circle cx={n(point[0])} cy={n(point[1])} r={n(17 * point[3])} fill={GLOW} opacity="0.42" />
      <circle className="s-gold-fill" cx={n(point[0])} cy={n(point[1])} r={n(4.6 * point[3])} />
    </>
  )
}

function Atom() {
  return (
    <>
      {[0, 1, 2].map((k) => (
        <Orbit key={k} k={k} opacity={0.25} />
      ))}
      <circle cx={MID} cy={MID} r="44" fill={GLOW} opacity="0.5" />
      <circle className="s-ink" cx={MID} cy={MID} r="15" opacity="0.22" />
      <circle className="s-gold-fill" cx={MID} cy={MID} r="7" />
      {[0, 1, 2].map((k) => (
        <Electron key={k} k={k} />
      ))}
    </>
  )
}

function Orbits() {
  return (
    <>
      {[0, 1, 2].map((k) => (
        <Orbit key={k} k={k} />
      ))}
      <circle className="s-ink-fill" cx={MID} cy={MID} r="4" opacity="0.3" />
      <Electron k={0} />
      <Electron k={1} />
    </>
  )
}

// The cloud of the stray electron, frozen: offsets from its middle.
const CLOUD = [
  [-21, -6],
  [-12, 14],
  [-9, -17],
  [-4, 3],
  [2, -8],
  [5, 19],
  [9, -1],
  [13, -15],
  [16, 9],
  [24, -3],
  [-17, 22],
  [-27, 9],
]

function Lost() {
  const { cx, cy, scale, empty } = LOST
  const filled = [0, 1, 2].filter((k) => k !== empty)
  return (
    <>
      {filled.map((k) => (
        <Orbit key={k} k={k} scale={scale} cx={cx} cy={cy} />
      ))}
      <circle cx={cx} cy={cy} r="34" fill={GLOW} opacity="0.45" />
      <circle className="s-gold-fill" cx={cx} cy={cy} r="5.5" />
      {filled.map((k) => (
        <Electron key={k} k={k} scale={scale} cx={cx} cy={cy} />
      ))}
      {/* Until the visitor finds the electron: a dashed orbit and a cloud beside the atom. */}
      <g className="lost-away">
        <Orbit k={empty} scale={scale} cx={cx} cy={cy} dashes opacity={0.34} />
        <circle cx={LOST.homeX} cy={LOST.homeY} r="32" fill={GLOW} opacity="0.38" />
        {CLOUD.map(([x, y]) => (
          <circle
            key={`${x} ${y}`}
            className="s-gold-fill"
            cx={LOST.homeX + x}
            cy={LOST.homeY + y}
            r="2"
            opacity="0.7"
          />
        ))}
      </g>
      <g className="lost-back">
        <Orbit k={empty} scale={scale} cx={cx} cy={cy} />
        <Electron k={empty} scale={scale} cx={cx} cy={cy} />
      </g>
    </>
  )
}

function Wave() {
  const one = (x: number) => wave(x, 0, WAVE.k1, WAVE.w1)
  const two = (x: number) => wave(x, 0, WAVE.k2, WAVE.w2)
  const beat = (x: number) => 2 * WAVE.amplitude * Math.cos(((WAVE.k1 - WAVE.k2) * (x - MID)) / 2)
  const trace = (row: number, height: (x: number) => number) => {
    let d = ''
    for (let x = WAVE.from; x <= WAVE.to; x += WAVE.step) {
      d += `${x === WAVE.from ? 'M' : 'L'}${x} ${n(WAVE.rows[row] - height(x))}`
    }
    return d
  }
  let axes = ''
  for (const row of WAVE.rows) {
    axes += `M${WAVE.from} ${row}H${WAVE.to}`
    for (let x = MID - 225; x <= MID + 225; x += 75) axes += `M${x} ${row - 3}v6`
  }
  const probe = MID + 96
  const plus = (WAVE.rows[0] + WAVE.rows[1]) / 2
  const equals = (WAVE.rows[1] + WAVE.rows[2]) / 2 - 16
  const sum = one(probe) + two(probe)
  return (
    <>
      <path className="s-ink s-thin" d={axes} opacity="0.1" />
      <path
        className="s-ink s-thin s-dashed"
        d={trace(2, beat) + trace(2, (x) => -beat(x))}
        opacity="0.13"
      />
      <path
        className="s-ink s-thin s-dashed"
        d={`M${probe} ${WAVE.rows[0] - 46}V${WAVE.rows[2] + 74}`}
        opacity="0.16"
      />
      <path className="s-ink" d={trace(0, one) + trace(1, two)} opacity="0.3" />
      <path className="s-gold s-bold" d={trace(2, (x) => one(x) + two(x))} opacity="0.9" />
      <path
        className="s-ink"
        d={`M90 ${plus}h12M96 ${plus - 6}v12M90 ${equals - 3}h12M90 ${equals + 3}h12`}
        opacity="0.3"
      />
      <circle
        className="s-ink-fill"
        cx={probe}
        cy={n(WAVE.rows[0] - one(probe))}
        r="3"
        opacity="0.55"
      />
      <circle
        className="s-ink-fill"
        cx={probe}
        cy={n(WAVE.rows[1] - two(probe))}
        r="3"
        opacity="0.55"
      />
      <circle cx={probe} cy={n(WAVE.rows[2] - sum)} r="16" fill={GLOW} opacity="0.45" />
      <circle className="s-gold-fill" cx={probe} cy={n(WAVE.rows[2] - sum)} r="4.2" />
    </>
  )
}

/** The edges of a wireframe in a few strengths, nearest strongest, and its corners as dots. */
function wireframe(
  shape: Wireframe,
  reach: number,
  far: number,
  near: number,
  ink: boolean,
): ReactNode {
  const m = rotation(SOLID.rest[0], SOLID.rest[1], SOLID.rest[2])
  const placed = shape.points.map(([x, y, z]) => {
    const point = [0, 0, 0, 0]
    project(m, x, y, z, SOLID.focal, point)
    return point
  })
  const LEVELS = 5
  const paths = Array.from({ length: LEVELS }, () => '')
  for (const [i, j] of shape.edges) {
    const front = ((placed[i][2] + placed[j][2]) / 2 / reach + 1) / 2
    const level = Math.min(LEVELS - 1, Math.floor(front * front * LEVELS))
    paths[level] += `M${at(placed[i])}L${at(placed[j])}`
  }
  return (
    <>
      {paths.map((d, level) => (
        <path
          key={level}
          className={ink ? 's-ink' : 's-gold'}
          d={d}
          opacity={n(far + ((near - far) * (level + 0.5)) / LEVELS)}
        />
      ))}
      {placed.map((point, i) => {
        const front = (point[2] / reach + 1) / 2
        return (
          <circle
            key={i}
            className={ink ? 's-ink-fill' : 's-gold-fill'}
            cx={n(point[0])}
            cy={n(point[1])}
            r={n((ink ? 3.1 : 1.9) * point[3])}
            opacity={n(ink ? 0.16 + 0.5 * front : 0.2 + 0.7 * front)}
          />
        )
      })}
    </>
  )
}

function Solid() {
  const { outer, inner } = solidShapes()
  return (
    <>
      {wireframe(inner, SOLID.inner, 0.14, 0.7, false)}
      {wireframe(outer, SOLID.outer, 0.07, 0.44, true)}
    </>
  )
}

function Helix() {
  const point = [0, 0, 0]
  const other = [0, 0, 0]
  const strand = (index: number) => {
    let d = ''
    for (let s = -HELIX.half; s <= HELIX.half; s += 10) {
      helixPoint(s, index, 0, HELIX.lean, point)
      d += (d ? 'L' : 'M') + at(point)
    }
    return d
  }
  const rung = HELIX.pitch / HELIX.pairsPerTurn
  const rungs = Math.floor(HELIX.half / rung)
  let ink = ''
  let gold = ''
  for (let i = -rungs; i <= rungs; i++) {
    helixPoint(i * rung, 0, 0, HELIX.lean, point)
    helixPoint(i * rung, 1, 0, HELIX.lean, other)
    const middle = [(point[0] + other[0]) / 2, (point[1] + other[1]) / 2]
    ink += `M${at(point)}L${at(middle)}`
    gold += `M${at(middle)}L${at(other)}`
  }
  // The helix thins out towards both ends: paint it with a gradient that runs along its axis.
  const dx = HELIX.half * Math.sin(HELIX.lean)
  const dy = HELIX.half * Math.cos(HELIX.lean)
  const fade = (id: string, colour: string) => (
    <linearGradient
      id={id}
      gradientUnits="userSpaceOnUse"
      x1={n(MID - dx)}
      y1={n(MID + dy)}
      x2={n(MID + dx)}
      y2={n(MID - dy)}
    >
      {[0, 0.2, 0.8, 1].map((offset) => (
        <stop
          key={offset}
          offset={offset}
          style={{ stopColor: `rgb(var(${colour}))` }}
          stopOpacity={offset % 1 ? 1 : 0}
        />
      ))}
    </linearGradient>
  )
  return (
    <>
      <defs>
        {fade('scene-helix-ink', '--scene-ink')}
        {fade('scene-helix-gold', '--scene-gold')}
      </defs>
      <path d={ink} stroke="url(#scene-helix-ink)" opacity="0.26" />
      <path d={gold} stroke="url(#scene-helix-gold)" opacity="0.44" />
      <path
        className="s-bold"
        d={strand(0) + strand(1)}
        stroke="url(#scene-helix-ink)"
        opacity="0.3"
      />
    </>
  )
}

function Field() {
  const point = [0, 0]
  let lines = ''
  const sparks: ReactNode[] = []
  FIELD.lines.forEach((L, index) => {
    const from = fieldStart(L)
    const span = Math.PI - 2 * from
    for (const side of [1, -1]) {
      for (let i = 0; i <= FIELD.steps; i++) {
        fieldPoint(L, from + (span * i) / FIELD.steps, side, FIELD.lean, point)
        lines += (i ? 'L' : 'M') + at(point)
      }
      // A particle on its way along the line, at a different place on each one.
      const along = ((index * 0.29 + (side > 0 ? 0.18 : 0.62)) % 0.8) + 0.1
      fieldPoint(L, from + span * along, side, FIELD.lean, point)
      if (point[0] > 0 && point[0] < STAGE && point[1] > 0 && point[1] < STAGE) {
        sparks.push(
          <circle
            key={`${L} ${side}`}
            className="s-gold-fill"
            cx={n(point[0])}
            cy={n(point[1])}
            r="2.3"
            opacity="0.95"
          />,
        )
      }
    }
  })
  const sin = Math.sin(FIELD.lean)
  const cos = Math.cos(FIELD.lean)
  return (
    <>
      <path className="s-ink" d={lines} opacity="0.2" />
      <path
        className="s-ink s-dashed"
        d={`M${n(MID - sin * 120)} ${n(MID + cos * 120)}L${n(MID + sin * 120)} ${n(MID - cos * 120)}`}
        opacity="0.14"
      />
      <circle cx={MID} cy={MID} r={n(FIELD.body * 2.3)} fill={GLOW} opacity="0.3" />
      <circle className="s-ink" cx={MID} cy={MID} r={FIELD.body} opacity="0.4" />
      <circle
        className="s-gold-fill"
        cx={n(MID + sin * FIELD.body)}
        cy={n(MID - cos * FIELD.body)}
        r="3"
        opacity="0.9"
      />
      <circle
        className="s-ink-fill"
        cx={n(MID - sin * FIELD.body)}
        cy={n(MID + cos * FIELD.body)}
        r="3"
        opacity="0.45"
      />
      {sparks}
    </>
  )
}

function Signal() {
  const radii = Array.from(
    { length: SIGNAL_RINGS },
    (_, ring) => (ring + SIGNAL.start) * SIGNAL.wavelength,
  )
  const [[x1, y1], [x2, y2]] = SIGNAL.sources
  // The crossings as dots: zero-length strokes with round ends, in three strengths.
  const dots = ['', '', '']
  signalCrossings(x2, y2, radii, (x, y, strength) => {
    if (strength > 0.04) dots[Math.min(2, Math.floor(strength * 3))] += `M${n(x)} ${n(y)}h0`
  })
  return (
    <>
      {radii.map((r) => (
        <g key={r} className="s-ink" opacity={n(0.36 * ringStrength(r) * 100) / 100}>
          <circle cx={x1} cy={y1} r={n(r)} />
          <circle cx={x2} cy={y2} r={n(r)} />
        </g>
      ))}
      {dots.map((d, level) => (
        <path
          key={level}
          className="s-gold s-dots"
          d={d}
          opacity={Math.round((85 * (level + 0.5)) / 3) / 100}
        />
      ))}
      {SIGNAL.sources.map(([x, y]) => (
        <g key={x}>
          <circle cx={x} cy={y} r="22" fill={GLOW} opacity="0.5" />
          <circle className="s-gold-fill" cx={x} cy={y} r="4" />
        </g>
      ))}
    </>
  )
}

const STILLS: Record<SceneName, () => ReactNode> = {
  atom: Atom,
  wave: Wave,
  solid: Solid,
  helix: Helix,
  field: Field,
  signal: Signal,
  lost: Lost,
  orbits: Orbits,
}

export function SceneStill({ scene }: { scene: SceneName }) {
  const Drawing = STILLS[scene]
  return (
    <svg
      className="hero-still"
      viewBox={`0 0 ${STAGE} ${STAGE}`}
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <radialGradient id="scene-glow">
          {[
            [0, 1],
            [0.35, 0.3],
            [1, 0],
          ].map(([offset, opacity]) => (
            <stop
              key={offset}
              offset={offset}
              style={{ stopColor: 'rgb(var(--scene-gold))' }}
              stopOpacity={opacity}
            />
          ))}
        </radialGradient>
      </defs>
      <Drawing />
    </svg>
  )
}
