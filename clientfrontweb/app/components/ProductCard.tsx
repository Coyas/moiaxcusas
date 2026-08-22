import Link from 'next/link'
import Image from 'next/image'
import type { Product } from '@/lib/types'
import { formatPrice } from '@/lib/utils'
import ReviewStars from './ReviewStars'
import CompareToggle from './CompareToggle'

export default function ProductCard({ product }: { product: Product }) {
  const imageUrl = product.imageUrls?.[0]
  const isOut = product.stock === 0
  const isLow = product.stock > 0 && product.stock <= 5

  return (
    <Link href={`/produtos/${product.id}`} className="group block">
      <div className="bg-white rounded-2xl overflow-hidden border border-[var(--color-border)] transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
        {/* Image */}
        <div className="relative aspect-square bg-[var(--color-surface-2)] overflow-hidden">
          {imageUrl ? (
            <Image
              src={imageUrl}
              alt={product.name}
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-105"
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center text-gray-200">
              <svg className="w-14 h-14" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1}
                  d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
          )}

          <CompareToggle productId={product.id} />

          {/* Badges */}
          <div className="absolute top-2.5 left-2.5 flex flex-col gap-1.5">
            {isOut && (
              <span className="px-2.5 py-0.5 bg-gray-900/75 backdrop-blur-sm text-white text-xs font-semibold rounded-full">
                Esgotado
              </span>
            )}
            {isLow && (
              <span className="px-2.5 py-0.5 bg-amber-500/90 backdrop-blur-sm text-white text-xs font-semibold rounded-full">
                Últimas unidades
              </span>
            )}
          </div>

          {/* Hover overlay */}
          <div className="absolute inset-x-0 bottom-0 translate-y-full group-hover:translate-y-0 transition-transform duration-300 p-3">
            <div className="w-full py-2 bg-[var(--color-brand)] text-white text-xs font-semibold rounded-xl text-center shadow-lg">
              Ver produto
            </div>
          </div>
        </div>

        {/* Info */}
        <div className="p-4">
          {product.categoryName && (
            <p className="text-[10px] font-bold text-[var(--color-brand)] uppercase tracking-widest mb-1.5">
              {product.categoryName}
            </p>
          )}
          <h3 className="text-sm font-semibold text-gray-900 line-clamp-2 leading-snug mb-2">
            {product.name}
          </h3>
          {product.avgRating != null && product.reviewCount ? (
            <div className="flex items-center gap-1.5 mb-3">
              <ReviewStars rating={Math.round(product.avgRating)} size="sm" />
              <span className="text-xs text-gray-400">({product.reviewCount})</span>
            </div>
          ) : (
            <div className="mb-3" />
          )}
          <div className="flex items-center justify-between">
            <span className="text-lg font-extrabold text-gray-900">{formatPrice(product.price)}</span>
            {!isOut && (
              <span className="w-7 h-7 flex items-center justify-center rounded-full bg-[var(--color-brand-light)] text-[var(--color-brand)] opacity-0 group-hover:opacity-100 transition-opacity">
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                </svg>
              </span>
            )}
          </div>
        </div>
      </div>
    </Link>
  )
}
