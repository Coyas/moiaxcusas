import Link from 'next/link'
import { notFound } from 'next/navigation'
import { cookies } from 'next/headers'
import type { Metadata } from 'next'
import { getProduct, getProductReviews } from '@/lib/api'
import { getWishlist } from '@/app/actions/wishlist'
import { formatPrice, formatDate } from '@/lib/utils'
import { getLocale } from '@/lib/locale'
import { getDictionary } from '@/lib/i18n'
import AddToCartButton from '../../components/AddToCartButton'
import WishlistButton from '../../components/WishlistButton'
import ReviewStars from '../../components/ReviewStars'
import ReviewForm from '../../components/ReviewForm'
import ImageGallery from '../../components/ImageGallery'
import NotifyMeForm from '../../components/NotifyMeForm'

interface Props {
  params: Promise<{ id: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params
  const product = await getProduct(id).catch(() => null)
  if (!product) return { title: 'Produto não encontrado — MoiaxCusas' }

  const title = `${product.name} — MoiaxCusas`
  const description = product.description
    ? product.description.slice(0, 160)
    : `Compra ${product.name} por ${formatPrice(product.price)} na MoiaxCusas.`
  const imageUrl = product.imageUrls?.[0]

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: 'website',
      images: imageUrl ? [{ url: imageUrl }] : undefined,
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: imageUrl ? [imageUrl] : undefined,
    },
  }
}

