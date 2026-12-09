// The shapes of the hero drawings, as plain numbers. Both versions of a drawing are made from
// these: the still one written into the page's HTML (Still.tsx) and the moving one painted on
// a canvas (one file per scene), so the first moving frame lands exactly on the still one.
//
// Everything is drawn on a square "stage" 600 units wide, x to the right, y down. Depth (z)
// grows towards the viewer.

/** The kinds of drawing a page can ask for. */
export type SceneName = 'atom' | 'wave' | 'solid' | 'helix' | 'field' | 'signal' | 'lost' | 'orbits'

export const STAGE = 600
export const MID = STAGE / 2
export const TAU = Math.PI * 2

/** A rotation as nine numbers (rows of a 3×3 matrix). */
export type Matrix = number[]

/** Turn about z, then y, then x (radians). */
export function rotation(ax: number, ay: number, az: number, out: Matrix = []): Matrix {
  const cx = Math.cos(ax)
  const sx = Math.sin(ax)
  const cy = Math.cos(ay)
  const sy = Math.sin(ay)
  const cz = Math.cos(az)
  const sz = Math.sin(az)
  out[0] = cy * cz
  out[1] = -cy * sz
  out[2] = sy
  out[3] = cx * sz + sx * sy * cz
  out[4] = cx * cz - sx * sy * sz
  out[5] = -sx * cy
  out[6] = sx * sz - cx * sy * cz
  out[7] = sx * cz + cx * sy * sz
  out[8] = cx * cy
  return out
}

/**
 * Rotate a point about the origin and project it with perspective around (cx, cy).
 * Writes [x, y, depth, scale] into `out`; `focal` is the distance of the eye.
 */
export function project(
  m: Matrix,
  x: number,
  y: number,
  z: number,
  focal: number,
  out: number[],
  cx = MID,
  cy = MID,
): void {
  const depth = m[6] * x + m[7] * y + m[8] * z
  const scale = focal / (focal - depth)
  out[0] = cx + (m[0] * x + m[1] * y + m[2] * z) * scale
  out[1] = cy + (m[3] * x + m[4] * y + m[5] * z) * scale
  out[2] = depth
  out[3] = scale
}

// --- Atom ---------------------------------------------------------------------------------

/** Distance of the eye from the atom. */
export const ATOM_FOCAL = 1500
/** How far each orbit's plane leans away from the screen. */
const ATOM_LEAN = 1.17
const LEAN_COS = Math.cos(ATOM_LEAN)
const LEAN_SIN = Math.sin(ATOM_LEAN)

/**
 * The three orbits of the GCG mark. An electron further out takes longer to go round, as in
 * Bohr's atom: the period grows with radius^1.5.
 */
export const ATOM_ORBITS = [
  { radius: 228, turn: -0.49, start: 0.35 },
  { radius: 213, turn: 0.56, start: 2.6 },
  { radius: 199, turn: 1.6, start: 4.4 },
].map((orbit) => ({
  ...orbit,
  cos: Math.cos(orbit.turn),
  sin: Math.sin(orbit.turn),
  /** Radians per second. */
  speed: TAU / (15 * Math.pow(orbit.radius / 228, 1.5)),
}))

/** A point of orbit `k` at angle `theta`, drawn at `scale` times its radius. */
export function atomPoint(
  k: number,
  theta: number,
  scale: number,
  m: Matrix,
  out: number[],
  cx = MID,
  cy = MID,
): void {
  const orbit = ATOM_ORBITS[k]
  const radius = orbit.radius * scale
  const x = radius * Math.cos(theta)
  const flat = radius * Math.sin(theta)
  const y = flat * LEAN_COS
  project(
    m,
    x * orbit.cos - y * orbit.sin,
    x * orbit.sin + y * orbit.cos,
    flat * LEAN_SIN,
    ATOM_FOCAL,
    out,
    cx,
    cy,
  )
}

// --- 404: the atom that lost an electron ---------------------------------------------------

