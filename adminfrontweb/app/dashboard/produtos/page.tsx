import Link from 'next/link'
import { getProducts, searchProducts } from '../../../lib/api'
import { formatPrice, formatDate } from '../../../lib/utils'
import Badge from '../../components/Badge'
import Pagination from '../../components/Pagination'
import SearchBox from '../../components/SearchBox'
import { DeleteProductButton } from '../../components/DeleteButton'

export default async function ProdutosPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; q?: string }>
}) {
  const { page: pageParam, q } = await searchParams
  const page = parseInt(pageParam ?? '0', 10)
  const data = q ? await searchProducts(q, page, 20) : await getProducts(page, 20)
  const baseHref = q ? `/dashboard/produtos?q=${encodeURIComponent(q)}` : '/dashboard/produtos'

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Produtos</h1>
          <p className="text-gray-500 text-sm mt-0.5">{data.totalElements} produtos no total</p>
        </div>
        <div className="flex items-center gap-3">
          <SearchBox basePath="/dashboard/produtos" defaultValue={q ?? ''} placeholder="Pesquisar por nome..." />
          <Link
            href="/dashboard/produtos/novo"
            className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg transition-colors whitespace-nowrap"
          >
            + Novo Produto
          </Link>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              <th className="text-left px-4 py-3 font-medium text-gray-500">Nome</th>
              <th className="text-left px-4 py-3 font-medium text-gray-500">Categoria</th>
              <th className="text-right px-4 py-3 font-medium text-gray-500">Preço</th>
              <th className="text-right px-4 py-3 font-medium text-gray-500">Stock</th>
              <th className="text-left px-4 py-3 font-medium text-gray-500">Estado</th>
              <th className="text-left px-4 py-3 font-medium text-gray-500">Criado em</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {data.content.map(product => (
              <tr key={product.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-4 py-3 font-medium text-gray-900">{product.name}</td>
                <td className="px-4 py-3 text-gray-500">{product.categoryName ?? '—'}</td>
                <td className="px-4 py-3 text-right font-medium text-gray-900">{formatPrice(product.price)}</td>
                <td className="px-4 py-3 text-right text-gray-700">{product.stock}</td>
                <td className="px-4 py-3"><Badge status={product.status} /></td>
                <td className="px-4 py-3 text-gray-400">{formatDate(product.createdAt)}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-end gap-3">
                    <Link
                      href={`/dashboard/produtos/${product.id}`}
                      className="text-indigo-600 hover:text-indigo-700 font-medium text-sm"
                    >
                      Editar
                    </Link>
                    <DeleteProductButton id={product.id} />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <Pagination page={page} totalPages={data.totalPages} baseHref={baseHref} />
      </div>
    </div>
  )
}
