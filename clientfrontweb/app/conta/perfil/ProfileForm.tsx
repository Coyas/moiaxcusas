'use client'

import { useActionState } from 'react'
import { updateProfile, changePassword } from '@/app/actions/profile'

interface Props {
  passwordMode?: boolean
  initialName?: string
  initialPhone?: string
  initialNif?: string
}

export default function ProfileForm({ passwordMode = false, initialName = '', initialPhone = '', initialNif = '' }: Props) {
  const action = passwordMode ? changePassword : updateProfile
  const [state, formAction, pending] = useActionState(action, null)

  if (passwordMode) {
    return (
      <form action={formAction} className="space-y-4 max-w-md">
        {state?.error && (
          <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">{state.error}</p>
        )}
        {state?.success && (
          <p className="text-sm text-green-700 bg-green-50 border border-green-200 rounded-lg px-3 py-2">Password alterada com sucesso.</p>
        )}

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Password atual</label>
          <input
            name="currentPassword"
            type="password"
            required
            className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-brand)]"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Nova password</label>
          <input
            name="newPassword"
            type="password"
            required
            minLength={6}
            className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-brand)]"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Confirmar nova password</label>
          <input
            name="confirmPassword"
            type="password"
            required
            minLength={6}
            className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-brand)]"
          />
        </div>
        <button
          type="submit"
          disabled={pending}
          className="px-5 py-2 bg-[var(--color-brand)] text-white text-sm font-medium rounded-lg hover:bg-[var(--color-brand-dark)] disabled:opacity-60 transition-colors"
        >
          {pending ? 'A guardar…' : 'Alterar password'}
        </button>
      </form>
    )
  }

  return (
    <form action={formAction} className="space-y-4 max-w-md">
      {state?.error && (
        <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">{state.error}</p>
      )}
      {state?.success && (
        <p className="text-sm text-green-700 bg-green-50 border border-green-200 rounded-lg px-3 py-2">Perfil atualizado com sucesso.</p>
      )}

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Nome</label>
        <input
          name="name"
          type="text"
          required
          defaultValue={initialName}
          className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-brand)]"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Telefone <span className="text-gray-400 font-normal">(opcional)</span></label>
        <input
          name="phone"
          type="tel"
          className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-brand)]"
          defaultValue={initialPhone}
          placeholder="+351 900 000 000"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">NIF <span className="text-gray-400 font-normal">(para faturas com contribuinte)</span></label>
        <input
          name="nif"
          type="text"
          maxLength={20}
          className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-brand)]"
          defaultValue={initialNif}
          placeholder="999999990"
        />
      </div>
      <button
        type="submit"
        disabled={pending}
        className="px-5 py-2 bg-[var(--color-brand)] text-white text-sm font-medium rounded-lg hover:bg-[var(--color-brand-dark)] disabled:opacity-60 transition-colors"
      >
        {pending ? 'A guardar…' : 'Guardar alterações'}
      </button>
    </form>
  )
}
