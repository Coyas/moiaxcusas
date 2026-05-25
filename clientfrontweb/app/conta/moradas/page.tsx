import { redirect } from 'next/navigation'
import Link from 'next/link'
import { getMe } from '@/lib/api'
import { getAddresses } from '@/app/actions/address'
import AddressManager from './AddressManager'

export default async function MoradasPage() {
  const me = await getMe()
  if (!me) redirect('/auth/entrar')

  const addresses = await getAddresses()

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex items-baseline justify-between mb-8">
        <h1 className="font-serif text-3xl text-gray-900">As minhas moradas</h1>
        <Link href="/conta" className="text-sm text-[var(--color-brand)] hover:underline">← Conta</Link>
      </div>

      <AddressManager initialAddresses={addresses} />
    </div>
  )
}
