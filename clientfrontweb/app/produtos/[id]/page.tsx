import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { cookies } from 'next/headers'
import { getProduct, getProductReviews } from '@/lib/api'
import { formatPrice, formatDate } from '@/lib/utils'
import AddToCartButton from '../../components/AddToCartButton'
import ReviewStars from '../../components/ReviewStars'
import ReviewForm from '../../components/ReviewForm'

interface Props {
  params: Promise<{ id: string }>
}

export default async function ProductDetailPage({ params }: Props) {
  const { id } = await params
  const store = await cookies()
  const isLoggedIn = !!store.get('token')?.value

  const [product, reviewsPage] = await Promise.all([
    getProduct(id).catch(() => null),
    getProductReviews(id).catch(() => ({ content: [], totalPages: 0, totalElements: 0, number: 0, size: 10 })),
  ])

  if (!product) notFound()

  const avgRating = reviewsPage.content.length > 0
    ? reviewsPage.content.reduce((s, r) => s + r.rating, 0) / reviewsPage.content.length
    : null

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Image */}
        <div className="aspect-square relative bg-gray-50 rounded-3xl overflow-hidden border border-[var(--color-border)]">
          {product.imageUrls?.[0] ? (
            <Image
              src={product.imageUrls[0]}
              alt={product.name}
              fill
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 50vw"
              priority
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center text-gray-200">
              <svg className="w-32 h-32" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1}
                  d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
          )}
        </div>

        {/* Details */}
        <div className="flex flex-col">
          {product.categoryName && (
            <p className="text-sm font-medium text-[var(--color-brand)] uppercase tracking-wide mb-2">
              {product.categoryName}
            </p>
          )}

          <h1 className="font-serif text-4xl text-gray-900 leading-tight mb-4">{product.name}</h1>

          {avgRating !== null && (
            <div className="flex items-center gap-2 mb-4">
              <ReviewStars rating={Math.round(avgRating)} />
              <span className="text-sm text-gray-500">
                {avgRating.toFixed(1)} ({reviewsPage.totalElements} avaliações)
              </span>
            </div>
          )}

          <div className="text-4xl font-bold text-gray-900 mb-6">{formatPrice(product.price)}</div>

          {product.description && (
            <p className="text-gray-600 leading-relaxed mb-8">{product.description}</p>
          )}

          <div className="mb-6">
            {product.stock > 0 ? (
              <span className="inline-flex items-center gap-1.5 text-sm font-medium text-green-700">
                <span className="w-2 h-2 rounded-full bg-green-500" />
                Em stock ({product.stock} disponíveis)
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-sm font-medium text-red-600">
                <span className="w-2 h-2 rounded-full bg-red-500" />
                Esgotado
              </span>
            )}
          </div>

          <AddToCartButton product={product} />
        </div>
      </div>

      {/* Reviews */}
      <section className="mt-16">
        <h2 className="font-serif text-2xl text-gray-900 mb-8">
          Avaliações{reviewsPage.totalElements > 0 && ` (${reviewsPage.totalElements})`}
        </h2>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-4">
            {reviewsPage.content.length > 0 ? (
              reviewsPage.content.map(review => (
                <div key={review.id} className="bg-white rounded-2xl border border-[var(--color-border)] p-6">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <p className="font-semibold text-gray-900">{review.userName}</p>
                      <p className="text-xs text-gray-400 mt-0.5">{formatDate(review.createdAt)}</p>
                    </div>
                    <ReviewStars rating={review.rating} size="sm" />
                  </div>
                  {review.comment && <p className="text-gray-600 text-sm leading-relaxed">{review.comment}</p>}
                </div>
              ))
            ) : (
              <div className="text-center py-12 text-gray-400 bg-white rounded-2xl border border-[var(--color-border)]">
                <p>Ainda não há avaliações para este produto.</p>
              </div>
            )}
          </div>

          <div>
            {isLoggedIn ? (
              <ReviewForm productId={id} />
            ) : (
              <div className="bg-gray-50 rounded-2xl border border-[var(--color-border)] p-6 text-center">
                <p className="text-sm text-gray-600 mb-3">Inicia sessão para deixar uma avaliação.</p>
                <Link
                  href={`/auth/entrar?redirect=/produtos/${id}`}
                  className="inline-flex px-4 py-2 bg-[var(--color-brand)] text-white text-sm font-medium rounded-xl hover:bg-[var(--color-brand-dark)] transition-colors"
                >
                  Entrar
                </Link>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  )
}