export const LOST = {
  /** Centre of the atom on the stage. */
  cx: 352,
  cy: 318,
  /** Its orbits are drawn at this fraction of the home page atom. */
  scale: 0.8,
  /** The orbit whose electron left. */
  empty: 2,
  /** Where the stray electron hovers. */
  homeX: 92,
  homeY: 268,
}

// --- Waves --------------------------------------------------------------------------------

export const WAVE = {
  amplitude: 30,
  /** Wave numbers (radians per unit): wavelengths of 150 and 184 units. */
  k1: TAU / 150,
  k2: TAU / 184,
  /** Radians per second. */
  w1: 0.84,
  w2: 0.6,
  /** Baselines of the two waves and of their sum. */
  rows: [158, 258, 410],
  from: 24,
  to: 576,
  step: 8,
}

/** Height of wave 1 or 2 at `x` and time `t`; `k` is its wave number. */
export function wave(x: number, t: number, k: number, w: number): number {
  return WAVE.amplitude * Math.sin(k * (x - MID) - w * t)
}

// --- Polyhedra ----------------------------------------------------------------------------

export interface Wireframe {
  points: number[][]
  edges: number[][]
}

let solids: { outer: Wireframe; inner: Wireframe } | undefined

export const SOLID = {
  focal: 820,
  outer: 205,
  inner: 104,
  /** Resting attitude (radians about x, y, z). */
  rest: [0.42, 0.5, 0.12],
}

/**
 * An icosahedron and, inside it, its dual: the dodecahedron whose 20 corners sit behind the
 * icosahedron's 20 faces. Built once.
 */
export function solidShapes(): { outer: Wireframe; inner: Wireframe } {
  if (solids) return solids
  const phi = (1 + Math.sqrt(5)) / 2
  const length = Math.sqrt(1 + phi * phi)
  const points: number[][] = []
  for (const a of [-1, 1]) {
    for (const b of [-phi, phi]) {
      points.push([0, a, b], [a, b, 0], [b, 0, a])
    }
  }
  const near = (i: number, j: number) => {
    const [x, y, z] = points[i].map((value, axis) => value - points[j][axis])
    return Math.abs(x * x + y * y + z * z - 4) < 1e-6
  }
  const edges: number[][] = []
  const faces: number[][] = []
  for (let i = 0; i < 12; i++) {
    for (let j = i + 1; j < 12; j++) {
      if (!near(i, j)) continue
      edges.push([i, j])
      for (let k = j + 1; k < 12; k++) {
        if (near(i, k) && near(j, k)) faces.push([i, j, k])
      }
    }
  }
  const centres = faces.map((face) => {
    const sum = [0, 1, 2].map((axis) => face.reduce((total, i) => total + points[i][axis], 0))
    const size = Math.hypot(sum[0], sum[1], sum[2])
    return sum.map((value) => (value / size) * SOLID.inner)
  })
  const dualEdges: number[][] = []
  for (let i = 0; i < 20; i++) {
    for (let j = i + 1; j < 20; j++) {
      // Two faces that share an edge share two corners.
      if (faces[i].filter((corner) => faces[j].includes(corner)).length === 2) {
        dualEdges.push([i, j])
      }
    }
  }
  solids = {
    outer: {
      points: points.map((point) => point.map((value) => (value / length) * SOLID.outer)),
      edges,
    },
    inner: { points: centres, edges: dualEdges },
  }
  return solids
}

// --- DNA ----------------------------------------------------------------------------------

export const HELIX = {
  /** As in B-DNA, one turn is 3.4 times as long as the helix is wide at its radius. */
  radius: 48,
  /** Length of one full turn along the axis. */
  pitch: 163,
  /** B-DNA has about 10.5 base pairs per turn. */
  pairsPerTurn: 10.5,
  /** The second strand trails the first by less than half a turn: major and minor groove. */
  groove: 2.25,
  /** The axis leans this far to the right of vertical. */
  lean: 0.44,
  half: 330,
}

