import { getCoupons } from '../../../lib/api'
import CouponsManager from './CouponsManager'

export default async function CupoesPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>
}) {
  const { page: pageParam } = await searchParams
  const page = parseInt(pageParam ?? '0', 10)
  const data = await getCoupons(page, 20)

  return (
    <div className="p-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Cupões de desconto</h1>
        <p className="text-gray-500 text-sm mt-0.5">{data.totalElements} cupões no total</p>
      </div>

      <CouponsManager initialCoupons={data.content} />
    </div>
  )
}
