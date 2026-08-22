'use client'

import { useState } from 'react'
import { formatPrice, formatDate } from '../../lib/utils'
import type { DailyRevenuePoint } from '../../lib/types'

const WIDTH = 640
const HEIGHT = 220
const PAD_LEFT = 8
const PAD_RIGHT = 8
const PAD_TOP = 16
const PAD_BOTTOM = 28

export default function RevenueChart({ data }: { data: DailyRevenuePoint[] }) {
  const [hoverIndex, setHoverIndex] = useState<number | null>(null)

  if (data.length === 0) {
    return <div className="h-56 flex items-center justify-center text-sm text-gray-400">Sem dados no período</div>
  }

  const maxRevenue = Math.max(...data.map(d => d.revenue), 1)
  const innerWidth = WIDTH - PAD_LEFT - PAD_RIGHT
  const innerHeight = HEIGHT - PAD_TOP - PAD_BOTTOM

  const points = data.map((d, i) => {
    const x = PAD_LEFT + (data.length === 1 ? innerWidth / 2 : (i / (data.length - 1)) * innerWidth)
    const y = PAD_TOP + innerHeight - (d.revenue / maxRevenue) * innerHeight
    return { x, y, ...d }
  })

  const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ')
  const areaPath = `${linePath} L ${points[points.length - 1].x} ${PAD_TOP + innerHeight} L ${points[0].x} ${PAD_TOP + innerHeight} Z`

  // sparse x-axis labels: first, middle, last (avoid clutter)
  const labelIndexes = new Set([0, Math.floor((data.length - 1) / 2), data.length - 1])
  const hovered = hoverIndex != null ? points[hoverIndex] : null

  return (
    <div className="relative">
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        className="w-full h-56"
        onMouseLeave={() => setHoverIndex(null)}
      >
        <defs>
          <linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#4f46e5" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#4f46e5" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* gridline baseline */}
        <line x1={PAD_LEFT} y1={PAD_TOP + innerHeight} x2={WIDTH - PAD_RIGHT} y2={PAD_TOP + innerHeight} stroke="#e5e7eb" strokeWidth={1} />

        <path d={areaPath} fill="url(#revenueFill)" />
        <path d={linePath} fill="none" stroke="#4f46e5" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />

        {points.map((p, i) => (
          <g key={i}>
            <rect
              x={p.x - innerWidth / data.length / 2}
              y={PAD_TOP}
              width={innerWidth / data.length}
              height={innerHeight}
              fill="transparent"
              onMouseEnter={() => setHoverIndex(i)}
            />
            {hoverIndex === i && (
              <>
                <line x1={p.x} y1={PAD_TOP} x2={p.x} y2={PAD_TOP + innerHeight} stroke="#c7d2fe" strokeWidth={1} />
                <circle cx={p.x} cy={p.y} r={4} fill="#4f46e5" stroke="white" strokeWidth={2} />
              </>
            )}
            {labelIndexes.has(i) && (
              <text x={p.x} y={HEIGHT - 8} fontSize={11} fill="#9ca3af" textAnchor={i === 0 ? 'start' : i === data.length - 1 ? 'end' : 'middle'}>
                {formatDate(p.day).replace(/ de \d{4}/, '')}
              </text>
            )}
          </g>
        ))}
      </svg>

      {hovered && (
        <div
          className="absolute pointer-events-none bg-gray-900 text-white text-xs rounded-lg px-3 py-2 shadow-lg -translate-x-1/2 -translate-y-full"
          style={{ left: `${(hovered.x / WIDTH) * 100}%`, top: `${(hovered.y / HEIGHT) * 100}%` }}
        >
          <div className="font-semibold">{formatPrice(hovered.revenue)}</div>
          <div className="text-gray-300">{formatDate(hovered.day)} · {hovered.orderCount} encomenda{hovered.orderCount !== 1 ? 's' : ''}</div>
        </div>
      )}
    </div>
  )
}
