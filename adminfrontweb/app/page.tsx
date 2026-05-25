import { redirect } from 'next/navigation'
import { cookies } from 'next/headers'

export default async function Root() {
  const store = await cookies()
  const token = store.get('token')?.value
  const userInfoRaw = store.get('user-info')?.value

  if (token && userInfoRaw) {
    try {
      const info = JSON.parse(userInfoRaw)
      if (info.role === 'ADMIN') redirect('/dashboard')
    } catch { /* ignore */ }
  }

  redirect('/login')
}
