import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center">
      <p className="text-6xl font-serif font-bold text-[var(--color-brand)]">404</p>
      <h1 className="mt-4 text-2xl font-semibold text-gray-900">Página não encontrada</h1>
      <p className="mt-2 text-gray-500">O que procuras não existe ou foi movido.</p>
      <Link
        href="/"
        className="inline-flex mt-8 px-5 py-2.5 bg-[var(--color-brand)] text-white text-sm font-medium rounded-lg hover:bg-[var(--color-brand-dark)] transition-colors"
      >
        Voltar à loja
      </Link>
    </div>
  )
}
