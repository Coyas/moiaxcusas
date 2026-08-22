import { formatPrice } from '../../lib/utils'
import type { TopProduct } from '../../lib/types'

export default function TopProductsBarChart({ data }: { data: TopProduct[] }) {
  if (data.length === 0) {
    return <div className="py-12 text-center text-sm text-gray-400">Sem vendas no período</div>
  }

  const max = Math.max(...data.map(d => d.revenue), 1)

  return (
    <ul className="space-y-4">
      {data.map(product => (
        <li key={product.productId}>
          <div className="flex items-baseline justify-between mb-1 gap-3">
            <span className="text-sm font-medium text-gray-900 truncate">{product.productName}</span>
            <span className="text-xs text-gray-400 shrink-0">{product.unitsSold} vendido{product.unitsSold !== 1 ? 's' : ''}</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-indigo-600 rounded-full"
                style={{ width: `${(product.revenue / max) * 100}%` }}
              />
            </div>
            <span className="text-sm font-semibold text-gray-900 shrink-0 w-20 text-right">{formatPrice(product.revenue)}</span>
          </div>
        </li>
      ))}
    </ul>
  )
}
