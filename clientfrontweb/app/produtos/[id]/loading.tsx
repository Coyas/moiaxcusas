export default function ProductDetailLoading() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        <div className="aspect-square bg-gray-100 rounded-3xl animate-pulse" />
        <div className="space-y-4">
          <div className="h-3 w-20 bg-gray-100 rounded animate-pulse" />
          <div className="h-10 w-3/4 bg-gray-100 rounded animate-pulse" />
          <div className="h-8 w-1/3 bg-gray-100 rounded animate-pulse" />
          <div className="space-y-2">
            <div className="h-4 w-full bg-gray-100 rounded animate-pulse" />
            <div className="h-4 w-5/6 bg-gray-100 rounded animate-pulse" />
            <div className="h-4 w-4/6 bg-gray-100 rounded animate-pulse" />
          </div>
          <div className="h-12 w-full bg-gray-100 rounded-xl animate-pulse mt-6" />
        </div>
      </div>
    </div>
  )
}
