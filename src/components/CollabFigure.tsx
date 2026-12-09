import type { CSSProperties } from 'react'
import { Factory, Microscope, Plus, University, type LucideIcon } from 'lucide-react'
import { useEnter } from '../hooks/useEnter'
import { useOnScreen } from '../hooks/useOnScreen'

interface Partner {
  /** The words of the label, one line each; only words from the paragraph beside the figure. */
  lines: string[]
  icon: LucideIcon
  /** Where the node sits, where its label starts, and the link from the hub to the node. */
  x: number
  y: number
  label: { x: number; y: number; anchor: 'start' | 'middle' | 'end' }
  link: string
}

interface Layout {
  viewBox: string
  hub: { x: number; y: number; ring: number; rx: number; ry: number }
  node: number
  partners: Partner[]
  /** The open node: the partners still to come. */
  open: { x: number; y: number; link: string }
  /** A ruler under the drawing, as on a plate in a notebook (wide screens only). */
  ruler?: { x1: number; x2: number; y: number }
}

/** A ruler's hairline and ticks: a short one every 20 units, a long one every 100. */
function rulerPath({ x1, x2, y }: { x1: number; x2: number; y: number }): string {
  let d = `M${x1} ${y}H${x2}`
  for (let x = x1; x <= x2; x += 20) d += `M${x} ${y}v${(x - x1) % 100 === 0 ? 8 : 4}`
  return d
}

const research = { lines: ['Research institutions'], icon: Microscope }
const universities = { lines: ['Universities'], icon: University }
const industry = { lines: ['Industry partners'], icon: Factory }

/* Wide screens: the hub in the middle, the partners branching out to both sides. */
const WIDE: Layout = {
  viewBox: '40 20 1040 300',
  hub: { x: 560, y: 160, ring: 66, rx: 48, ry: 18 },
  node: 30,
  partners: [
    {
      ...research,
      x: 330,
      y: 84,
      label: { x: 284, y: 89, anchor: 'end' },
      link: 'M494 160C436 160 420 84 360 84',
    },
    {
      ...universities,
      x: 330,
      y: 236,
      label: { x: 284, y: 241, anchor: 'end' },
      link: 'M494 160C436 160 420 236 360 236',
    },
    {
      ...industry,
      x: 790,
      y: 84,
      label: { x: 836, y: 89, anchor: 'start' },
      link: 'M626 160C684 160 700 84 760 84',
    },
  ],
  open: { x: 790, y: 236, link: 'M626 160C684 160 700 236 760 236' },
  ruler: { x1: 100, x2: 1020, y: 304 },
}

/* Phones: the hub in the middle, one partner in each corner, labels above and below. */
const TALL: Layout = {
  viewBox: '0 24 360 404',
  hub: { x: 180, y: 220, ring: 50, rx: 34, ry: 13 },
  node: 24,
  partners: [
    {
      lines: ['Research', 'institutions'],
      icon: research.icon,
      x: 72,
      y: 104,
      label: { x: 72, y: 50, anchor: 'middle' },
      link: 'M145 185C110 185 72 165 72 128',
    },
    {
      ...universities,
      x: 288,
      y: 104,
      label: { x: 288, y: 66, anchor: 'middle' },
      link: 'M215 185C250 185 288 165 288 128',
    },
    {
      lines: ['Industry', 'partners'],
      icon: industry.icon,
      x: 72,
      y: 336,
      label: { x: 72, y: 384, anchor: 'middle' },
      link: 'M145 255C110 255 72 275 72 312',
    },
  ],
  open: { x: 288, y: 336, link: 'M215 255C250 255 288 275 288 312' },
}

/** The order things appear in when the figure draws itself, in seconds. */
const delay = (seconds: number) => ({ '--d': `${seconds}s` }) as CSSProperties

