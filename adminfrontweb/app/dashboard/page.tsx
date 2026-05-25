import { getProducts, getAllOrders, getUsers, getCategories } from '../../lib/api'
import { formatPrice } from '../../lib/utils'
import Link from 'next/link'

async function getStats() {
  const [products, orders, users, categories] = await Promise.allSettled([
    getProducts(0, 100),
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

  return {
    totalProducts:   productData?.totalElements  ?? 0,
    totalOrders:     orderData?.totalElements    ?? 0,
    totalUsers:      userData?.totalElements     ?? 0,
    totalCategories: categoryData?.length        ?? 0,
    revenue,
    recentOrders:    orderData?.content.slice(0, 5) ?? [],
  }
}

export default async function DashboardPage() {
  const stats = await getStats()

  const cards = [
    { label: 'Produtos',    value: stats.totalProducts,            href: '/dashboard/produtos',     color: 'bg-indigo-50 text-indigo-600',  icon: '📦' },
    { label: 'Pedidos',     value: stats.totalOrders,             href: '/dashboard/pedidos',      color: 'bg-blue-50 text-blue-600',     icon: '🛒' },
    { label: 'Utilizadores',value: stats.totalUsers,              href: '/dashboard/utilizadores', color: 'bg-emerald-50 text-emerald-600',icon: '👥' },
    { label: 'Categorias',  value: stats.totalCategories,         href: '/dashboard/categorias',   color: 'bg-amber-50 text-amber-600',   icon: '🏷️' },
    { label: 'Receita Total',value: formatPrice(stats.revenue),   href: '/dashboard/pedidos',      color: 'bg-rose-50 text-rose-600',     icon: '💰', wide: true },
  ]

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 text-sm mt-1">Visão geral do marketplace</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {cards.filter(c => !c.wide).map(card => (
          <Link key={card.label} href={card.href}
            className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm hover:shadow-md transition-shadow"
          >
            <div className={`inline-flex items-center justify-center w-10 h-10 rounded-lg text-lg mb-3 ${card.color}`}>
              {card.icon}
            </div>
            <div className="text-2xl font-bold text-gray-900">{card.value}</div>
            <div className="text-sm text-gray-500 mt-0.5">{card.label}</div>
          </Link>
        ))}
        {cards.filter(c => c.wide).map(card => (
          <Link key={card.label} href={card.href}
            className="col-span-2 lg:col-span-4 bg-white rounded-xl border border-gray-100 p-5 shadow-sm hover:shadow-md transition-shadow flex items-center gap-4"
          >
            <div className={`inline-flex items-center justify-center w-12 h-12 rounded-xl text-xl ${card.color}`}>
              {card.icon}
            </div>
            <div>
              <div className="text-3xl font-bold text-gray-900">{card.value}</div>
              <div className="text-sm text-gray-500">{card.label} (pedidos não cancelados)</div>
            </div>
          </Link>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
          <h2 className="text-base font-semibold text-gray-900">Últimos Pedidos</h2>
          <Link href="/dashboard/pedidos" className="text-sm text-indigo-600 hover:text-indigo-700 font-medium">
            Ver todos →
          </Link>
        </div>
        {stats.recentOrders.length === 0 ? (
          <div className="px-6 py-12 text-center text-gray-400 text-sm">Sem pedidos ainda</div>
        ) : (
          <div className="divide-y divide-gray-50">
            {stats.recentOrders.map(order => (
              <Link key={order.id} href={`/dashboard/pedidos/${order.id}`}
                className="flex items-center justify-between px-6 py-3 hover:bg-gray-50 transition-colors"
              >
                <div>
                  <p className="text-sm font-medium text-gray-900">#{order.id.slice(0, 8).toUpperCase()}</p>
                  <p className="text-xs text-gray-400">{order.items.length} {order.items.length === 1 ? 'item' : 'itens'}</p>
                </div>
                <div className="flex items-center gap-4">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    order.status === 'DELIVERED' ? 'bg-green-100 text-green-800' :
                    order.status === 'CANCELLED' ? 'bg-red-100 text-red-800' :
                    order.status === 'SHIPPED'   ? 'bg-purple-100 text-purple-800' :
                    order.status === 'CONFIRMED' ? 'bg-blue-100 text-blue-800' :
                    'bg-yellow-100 text-yellow-800'
                  }`}>{order.status}</span>
                  <span className="text-sm font-semibold text-gray-900">{formatPrice(order.total)}</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
