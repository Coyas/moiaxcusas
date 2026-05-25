import { redirect } from 'next/navigation'
import { getMe } from '@/lib/api'

export default async function Root() {
  const me = await getMe()
  if (me?.role === 'ADMIN') redirect('/dashboard')
  redirect('/login')
}
