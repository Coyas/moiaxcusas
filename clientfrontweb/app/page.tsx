import Link from 'next/link'
import { getProducts, getCategories } from '@/lib/api'
import ProductCard from './components/ProductCard'
import type { Category } from '@/lib/types'

function CategoryCard({ category }: { category: Category }) {
  return (
    <Link
      href={`/produtos?categoria=${category.id}`}
      className="group flex flex-col items-center justify-center gap-2 p-6 bg-white rounded-2xl border border-[var(--color-border)] shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 text-center"
    >
      <div className="w-12 h-12 rounded-full bg-indigo-50 flex items-center justify-center">
        <span className="text-2xl">🏷️</span>
      </div>
      <span className="text-sm font-semibold text-gray-800 group-hover:text-[var(--color-brand)] transition-colors">
        {category.name}
      </span>
    </Link>
  )
}

export default async function HomePage() {
  const [productsPage, categories] = await Promise.all([
    getProducts(0, 8).catch(() => ({ content: [], totalPages: 0, totalElements: 0, number: 0, size: 8 })),
    getCategories().catch(() => [] as Category[]),
  ])

  const rootCategories = categories.filter(c => !c.parentId)

  return (
    <div>
      {/* Hero */}
      <section
        className="relative overflow-hidden"
        style={{
          background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 50%, #a855f7 100%)',
        }}
      >
        <div className="absolute inset-0 opacity-10"
          style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '32px 32px' }}
        />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center">
          <h1 className="font-serif text-5xl sm:text-6xl lg:text-7xl text-white leading-tight mb-6">
            Descobre os melhores
            <br />
            <em>produtos</em> aqui
          </h1>
          <p className="text-indigo-100 text-lg sm:text-xl max-w-2xl mx-auto mb-10">
            O marketplace onde encontras tudo o que precisas, com qualidade e confiança.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/produtos"
              className="inline-flex items-center justify-center px-8 py-4 bg-white text-[var(--color-brand)] font-semibold rounded-xl hover:bg-indigo-50 transition-colors shadow-lg"
            >
              Ver produtos →
            </Link>
            <Link
              href="/auth/registar"
              className="inline-flex items-center justify-center px-8 py-4 border-2 border-white text-white font-semibold rounded-xl hover:bg-white/10 transition-colors"
            >
              Criar conta gratuita
            </Link>
          </div>
        </div>
      </section>

      {/* Categories */}
      {rootCategories.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <h2 className="font-serif text-3xl text-gray-900 mb-8">Categorias</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {rootCategories.map(cat => <CategoryCard key={cat.id} category={cat} />)}
          </div>
        </section>
      )}

      {/* Featured Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex items-baseline justify-between mb-8">
          <h2 className="font-serif text-3xl text-gray-900">Produtos em destaque</h2>
          <Link href="/produtos" className="text-sm font-medium text-[var(--color-brand)] hover:underline">
            Ver todos →
          </Link>
        </div>

        {productsPage.content.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {productsPage.content.map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="text-center py-16 text-gray-400">
            <p>Nenhum produto disponível de momento.</p>
          </div>
        )}
      </section>

      {/* CTA Banner */}
      <section className="bg-gray-50 border-y border-[var(--color-border)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
          <h2 className="font-serif text-3xl text-gray-900 mb-4">Pronto para começar?</h2>
          <p className="text-gray-500 mb-8 max-w-xl mx-auto">
            Regista-te gratuitamente e começa a explorar milhares de produtos.
          </p>
          <Link
            href="/auth/registar"
            className="inline-flex items-center px-8 py-4 bg-[var(--color-brand)] text-white font-semibold rounded-xl hover:bg-[var(--color-brand-dark)] transition-colors shadow-md"
          >
            Criar conta
          </Link>
        </div>
      </section>
    </div>
  )
}