/**
 * A point of strand 0 or 1, `s` units along the axis from the middle of the stage. Writes
 * [x, y, depth]. The helix is right-handed, like DNA: on the side facing the viewer a strand
 * climbs from left to right.
 */
export function helixPoint(
  s: number,
  strand: number,
  phase: number,
  lean: number,
  out: number[],
): void {
  const theta = phase + strand * HELIX.groove - (s / HELIX.pitch) * TAU
  const across = HELIX.radius * Math.cos(theta)
  const sin = Math.sin(lean)
  const cos = Math.cos(lean)
  out[0] = MID + s * sin + across * cos
  out[1] = MID - s * cos + across * sin
  out[2] = HELIX.radius * Math.sin(theta)
}

// --- Dipole field -------------------------------------------------------------------------

export const FIELD = {
  /** Radius of the magnetised body in the middle. */
  body: 26,
  /** The axis leans this far to the right of vertical. */
  lean: 0.35,
  /**
   * Field lines of a dipole are r = L sin²θ. Taking 1/L in equal steps gives equal flux
   * between neighbouring lines, so they crowd together where the field is strong.
   */
  lines: [1, 2, 3, 4, 5, 6, 7].map((n) => 640 / n),
  steps: 30,
}

/** First angle (from the axis) at which the line of size `L` is outside the body. */
export function fieldStart(L: number): number {
  return Math.asin(Math.sqrt(FIELD.body / L))
}

/** A point of the field line of size `L`, on side +1 or -1 of the axis. Writes [x, y]. */
export function fieldPoint(
  L: number,
  theta: number,
  side: number,
  lean: number,
  out: number[],
): void {
  const sinTheta = Math.sin(theta)
  const r = L * sinTheta * sinTheta
  const along = r * Math.cos(theta)
  const across = r * sinTheta * side
  const sin = Math.sin(lean)
  const cos = Math.cos(lean)
  out[0] = MID + along * sin + across * cos
  out[1] = MID - along * cos + across * sin
}

// --- Wavefronts ---------------------------------------------------------------------------

/** Number of wavefronts drawn around each source. */
export const SIGNAL_RINGS = 9

export const SIGNAL = {
  /** Two sources in step with each other. */
  sources: [
    [248, 318],
    [352, 282],
  ],
  wavelength: 46,
  /** Seconds between two wavefronts. */
  period: 3.4,
  /** How far the newest wavefront has come when the drawing starts, in wavelengths. */
  start: 0.4,
  reach: 400,
}

/** How strongly a wavefront of radius `r` is drawn: it thins out as it spreads. */
export function ringStrength(r: number): number {
  const fade = 1 - r / SIGNAL.reach
  if (fade <= 0) return 0
  return Math.min(1, r / 14) * fade * Math.sqrt(fade)
}

/**
 * Every point where a wavefront of the first source crosses one of the second (source 2 at
 * x2, y2; `radii` are the wavefronts, the same around both). Calls `each` with the point and
 * how strongly to draw it.
 */
export function signalCrossings(
  x2: number,
  y2: number,
  radii: ArrayLike<number>,
  each: (x: number, y: number, strength: number) => void,
): void {
  const [x1, y1] = SIGNAL.sources[0]
  const dx = x2 - x1
  const dy = y2 - y1
  const d = Math.hypot(dx, dy)
  for (let i = 0; i < radii.length; i++) {
    for (let j = 0; j < radii.length; j++) {
      const r1 = radii[i]
      const r2 = radii[j]
      // Two circles cross only if neither is inside the other and they are not too far apart.
      if (Math.abs(r1 - r2) >= d || r1 + r2 <= d) continue
      const along = (r1 * r1 - r2 * r2 + d * d) / (2 * d)
      const across = Math.sqrt(Math.max(0, r1 * r1 - along * along))
      const strength = Math.min(ringStrength(r1), ringStrength(r2))
      const x = x1 + (dx * along) / d
      const y = y1 + (dy * along) / d
      each(x - (dy * across) / d, y + (dx * across) / d, strength)
      each(x + (dy * across) / d, y - (dx * across) / d, strength)
    }
  }
}
