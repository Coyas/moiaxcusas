import { getMe } from '@/lib/api'
import ProfileForm from './ProfileForm'

export default async function PerfilPage() {
  const me = await getMe()

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
        <div className="px-6 py-5 border-b border-gray-100">
          <h1 className="font-semibold text-gray-900 text-lg">Informações pessoais</h1>
          <p className="text-sm text-gray-500 mt-0.5">Atualiza o teu nome e telefone</p>
        </div>
        <div className="px-6 py-6">
          <ProfileForm initialName={me?.name ?? ''} />
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
        <div className="px-6 py-5 border-b border-gray-100">
          <h2 className="font-semibold text-gray-900 text-lg">Alterar password</h2>
          <p className="text-sm text-gray-500 mt-0.5">A nova password deve ter pelo menos 6 caracteres</p>
        </div>
        <div className="px-6 py-6">
          <ProfileForm passwordMode />
        </div>
      </div>
    </div>
  )
}
