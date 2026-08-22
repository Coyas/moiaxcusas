import { getWishlist } from '@/app/actions/wishlist'
import WishlistGrid from './WishlistGrid'

export default async function WishlistPage() {
  const products = await getWishlist()

  return (
    <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
      <div className="px-6 py-5 border-b border-gray-100">
        <h1 className="font-semibold text-gray-900 text-lg">Lista de desejos</h1>
        <p className="text-sm text-gray-500 mt-0.5">Produtos guardados para comprar mais tarde</p>
      </div>
      <div className="px-6 py-6">
        <WishlistGrid initialProducts={products} />
      </div>
    </div>
  )
}
