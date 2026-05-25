import { getStatusLabel } from '../../lib/utils'

export default function Badge({ status }: { status: string }) {
  const { label, color } = getStatusLabel(status)
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${color}`}>
      {label}
    </span>
  )
}
