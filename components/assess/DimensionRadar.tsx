import type { DimensionScores, DimensionCode } from '@/lib/types'

interface Props {
  dimensions: DimensionScores
  size?: number
  className?: string
}

const DIMENSION_LABELS: Record<DimensionCode, string> = {
  LA: 'Loss Aversion',
  VT: 'Volatility',
  TH: 'Time Horizon',
  RS: 'Risk Seeking',
  CO: 'Control',
  IT: 'Intuition',
  FE: 'Financial Exp.',
  SI: 'Social Influence',
}

const AXES: DimensionCode[] = ['LA', 'VT', 'TH', 'RS', 'CO', 'IT', 'FE', 'SI']

function polarToCartesian(
  cx: number,
  cy: number,
  r: number,
  angleIndex: number,
  total: number,
): { x: number; y: number } {
  // Start at top (-90 deg), go clockwise
  const angle = (Math.PI * 2 * angleIndex) / total - Math.PI / 2
  return {
    x: cx + r * Math.cos(angle),
    y: cy + r * Math.sin(angle),
  }
}

export default function DimensionRadar({ dimensions, size = 300, className }: Props) {
  const cx = size / 2
  const cy = size / 2
  // Reserve space for labels around the outside
  const labelMargin = 38
  const maxR = cx - labelMargin
  const gridLevels = [20, 40, 60, 80, 100]
  const total = AXES.length

  // Build data polygon points
  const dataPoints = AXES.map((dim, i) => {
    const value = Math.min(100, Math.max(0, dimensions[dim]))
    const r = (value / 100) * maxR
    return polarToCartesian(cx, cy, r, i, total)
  })

  const dataPolygon = dataPoints.map((p) => `${p.x},${p.y}`).join(' ')

  // Build grid polygons
  const gridPolygons = gridLevels.map((level) => {
    const r = (level / 100) * maxR
    const pts = AXES.map((_, i) => polarToCartesian(cx, cy, r, i, total))
    return pts.map((p) => `${p.x},${p.y}`).join(' ')
  })

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      className={className}
      aria-label="Dimension radar chart"
    >
      {/* Grid polygons */}
      {gridPolygons.map((pts, li) => (
        <polygon
          key={li}
          points={pts}
          fill="none"
          stroke="#E8E0D0"
          strokeWidth={1}
        />
      ))}

      {/* Axis spokes */}
      {AXES.map((_, i) => {
        const outer = polarToCartesian(cx, cy, maxR, i, total)
        return (
          <line
            key={i}
            x1={cx}
            y1={cy}
            x2={outer.x}
            y2={outer.y}
            stroke="#E8E0D0"
            strokeWidth={1}
          />
        )
      })}

      {/* Data polygon (filled) */}
      <polygon
        points={dataPolygon}
        fill="#0D7377"
        fillOpacity={0.18}
        stroke="#0D7377"
        strokeWidth={1.75}
        strokeLinejoin="round"
      />

      {/* Data point dots */}
      {dataPoints.map((p, i) => (
        <circle
          key={i}
          cx={p.x}
          cy={p.y}
          r={3.5}
          fill="#0D7377"
          stroke="#fff"
          strokeWidth={1.5}
        />
      ))}

      {/* Axis labels */}
      {AXES.map((dim, i) => {
        const labelR = maxR + labelMargin * 0.72
        const pos = polarToCartesian(cx, cy, labelR, i, total)
        // Align text based on quadrant
        const angle = (360 * i) / total - 90
        let textAnchor: 'start' | 'middle' | 'end' = 'middle'
        if (angle > 10 && angle < 170) textAnchor = 'start'
        else if (angle > 190 && angle < 350) textAnchor = 'end'

        return (
          <text
            key={dim}
            x={pos.x}
            y={pos.y}
            textAnchor={textAnchor}
            dominantBaseline="middle"
            fontSize={size < 250 ? 8.5 : 10}
            fill="#1B2A4A"
            fontFamily="var(--font-dm-sans), system-ui, sans-serif"
            fontWeight={500}
            opacity={0.75}
          >
            {DIMENSION_LABELS[dim]}
          </text>
        )
      })}

      {/* Center dot */}
      <circle cx={cx} cy={cy} r={2} fill="#E8E0D0" />
    </svg>
  )
}