function Drawing({ layout, className }: { layout: Layout; className: string }) {
  const { hub, node, partners, open, ruler } = layout
  const iconSize = node * 0.85
  return (
    <svg
      viewBox={layout.viewBox}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.25"
      strokeLinecap="round"
      strokeLinejoin="round"
      focusable="false"
      className={`collab-svg ${className}`}
    >
      {ruler && <path d={rulerPath(ruler)} className="collab-ruler collab-fade" />}
      {/* The hub: the atom of the GCG mark inside a dial. */}
      <circle
        cx={hub.x}
        cy={hub.y}
        r={hub.ring}
        className="collab-dial collab-fade"
        strokeDasharray="1 6"
      />
      <g className="collab-atom collab-fade" style={delay(0.1)}>
        {[0, 60, 120].map((angle) => (
          <ellipse
            key={angle}
            cx={hub.x}
            cy={hub.y}
            rx={hub.rx}
            ry={hub.ry}
            transform={`rotate(${angle} ${hub.x} ${hub.y})`}
          />
        ))}
      </g>
      <circle cx={hub.x} cy={hub.y} r="4.5" className="collab-nucleus collab-fade" stroke="none" />

      {/* The links, each with a spark of gold that travels along it now and then. */}
      {partners.map((partner, index) => (
        <g key={partner.lines.join(' ')}>
          <path
            d={partner.link}
            pathLength={1}
            className="collab-link collab-draw"
            style={delay(0.2 + index * 0.12)}
          />
          <path
            d={partner.link}
            pathLength={100}
            className="collab-pulse"
            style={{ '--pd': `${index * 3}s` } as CSSProperties}
          />
        </g>
      ))}
      <path
        d={open.link}
        className="collab-link collab-link--open collab-fade"
        strokeDasharray="2 6"
        style={delay(0.6)}
      />

      {/* The partners. */}
      {partners.map((partner, index) => (
        <g key={partner.lines.join(' ')}>
          <circle
            cx={partner.x}
            cy={partner.y}
            r={node}
            pathLength={1}
            className="collab-node collab-draw"
            style={delay(0.55 + index * 0.12)}
          />
          <partner.icon
            x={partner.x - iconSize / 2}
            y={partner.y - iconSize / 2}
            width={iconSize}
            height={iconSize}
            strokeWidth={1.5}
            absoluteStrokeWidth
            className="collab-icon collab-fade"
            style={delay(0.8 + index * 0.12)}
          />
          <text
            x={partner.label.x}
            y={partner.label.y}
            textAnchor={partner.label.anchor}
            className="collab-label collab-fade"
            stroke="none"
            style={delay(0.9 + index * 0.12)}
          >
            {partner.lines.map((line, lineIndex) => (
              <tspan key={line} x={partner.label.x} dy={lineIndex === 0 ? 0 : '1.3em'}>
                {line}
              </tspan>
            ))}
          </text>
        </g>
      ))}
      <g className="collab-fade" style={delay(1)}>
        <circle cx={open.x} cy={open.y} r={node} className="collab-node" strokeDasharray="2 5" />
        <Plus
          x={open.x - iconSize / 2.4}
          y={open.y - iconSize / 2.4}
          width={iconSize / 1.2}
          height={iconSize / 1.2}
          strokeWidth={1.5}
          absoluteStrokeWidth
          className="collab-plus"
        />
      </g>
    </svg>
  )
}

/**
 * The research page's collaboration, as a figure in the lab notebook: GCG at the centre,
 * linked to the three kinds of partner the paragraph names, and one open link for the new
 * partners it welcomes. It draws itself when it scrolls into view, then a spark of gold now
 * and then runs along a link while the figure is on screen (pages.css). Decoration only: the
 * paragraph says it all, so the figure is hidden from assistive technology.
 */
export function CollabFigure() {
  const enter = useEnter<HTMLDivElement>(2200)
  const [screenRef, onScreen] = useOnScreen<HTMLDivElement>('0px')

  return (
    <div aria-hidden="true" className="collab-fig" {...enter}>
      <div ref={screenRef} className="collab-plate" data-live={onScreen ? '' : undefined}>
        <Drawing layout={WIDE} className="collab-svg--wide" />
        <Drawing layout={TALL} className="collab-svg--tall" />
      </div>
      <p className="collab-caption">
        <span className="collab-caption-rule" />
        <span>Fig. 07 — The right minds together</span>
      </p>
    </div>
  )
}
