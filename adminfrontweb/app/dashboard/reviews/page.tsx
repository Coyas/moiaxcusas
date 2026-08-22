import Link from 'next/link'
import { getPendingReviews } from '../../../lib/api'
import { formatDate } from '../../../lib/utils'
import Pagination from '../../components/Pagination'
import { approveReview, rejectReview } from '../../actions/review'

export default async function ReviewsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>
}) {
  const { page: pageParam } = await searchParams
  const page = parseInt(pageParam ?? '0', 10)
  const data = await getPendingReviews(page, 20)

  return (
    <div className="p-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Avaliações pendentes</h1>
        <p className="text-gray-500 text-sm mt-0.5">{data.totalElements} avaliações à espera de moderação</p>
      </div>

      {data.content.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-8 text-center text-gray-400 text-sm">
          Sem avaliações pendentes.
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          <ul className="divide-y divide-gray-50">
            {data.content.map(review => (
              <li key={review.id} className="px-4 py-4 flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-amber-500 text-sm">{'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}</span>
                    <Link href={`/dashboard/produtos/${review.productId}`} className="text-sm font-medium text-indigo-600 hover:text-indigo-700 truncate">
                      {review.productName}
                    </Link>
                  </div>
                  {review.comment && <p className="text-sm text-gray-700 mb-1">{review.comment}</p>}
                  <p className="text-xs text-gray-400">{review.userName} · {formatDate(review.createdAt)}</p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <form action={approveReview.bind(null, review.id)}>
                    <button type="submit" className="text-sm font-medium text-green-600 hover:text-green-700">
                      Aprovar
                    </button>
                  </form>
                  <form action={rejectReview.bind(null, review.id)}>
                    <button type="submit" className="text-sm font-medium text-red-500 hover:text-red-700">
                      Rejeitar
                    </button>
                  </form>
                </div>
              </li>
            ))}
          </ul>
          <Pagination page={page} totalPages={data.totalPages} baseHref="/dashboard/reviews" />
        </div>
      )}
    </div>
  )
}
