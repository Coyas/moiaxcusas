import Link from 'next/link'
import { getProducts, getCategories } from '@/lib/api'
import ProductCard from './components/ProductCard'
import SearchInput from './components/SearchInput'
import type { Category } from '@/lib/types'

const CATEGORY_ICONS: Record<string, string> = {
  eletrónica: '💻', electronica: '💻', tecnologia: '💻',
  moda: '👗', roupa: '👗', vestuário: '👗',
  desporto: '⚽', fitness: '🏋️', exercício: '🏋️',
  casa: '🏠', decoração: '🛋️', móveis: '🛋️',
  livros: '📚', cultura: '📚',
  brinquedos: '🧸', jogos: '🎮',
  beleza: '✨', cosmética: '💄',
  alimentação: '🛒', comida: '🍽️',
}

function getCategoryIcon(name: string) {
  const key = name.toLowerCase()
  return Object.entries(CATEGORY_ICONS).find(([k]) => key.includes(k))?.[1] ?? '🏷️'
}

const PERKS = [
  {
    icon: (
      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8l1 12a2 2 0 002 2h8a2 2 0 002-2L19 8" />
      </svg>
    ),
    title: 'Envio rápido',
    desc: 'Entrega em todo o país com rastreamento em tempo real.',
  },
  {
    icon: (
      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
      </svg>
    ),
    title: 'Pagamento seguro',
    desc: 'Os teus dados estão protegidos com encriptação de ponta a ponta.',
  },
  {
    icon: (
      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
      </svg>
    ),
    title: 'Devoluções fáceis',
    desc: 'Não ficaste satisfeito? Devolve sem complicações em 30 dias.',
  },
  {
    icon: (
      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
      </svg>
    ),
    title: 'Qualidade garantida',
    desc: 'Produtos verificados e avaliações reais de clientes.',
  },
]

