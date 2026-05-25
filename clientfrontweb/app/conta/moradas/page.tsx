import { getAddresses } from '@/app/actions/address'
import AddressManager from './AddressManager'

export default async function MoradasPage() {
  const addresses = await getAddresses()

  return (
    <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
      <div className="px-6 py-5 border-b border-gray-100">
        <h1 className="font-semibold text-gray-900 text-lg">As minhas moradas</h1>
        <p className="text-sm text-gray-500 mt-0.5">Endereços de entrega guardados</p>
      </div>
      <div className="px-6 py-6">
        <AddressManager initialAddresses={addresses} />
      </div>
    </div>
  )
}
