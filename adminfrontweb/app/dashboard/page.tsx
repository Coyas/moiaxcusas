import { getProducts, getAllOrders, getUsers, getCategories } from '../../lib/api'
import { formatPrice, formatDate, getStatusLabel } from '../../lib/utils'
import Link from 'next/link'

async function getStats() {
  const [products, orders, users, categories] = await Promise.allSettled([
    getProducts(0, 200),
    getAllOrders(0, 100),
    getUsers(0, 100),
    getCategories(),
  ])

  const productData  = products.status  === 'fulfilled' ? products.value  : null
  const orderData    = orders.status    === 'fulfilled' ? orders.value    : null
  const userData     = users.status     === 'fulfilled' ? users.value     : null
  const categoryData = categories.status === 'fulfilled' ? categories.value : null

  const revenue = orderData?.content
    .filter(o => o.status !== 'CANCELLED')
    .reduce((sum, o) => sum + o.total, 0) ?? 0

  const lowStock = productData?.content.filter(p => p.stock <= 5 && p.status === 'ACTIVE') ?? []

  return {
    totalProducts:   productData?.totalElements  ?? 0,
    totalOrders:     orderData?.totalElements    ?? 0,
    totalUsers:      userData?.totalElements     ?? 0,
    totalCategories: categoryData?.length        ?? 0,
    revenue,
    recentOrders: orderData?.content.slice(0, 8) ?? [],
    lowStock,
  }
}

export default async function DashboardPage() {
  const stats = await getStats()

  const cards = [
    { label: 'Produtos',     value: stats.totalProducts,   href: '/dashboard/produtos',     bg: 'bg-indigo-50',  text: 'text-indigo-600',  icon: '📦' },
    { label: 'Encomendas',   value: stats.totalOrders,     href: '/dashboard/pedidos',      bg: 'bg-blue-50',    text: 'text-blue-600',    icon: '🛒' },
    { label: 'Utilizadores', value: stats.totalUsers,      href: '/dashboard/utilizadores', bg: 'bg-emerald-50', text: 'text-emerald-600', icon: '👥' },
    { label: 'Categorias',   value: stats.totalCategories, href: '/dashboard/categorias',   bg: 'bg-amber-50',   text: 'text-amber-600',   icon: '🏷️' },
  ]

  return (
    <div className="p-8 space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 text-sm mt-1">Visão geral do marketplace</p>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map(card => (
          <Link key={card.label} href={card.href}
            className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm hover:shadow-md transition-shadow"
          >
            <div className={`inline-flex items-center justify-center w-10 h-10 rounded-lg text-lg mb-3 ${card.bg} ${card.text}`}>
              {card.icon}
            </div>
            <div className="text-2xl font-bold text-gray-900">{card.value}</div>
            <div className="text-sm text-gray-500 mt-0.5">{card.label}</div>
          </Link>
        ))}
      </div>

      {/* Revenue banner */}
      <Link href="/dashboard/pedidos"
        className="flex items-center gap-5 bg-gradient-to-r from-indigo-600 to-indigo-500 rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow"
      >
        <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center text-2xl shrink-0">💰</div>
        <div>
          <div className="text-3xl font-bold text-white">{formatPrice(stats.revenue)}</div>
          <div className="text-indigo-200 text-sm mt-0.5">Receita total (encomendas não canceladas)</div>
        </div>
      </Link>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Recent orders */}
        <div className="xl:col-span-2 bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
            <h2 className="text-base font-semibold text-gray-900">Últimas Encomendas</h2>
            <Link href="/dashboard/pedidos" className="text-sm text-indigo-600 hover:text-indigo-700 font-medium">
              Ver todas →
            </Link>
          </div>
          {stats.recentOrders.length === 0 ? (
            <div className="px-6 py-12 text-center text-gray-400 text-sm">Sem encomendas ainda</div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  <th className="text-left px-6 py-3 font-medium text-gray-500 text-xs uppercase">Ref.</th>
                  <th className="text-left px-6 py-3 font-medium text-gray-500 text-xs uppercase">Data</th>
                  <th className="text-left px-6 py-3 font-medium text-gray-500 text-xs uppercase">Estado</th>
                  <th className="text-right px-6 py-3 font-medium text-gray-500 text-xs uppercase">Total</th>
                  <th className="px-6 py-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {stats.recentOrders.map(order => {
                  const s = getStatusLabel(order.status)
                  return (
                    <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-3 font-mono text-xs text-gray-500 font-medium">#{order.id.slice(0, 8).toUpperCase()}</td>
                      <td className="px-6 py-3 text-gray-500">{formatDate(order.createdAt)}</td>
                      <td className="px-6 py-3">
                        <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold ${s.color}`}>{s.label}</span>
                      </td>
                      <td className="px-6 py-3 text-right font-semibold text-gray-900">{formatPrice(order.total)}</td>
                      <td className="px-6 py-3 text-right">
                        <Link href={`/dashboard/pedidos/${order.id}`} className="text-indigo-600 hover:underline text-xs font-medium">Ver →</Link>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          )}
        </div>

        {/* Low stock alerts */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
            <h2 className="text-base font-semibold text-gray-900">Stock Baixo</h2>
            <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${stats.lowStock.length > 0 ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
              {stats.lowStock.length}
            </span>
          </div>
          {stats.lowStock.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <div className="text-2xl mb-2">✅</div>
              <p className="text-sm text-gray-400">Todos os produtos têm stock suficiente</p>
            </div>
          ) : (
            <ul className="divide-y divide-gray-50">
              {stats.lowStock.map(p => (
                <li key={p.id}>
                  <Link href={`/dashboard/produtos/${p.id}`} className="flex items-center justify-between px-6 py-3 hover:bg-gray-50 transition-colors">
                    <span className="text-sm text-gray-900 font-medium truncate pr-2">{p.name}</span>
                    <span className={`text-xs font-bold shrink-0 px-2 py-0.5 rounded-full ${p.stock === 0 ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'}`}>
                      {p.stock === 0 ? 'Esgotado' : `${p.stock} und.`}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  )
}
