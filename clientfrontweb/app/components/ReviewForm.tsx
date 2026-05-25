'use client'

import { useActionState, useState } from 'react'
import { createReview } from '@/app/actions/review'

export default function ReviewForm({ productId }: { productId: string }) {
  const [state, action, pending] = useActionState(createReview, null)
  const [hover, setHover] = useState(0)
  const [rating, setRating] = useState(0)

  if (state?.ok) {
    return (
      <div className="bg-green-50 border border-green-200 rounded-2xl p-6 text-center">
        <p className="text-green-700 font-medium">Avaliação submetida. Obrigado!</p>
      </div>
    )
  }

  return (
    <form action={action} className="bg-white rounded-2xl border border-[var(--color-border)] p-6 space-y-4">
      <h3 className="font-semibold text-gray-900">Escrever uma avaliação</h3>

      <input type="hidden" name="productId" value={productId} />
      <input type="hidden" name="rating" value={rating} />

      {state?.error && (
        <p className="text-sm text-red-600">{state.error}</p>
      )}

      <div>
        <p className="text-sm text-gray-600 mb-2">Classificação *</p>
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map(star => (
            <button
              key={star}
              type="button"
              onMouseEnter={() => setHover(star)}
              onMouseLeave={() => setHover(0)}
              onClick={() => setRating(star)}
              className="text-3xl leading-none transition-transform hover:scale-110"
            >
              <span className={(hover || rating) >= star ? 'text-amber-400' : 'text-gray-200'}>
                ★
              </span>
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm text-gray-600 mb-1">Comentário (opcional)</label>
        <textarea
          name="comment"
          rows={3}
          placeholder="Partilha a tua experiência com este produto..."
          className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-brand)] resize-none"
        />
      </div>

      <button
        type="submit"
        disabled={pending || rating === 0}
        className="px-5 py-2.5 bg-[var(--color-brand)] hover:bg-[var(--color-brand-dark)] disabled:opacity-50 text-white text-sm font-medium rounded-xl transition-colors"
      >
        {pending ? 'A enviar...' : 'Submeter avaliação'}
      </button>
    </form>
  )
}
