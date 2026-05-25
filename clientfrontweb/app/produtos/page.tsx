import Link from 'next/link'
import { getProducts, getProductsByCategory, getCategories, searchProducts } from '@/lib/api'
import ProductCard from '../components/ProductCard'
import SearchInput from '../components/SearchInput'
import type { Category } from '@/lib/types'

interface Props {
  searchParams: Promise<{ page?: string; categoria?: string; q?: string }>
}

function CategoryTree({ categories, selected }: { categories: Category[]; selected?: string }) {
  return (
    <ul className="space-y-1">
      {categories.map(cat => (
        <li key={cat.id}>
          <Link
            href={`/produtos?categoria=${cat.id}`}
            className={`block px-3 py-2 rounded-lg text-sm transition-colors ${
              selected === cat.id
                ? 'bg-indigo-50 text-[var(--color-brand)] font-semibold'
                : 'text-gray-700 hover:bg-gray-50'
            }`}
          >
            {cat.name}
          </Link>
          {cat.children?.length > 0 && (
            <div className="ml-4 mt-1">
              <CategoryTree categories={cat.children} selected={selected} />
            </div>
          )}
        </li>
      ))}
    </ul>
  )
}

export default async function ProdutosPage({ searchParams }: Props) {
  const { page: pageStr, categoria, q } = await searchParams
  const page = Math.max(0, parseInt(pageStr ?? '0', 10))

  const [productsPage, categories] = await Promise.all([
    (q
      ? searchProducts(q, page)
      : categoria
        ? getProductsByCategory(categoria, page)
        : getProducts(page, 12)
    ).catch(() => ({ content: [], totalPages: 0, totalElements: 0, number: 0, size: 12 })),
    getCategories().catch(() => [] as Category[]),
  ])

  const rootCategories = categories.filter(c => !c.parentId)

  const pageTitle = q
    ? `Resultados para "${q}"`
    : categoria
      ? categories.find(c => c.id === categoria)?.name ?? 'Produtos'
      : 'Todos os produtos'

  const paginationBase = q
    ? `/produtos?q=${encodeURIComponent(q)}`
    : categoria
      ? `/produtos?categoria=${categoria}`
      : '/produtos'

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex gap-8">
        {/* Sidebar */}
        <aside className="hidden lg:block w-56 flex-shrink-0">
          <div className="bg-white rounded-2xl border border-[var(--color-border)] p-5 sticky top-24">
            <h3 className="font-semibold text-gray-900 mb-4">Categorias</h3>
            <Link
              href="/produtos"
              className={`block px-3 py-2 rounded-lg text-sm mb-1 transition-colors ${
                !categoria && !q ? 'bg-indigo-50 text-[var(--color-brand)] font-semibold' : 'text-gray-700 hover:bg-gray-50'
              }`}
            >
              Todos os produtos
            </Link>
            <CategoryTree categories={rootCategories} selected={categoria} />
          </div>
        </aside>

        {/* Main content */}
        <div className="flex-1 min-w-0">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <h1 className="font-serif text-2xl text-gray-900">{pageTitle}</h1>
            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-500 whitespace-nowrap">{productsPage.totalElements} produtos</span>
              <SearchInput defaultValue={q ?? ''} />
            </div>
          </div>

          {productsPage.content.length > 0 ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {productsPage.content.map(product => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              {productsPage.totalPages > 1 && (
                <div className="flex justify-center gap-2 mt-10">
                  {Array.from({ length: productsPage.totalPages }, (_, i) => (
                    <Link
                      key={i}
                      href={`${paginationBase}&page=${i}`}
                      className={`w-10 h-10 rounded-lg flex items-center justify-center text-sm font-medium transition-colors ${
                        i === productsPage.number
                          ? 'bg-[var(--color-brand)] text-white'
                          : 'bg-white border border-[var(--color-border)] text-gray-700 hover:border-[var(--color-brand)] hover:text-[var(--color-brand)]'
                      }`}
                    >
                      {i + 1}
                    </Link>
                  ))}
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-20">
              <div className="text-5xl mb-4">🔍</div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                {q ? `Sem resultados para "${q}"` : 'Nenhum produto encontrado'}
              </h3>
              <p className="text-gray-500">
                {q ? 'Tenta outra pesquisa ou ' : 'Tenta outra categoria ou '}
                <Link href="/produtos" className="text-[var(--color-brand)] hover:underline">vê todos os produtos</Link>.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
