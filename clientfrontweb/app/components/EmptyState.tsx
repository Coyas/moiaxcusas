import Link from 'next/link'

interface Props {
  title: string
  description: string
  actionLabel?: string
  actionHref?: string
}

export default function EmptyState({ title, description, actionLabel, actionHref }: Props) {
  return (
    <div className="flex flex-col items-center justify-center py-20 px-4 text-center">
      <div className="text-6xl mb-4">🛍️</div>
      <h3 className="text-xl font-semibold text-gray-900 mb-2">{title}</h3>
      <p className="text-gray-500 max-w-sm mb-6">{description}</p>
      {actionLabel && actionHref && (
        <Link
          href={actionHref}
          className="inline-flex items-center px-6 py-3 bg-[var(--color-brand)] text-white font-semibold rounded-xl hover:bg-[var(--color-brand-dark)] transition-colors"
        >
          {actionLabel}
        </Link>
      )}
    </div>
  )
}
