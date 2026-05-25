import { getUsers } from '../../../lib/api'
import { formatDate } from '../../../lib/utils'
import Badge from '../../components/Badge'
import Pagination from '../../components/Pagination'

export default async function UtilizadoresPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>
}) {
  const { page: pageParam } = await searchParams
  const page = parseInt(pageParam ?? '0', 10)
  const data = await getUsers(page, 20)

  return (
    <div className="p-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Utilizadores</h1>
        <p className="text-gray-500 text-sm mt-0.5">{data.totalElements} utilizadores registados</p>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              <th className="text-left px-4 py-3 font-medium text-gray-500">Nome</th>
              <th className="text-left px-4 py-3 font-medium text-gray-500">Email</th>
              <th className="text-left px-4 py-3 font-medium text-gray-500">Telefone</th>
              <th className="text-left px-4 py-3 font-medium text-gray-500">Papel</th>
              <th className="text-left px-4 py-3 font-medium text-gray-500">Registado em</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {data.content.map(user => (
              <tr key={user.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-4 py-3 font-medium text-gray-900">{user.name}</td>
                <td className="px-4 py-3 text-gray-500">{user.email}</td>
                <td className="px-4 py-3 text-gray-400">{user.phone ?? '—'}</td>
                <td className="px-4 py-3"><Badge status={user.role} /></td>
                <td className="px-4 py-3 text-gray-400">{formatDate(user.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <Pagination page={page} totalPages={data.totalPages} baseHref="/dashboard/utilizadores" />
      </div>
    </div>
  )
}
