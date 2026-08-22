import { getAnalyticsSummary } from '../../../lib/api'
import { formatPrice } from '../../../lib/utils'
import RevenueChart from '../../components/RevenueChart'
import TopProductsBarChart from '../../components/TopProductsBarChart'

export default async function AnalyticsPage({
  searchParams,
}: {
  searchParams: Promise<{ days?: string }>
}) {
  const { days: daysParam } = await searchParams
  const days = [7, 30, 90].includes(Number(daysParam)) ? Number(daysParam) : 30
  const summary = await getAnalyticsSummary(days, 8)

  const totalRevenue = summary.dailyRevenue.reduce((sum, d) => sum + d.revenue, 0)
  const totalOrders = summary.dailyRevenue.reduce((sum, d) => sum + d.orderCount, 0)
  const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0

  return (
    <div className="p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Analytics</h1>
          <p className="text-gray-500 text-sm mt-0.5">Receita, encomendas e produtos mais vendidos</p>
        </div>
        <div className="flex gap-2">
          {[7, 30, 90].map(d => (
            <a
              key={d}
              href={`/dashboard/analytics?days=${d}`}
              className={`px-3 py-1.5 text-sm font-medium rounded-lg border transition-colors ${
                days === d
                  ? 'bg-indigo-600 text-white border-indigo-600'
                  : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
              }`}
            >
              {d} dias
            </a>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
          <p className="text-sm text-gray-500">Receita no período</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{formatPrice(totalRevenue)}</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
          <p className="text-sm text-gray-500">Encomendas no período</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{totalOrders}</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
          <p className="text-sm text-gray-500">Valor médio por encomenda</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{formatPrice(avgOrderValue)}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 bg-white rounded-xl border border-gray-100 shadow-sm p-6">
          <h2 className="text-base font-semibold text-gray-900 mb-4">Receita por dia</h2>
          <RevenueChart data={summary.dailyRevenue} />
        </div>

        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
          <h2 className="text-base font-semibold text-gray-900 mb-4">Produtos mais vendidos</h2>
          <TopProductsBarChart data={summary.topProducts} />
        </div>
      </div>
    </div>
  )
}
