'use client'

import Link from 'next/link'
import { useState, useTransition } from 'react'
import { addToWishlist, removeFromWishlist } from '@/app/actions/wishlist'

function HeartIcon({ filled }: { filled: boolean }) {
  return filled ? (
    <svg className="w-5 h-5 text-red-500" fill="currentColor" viewBox="0 0 24 24">
      <path d="M12 21s-6.716-4.35-9.428-8.485C.83 9.73 1.79 6.5 4.5 5.14 6.79 4 9.5 4.7 12 7c2.5-2.3 5.21-3 7.5-1.86 2.71 1.36 3.67 4.59 1.928 7.375C18.716 16.65 12 21 12 21z" />
    </svg>
  ) : (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
    </svg>
  )
}

export default function WishlistButton({
  productId,
  initialInWishlist,
  isLoggedIn,
}: {
  productId: string
  initialInWishlist: boolean
  isLoggedIn: boolean
}) {
  const [inWishlist, setInWishlist] = useState(initialInWishlist)
  const [pending, startTransition] = useTransition()

  if (!isLoggedIn) {
    return (
      <Link
        href={`/auth/entrar?redirect=/produtos/${productId}`}
        className="w-full flex items-center justify-center gap-2 py-3 px-6 rounded-xl border border-[var(--color-border)] text-gray-600 font-medium hover:border-[var(--color-brand)] hover:text-[var(--color-brand)] transition-colors"
      >
        <HeartIcon filled={false} />
        Guardar para depois
      </Link>
    )
  }

  function toggle() {
    const next = !inWishlist
    setInWishlist(next)
    startTransition(async () => {
      if (next) await addToWishlist(productId)
      else await removeFromWishlist(productId)
    })
  }

  return (
    <button
      onClick={toggle}
      disabled={pending}
      className={`w-full flex items-center justify-center gap-2 py-3 px-6 rounded-xl border font-medium transition-colors disabled:opacity-60 ${
        inWishlist
          ? 'border-red-200 bg-red-50 text-red-600 hover:bg-red-100'
          : 'border-[var(--color-border)] text-gray-600 hover:border-[var(--color-brand)] hover:text-[var(--color-brand)]'
      }`}
    >
      <HeartIcon filled={inWishlist} />
      {inWishlist ? 'Guardado na lista de desejos' : 'Guardar para depois'}
    </button>
  )
}
