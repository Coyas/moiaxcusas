import { getMe, getUserProfile } from '@/lib/api'
import { formatDate } from '@/lib/utils'
import ProfileForm from './ProfileForm'

export default async function PerfilPage() {
  const me = await getMe()
  const profile = me ? await getUserProfile(me.userId).catch(() => null) : null

  const roleLabel: Record<string, string> = {
    CUSTOMER: 'Cliente',
    ADMIN: 'Administrador',
  }

  return (
    <div className="space-y-6">
      {/* Current data card */}
      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
        <div className="px-6 py-5 border-b border-gray-100">
          <h1 className="font-semibold text-gray-900 text-lg">O meu perfil</h1>
        </div>
        <div className="px-6 py-6 flex items-center gap-5">
          <div className="w-16 h-16 rounded-full bg-[var(--color-brand)] flex items-center justify-center text-white text-2xl font-bold shrink-0">
            {me?.name.charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xl font-semibold text-gray-900 truncate">{me?.name}</p>
            <p className="text-sm text-gray-500 mt-0.5 truncate">{me?.email}</p>
            <div className="flex flex-wrap items-center gap-3 mt-2">
              <span className="inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-50 text-indigo-700">
                {roleLabel[me?.role ?? ''] ?? me?.role}
              </span>
              {profile?.phone && (
                <span className="text-sm text-gray-500">{profile.phone}</span>
              )}
              {profile?.createdAt && (
                <span className="text-xs text-gray-400">
                  Membro desde {formatDate(profile.createdAt)}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Edit form */}
      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
        <div className="px-6 py-5 border-b border-gray-100">
          <h2 className="font-semibold text-gray-900 text-lg">Editar informações</h2>
          <p className="text-sm text-gray-500 mt-0.5">Atualiza o teu nome e número de telefone</p>
        </div>
        <div className="px-6 py-6">
          <ProfileForm
            initialName={profile?.name ?? me?.name ?? ''}
            initialPhone={profile?.phone ?? ''}
            initialNif={profile?.nif ?? ''}
          />
        </div>
      </div>

      {/* Password form */}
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