export default async function ProductDetailPage({ params }: Props) {
  const { id } = await params
  const store = await cookies()
  const isLoggedIn = !!store.get('token')?.value
  const locale = await getLocale()
  const dict = getDictionary(locale)

  const [product, reviewsPage, wishlist] = await Promise.all([
    getProduct(id).catch(() => null),
    getProductReviews(id).catch(() => ({ content: [], totalPages: 0, totalElements: 0, number: 0, size: 10 })),
    isLoggedIn ? getWishlist() : Promise.resolve([]),
  ])

  if (!product) notFound()

  const inWishlist = wishlist.some(p => p.id === id)

  const avgRating = reviewsPage.totalElements > 0
    ? reviewsPage.content.reduce((s, r) => s + r.rating, 0) / reviewsPage.content.length
    : null

  // rating distribution 5→1
  const dist = [5, 4, 3, 2, 1].map(star => ({
    star,
    count: reviewsPage.content.filter(r => r.rating === star).length,
  }))

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-gray-400 mb-8">
        <Link href="/" className="hover:text-gray-600 transition-colors">Início</Link>
        <span>/</span>
        <Link href="/produtos" className="hover:text-gray-600 transition-colors">Produtos</Link>
        {product.categoryName && (
          <>
            <span>/</span>
            <Link
              href={`/produtos?categoria=${product.categoryId}`}
              className="hover:text-gray-600 transition-colors"
            >
              {product.categoryName}
            </Link>
          </>
        )}
        <span>/</span>
        <span className="text-gray-600 truncate max-w-[160px]">{product.name}</span>
      </nav>

      {/* Product hero */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 mb-16">
        {/* Gallery */}
        <ImageGallery urls={product.imageUrls ?? []} name={product.name} />

        {/* Info — sticky on desktop */}
        <div className="lg:sticky lg:top-24 lg:self-start space-y-6">
          {product.categoryName && (
            <Link
              href={`/produtos?categoria=${product.categoryId}`}
              className="inline-block text-xs font-semibold text-[var(--color-brand)] uppercase tracking-widest hover:underline"
            >
              {product.categoryName}
            </Link>
          )}

          <h1 className="text-3xl font-bold text-gray-900 leading-tight">{product.name}</h1>

          {/* Rating summary */}
          {avgRating !== null ? (
            <div className="flex items-center gap-3">
              <ReviewStars rating={Math.round(avgRating)} />
              <span className="text-sm font-semibold text-gray-900">{avgRating.toFixed(1)}</span>
              <span className="text-sm text-gray-400">({reviewsPage.totalElements} {reviewsPage.totalElements === 1 ? 'avaliação' : 'avaliações'})</span>
            </div>
          ) : (
            <p className="text-sm text-gray-400">Sem avaliações ainda</p>
          )}

          {/* Price */}
          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-extrabold text-gray-900">{formatPrice(product.price)}</span>
          </div>

          {/* Description */}
          {product.description && (
            <p className="text-gray-600 leading-relaxed text-sm">{product.description}</p>
          )}

          {/* Stock */}
          <div>
            {product.stock > 10 ? (
              <span className="inline-flex items-center gap-1.5 text-sm font-medium text-green-700">
                <span className="w-2 h-2 rounded-full bg-green-500" />
                Em stock
              </span>
            ) : product.stock > 0 ? (
              <span className="inline-flex items-center gap-1.5 text-sm font-medium text-amber-700">
                <span className="w-2 h-2 rounded-full bg-amber-400" />
                Apenas {product.stock} {product.stock === 1 ? 'unidade disponível' : 'unidades disponíveis'}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-sm font-medium text-red-600">
                <span className="w-2 h-2 rounded-full bg-red-500" />
                Esgotado
              </span>
            )}
            {product.stock === 0 && <NotifyMeForm productId={product.id} dict={dict.notifyMe} />}
          </div>

          {/* Cart button */}
          <AddToCartButton product={product} />
          <WishlistButton productId={product.id} initialInWishlist={inWishlist} isLoggedIn={isLoggedIn} />
        </div>
      </div>

      {/* Reviews */}
      <section>
        <h2 className="text-2xl font-bold text-gray-900 mb-8">Avaliações dos clientes</h2>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left: summary + write form */}
          <div className="space-y-6">
            {/* Rating summary */}
            <div className="bg-white rounded-2xl border border-gray-200 p-6">
              {avgRating !== null ? (
                <>
                  <div className="flex items-end gap-3 mb-4">
                    <span className="text-5xl font-extrabold text-gray-900">{avgRating.toFixed(1)}</span>
                    <div className="pb-1">
                      <ReviewStars rating={Math.round(avgRating)} />
                      <p className="text-xs text-gray-400 mt-1">{reviewsPage.totalElements} avaliações</p>
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    {dist.map(({ star, count }) => (
                      <div key={star} className="flex items-center gap-2 text-xs text-gray-500">
                        <span className="w-4 text-right">{star}★</span>
                        <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-amber-400 rounded-full transition-all"
                            style={{ width: reviewsPage.totalElements > 0 ? `${(count / reviewsPage.totalElements) * 100}%` : '0%' }}
                          />
                        </div>
                        <span className="w-4">{count}</span>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <p className="text-sm text-gray-400 text-center py-4">Ainda não há avaliações</p>
              )}
            </div>

            {/* Write review */}
            {isLoggedIn ? (
              <ReviewForm productId={id} />
            ) : (
              <div className="bg-gray-50 rounded-2xl border border-gray-200 p-6 text-center">
                <p className="text-sm text-gray-600 mb-4">Inicia sessão para deixar uma avaliação.</p>
                <Link
                  href={`/auth/entrar?redirect=/produtos/${id}`}
                  className="inline-flex px-4 py-2 bg-[var(--color-brand)] text-white text-sm font-medium rounded-xl hover:bg-[var(--color-brand-dark)] transition-colors"
                >
                  Entrar
                </Link>
              </div>
            )}
          </div>

          {/* Right: review list */}
          <div className="lg:col-span-2 space-y-4">
            {reviewsPage.content.length > 0 ? (
              reviewsPage.content.map(review => (
                <div key={review.id} className="bg-white rounded-2xl border border-gray-200 p-5">
                  <div className="flex items-start justify-between gap-4 mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-indigo-100 flex items-center justify-center text-sm font-bold text-[var(--color-brand)] shrink-0">
                        {review.userName.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900 text-sm">{review.userName}</p>
                        <p className="text-xs text-gray-400">{formatDate(review.createdAt)}</p>
                      </div>
                    </div>
                    <ReviewStars rating={review.rating} size="sm" />
                  </div>
                  {review.comment && (
                    <p className="text-gray-600 text-sm leading-relaxed pl-12">{review.comment}</p>
                  )}
                </div>
              ))
            ) : (
              <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center">
                <p className="text-gray-400">Ainda não há avaliações. Sê o primeiro a avaliar!</p>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  )
}
