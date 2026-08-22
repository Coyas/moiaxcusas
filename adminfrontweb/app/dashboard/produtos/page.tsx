import Link from 'next/link'
import { getProducts, searchProducts, getCategories } from '../../../lib/api'
import Pagination from '../../components/Pagination'
import SearchBox from '../../components/SearchBox'
import ProductsTable from './ProductsTable'

export default async function ProdutosPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; q?: string }>
}) {
  const { page: pageParam, q } = await searchParams
  const page = parseInt(pageParam ?? '0', 10)
  const [data, categories] = await Promise.all([
    q ? searchProducts(q, page, 20) : getProducts(page, 20),
    getCategories(),
  ])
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

      <ProductsTable
        products={data.content}
        categories={categories}
        pagination={<Pagination page={page} totalPages={data.totalPages} baseHref={baseHref} />}
      />
    </div>
  )
}