export default async function HomePage() {
  const [productsPage, categories] = await Promise.all([
    getProducts(0, 8).catch(() => ({ content: [], totalPages: 0, totalElements: 0, number: 0, size: 8 })),
    getCategories().catch(() => [] as Category[]),
  ])

  const rootCategories = categories.filter(c => !c.parentId)

  return (
    <div className="overflow-x-hidden">
      {/* ── Hero ─────────────────────────────────────────────── */}
      <section className="relative min-h-[88vh] flex items-center bg-[#0f0f11] overflow-hidden">
        {/* Background gradient blobs */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-[-20%] right-[-10%] w-[600px] h-[600px] rounded-full bg-[var(--color-brand)] opacity-20 blur-[120px]" />
          <div className="absolute bottom-[-10%] left-[20%] w-[400px] h-[400px] rounded-full bg-violet-600 opacity-15 blur-[100px]" />
          <div className="absolute top-[30%] left-[-5%] w-[300px] h-[300px] rounded-full bg-indigo-400 opacity-10 blur-[80px]" />
        </div>

        {/* Subtle dot grid */}
        <div className="absolute inset-0 opacity-[0.04]"
          style={{ backgroundImage: 'radial-gradient(circle, white 1px, transparent 0)', backgroundSize: '28px 28px' }} />

        <div className="relative w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="max-w-3xl">
            {/* Pill tag */}
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-white/10 bg-white/5 text-white/70 text-xs font-medium mb-8">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              O marketplace português de confiança
            </div>

            <h1 className="font-serif text-5xl sm:text-6xl lg:text-7xl text-white leading-[1.05] mb-6">
              Descobre produtos
              <br />
              <em className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-violet-400">
                que vais amar
              </em>
            </h1>

            <p className="text-white/60 text-lg sm:text-xl leading-relaxed mb-10 max-w-xl">
              Qualidade, variedade e confiança num só lugar. Encontra tudo o que precisas, entregue diretamente na tua porta.
            </p>

            {/* Search */}
            <div className="mb-8">
              <SearchInput placeholder="Pesquisar produtos, marcas, categorias…" dark />
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                href="/produtos"
                className="inline-flex items-center gap-2 px-6 py-3 bg-white text-gray-900 font-semibold rounded-xl hover:bg-gray-50 transition-colors shadow-lg shadow-black/20"
              >
                Ver produtos
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                </svg>
              </Link>
              <Link
                href="/auth/registar"
                className="inline-flex items-center gap-2 px-6 py-3 border border-white/20 text-white font-semibold rounded-xl hover:bg-white/10 transition-colors"
              >
                Criar conta grátis
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom fade */}
        <div className="absolute bottom-0 inset-x-0 h-24 bg-gradient-to-t from-[var(--background)] to-transparent" />
      </section>

      {/* ── Trust bar ─────────────────────────────────────────── */}
      <section className="border-b border-[var(--color-border)] bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 divide-x divide-[var(--color-border)]">
            {PERKS.map(p => (
              <div key={p.title} className="flex items-center gap-4 px-6 py-5">
                <span className="text-[var(--color-brand)] shrink-0">{p.icon}</span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-gray-900">{p.title}</p>
                  <p className="text-xs text-gray-500 mt-0.5 hidden lg:block leading-snug">{p.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Categories ────────────────────────────────────────── */}
      {rootCategories.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="flex items-baseline justify-between mb-8">
            <h2 className="font-serif text-3xl text-gray-900">Explorar por categoria</h2>
            <Link href="/produtos" className="text-sm font-medium text-[var(--color-brand)] hover:underline hidden sm:block">
              Ver tudo →
            </Link>
          </div>

          {/* Horizontal scroll on mobile, grid on desktop */}
          <div className="flex gap-3 overflow-x-auto pb-2 -mx-4 px-4 sm:mx-0 sm:px-0 sm:grid sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 sm:overflow-visible">
            {rootCategories.map(cat => (
              <Link
                key={cat.id}
                href={`/produtos?categoria=${cat.id}`}
                className="group shrink-0 sm:shrink flex flex-col items-center gap-3 p-5 bg-white rounded-2xl border border-[var(--color-border)] hover:border-[var(--color-brand)] hover:shadow-md transition-all duration-200 text-center min-w-[120px] sm:min-w-0"
              >
                <span className="text-3xl">{getCategoryIcon(cat.name)}</span>
                <span className="text-sm font-semibold text-gray-700 group-hover:text-[var(--color-brand)] transition-colors leading-tight">
                  {cat.name}
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* ── Featured products ─────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <div className="flex items-baseline justify-between mb-8">
          <div>
            <h2 className="font-serif text-3xl text-gray-900">Em destaque</h2>
            <p className="text-gray-500 text-sm mt-1">Os produtos mais populares da semana</p>
          </div>
          <Link href="/produtos" className="text-sm font-medium text-[var(--color-brand)] hover:underline">
            Ver todos →
          </Link>
        </div>

        {productsPage.content.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
            {productsPage.content.map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-white rounded-2xl border border-[var(--color-border)]">
            <p className="text-gray-400">Nenhum produto disponível de momento.</p>
          </div>
        )}
      </section>

      {/* ── Features section ──────────────────────────────────── */}
      <section className="bg-[var(--color-surface-2)] border-t border-[var(--color-border)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="text-center mb-14">
            <h2 className="font-serif text-4xl text-gray-900 mb-4">Porquê escolher a MoiaxCusas?</h2>
            <p className="text-gray-500 max-w-xl mx-auto">
              Criámos um marketplace pensado de raiz para a melhor experiência de compra online em Portugal.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {PERKS.map(p => (
              <div key={p.title} className="bg-white rounded-2xl border border-[var(--color-border)] p-6">
                <div className="w-12 h-12 rounded-xl bg-[var(--color-brand-light)] text-[var(--color-brand)] flex items-center justify-center mb-4">
                  {p.icon}
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">{p.title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{p.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ───────────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-[#0f0f11]">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-[-50%] left-[50%] -translate-x-1/2 w-[600px] h-[400px] rounded-full bg-[var(--color-brand)] opacity-20 blur-[100px]" />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center">
          <h2 className="font-serif text-4xl sm:text-5xl text-white mb-6">
            Pronto para começar?
          </h2>
          <p className="text-white/60 text-lg mb-10 max-w-md mx-auto">
            Regista-te gratuitamente e junta-te a milhares de clientes satisfeitos.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/auth/registar"
              className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-white text-gray-900 font-bold rounded-xl hover:bg-gray-100 transition-colors shadow-xl shadow-black/30"
            >
              Criar conta grátis
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
              </svg>
            </Link>
            <Link
              href="/produtos"
              className="inline-flex items-center justify-center px-8 py-4 border border-white/20 text-white font-semibold rounded-xl hover:bg-white/10 transition-colors"
            >
              Explorar produtos
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
