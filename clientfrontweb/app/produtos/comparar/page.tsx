import Link from 'next/link'
import Image from 'next/image'
import { getProduct } from '@/lib/api'
import { formatPrice } from '@/lib/utils'
import ReviewStars from '../../components/ReviewStars'
import RemoveFromCompareButton from './RemoveFromCompareButton'

interface Props {
  searchParams: Promise<{ ids?: string }>
}

export default async function CompararPage({ searchParams }: Props) {
  const { ids } = await searchParams
  const productIds = (ids ?? '').split(',').map(id => id.trim()).filter(Boolean)

  const products = (await Promise.all(productIds.map(id => getProduct(id).catch(() => null))))
    .filter((p): p is NonNullable<typeof p> => p !== null)

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="font-serif text-2xl text-gray-900 mb-8">Comparar produtos</h1>

      {products.length < 2 ? (
        <div className="text-center py-20">
          <p className="text-gray-500 mb-4">Seleciona pelo menos 2 produtos na listagem para os comparar.</p>
          <Link href="/produtos" className="text-[var(--color-brand)] hover:underline text-sm font-medium">
            Ver produtos
          </Link>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <div className="grid gap-6 min-w-[640px]" style={{ gridTemplateColumns: `repeat(${products.length}, minmax(220px, 1fr))` }}>
            {products.map(product => (
              <div key={product.id} className="bg-white rounded-2xl border border-gray-200 overflow-hidden flex flex-col">
                <div className="relative aspect-square bg-gray-50">
                  {product.imageUrls?.[0] ? (
                    <Image src={product.imageUrls[0]} alt={product.name} fill className="object-cover" sizes="300px" />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center text-gray-200">
                      <svg className="w-14 h-14" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1}
                          d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                    </div>
                  )}
                </div>
                <div className="p-4 flex-1 flex flex-col gap-3">
                  <Link href={`/produtos/${product.id}`} className="font-semibold text-gray-900 text-sm hover:text-[var(--color-brand)] transition-colors">
                    {product.name}
                  </Link>

                  <dl className="text-sm divide-y divide-gray-100">
                    <div className="flex justify-between py-2">
                      <dt className="text-gray-400">Preço</dt>
                      <dd className="font-bold text-gray-900">{formatPrice(product.price)}</dd>
                    </div>
                    <div className="flex justify-between items-center py-2">
                      <dt className="text-gray-400">Avaliação</dt>
                      <dd>
                        {product.avgRating != null ? (
                          <div className="flex items-center gap-1">
                            <ReviewStars rating={Math.round(product.avgRating)} size="sm" />
                            <span className="text-xs text-gray-400">({product.reviewCount})</span>
                          </div>
                        ) : (
                          <span className="text-gray-400 text-xs">Sem avaliações</span>
                        )}
                      </dd>
                    </div>
                    <div className="flex justify-between py-2">
                      <dt className="text-gray-400">Categoria</dt>
                      <dd className="text-gray-700">{product.categoryName ?? '—'}</dd>
                    </div>
                    <div className="flex justify-between py-2">
                      <dt className="text-gray-400">Stock</dt>
                      <dd className="text-gray-700">{product.stock > 0 ? `${product.stock} unidades` : 'Esgotado'}</dd>
                    </div>
                  </dl>

                  {product.description && (
                    <p className="text-xs text-gray-500 leading-relaxed line-clamp-4">{product.description}</p>
                  )}

                  <div className="mt-auto pt-2 flex items-center justify-between">
                    <Link
                      href={`/produtos/${product.id}`}
                      className="text-sm font-semibold text-[var(--color-brand)] hover:underline"
                    >
                      Ver produto
                    </Link>
                    <RemoveFromCompareButton productId={product.id} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
