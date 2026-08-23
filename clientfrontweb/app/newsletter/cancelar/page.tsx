import { getLocale } from '@/lib/locale'
import { getDictionary } from '@/lib/i18n'
import UnsubscribeForm from './UnsubscribeForm'

export default async function UnsubscribePage() {
  const locale = await getLocale()
  const dict = getDictionary(locale)

  return (
    <div className="max-w-md mx-auto px-4 sm:px-6 py-24 text-center">
      <h1 className="font-serif text-3xl text-gray-900 mb-3">{dict.newsletter.unsubscribeTitle}</h1>
      <p className="text-gray-500 text-sm mb-8">{dict.newsletter.unsubscribeSubtitle}</p>
      <UnsubscribeForm dict={dict.newsletter} />
    </div>
  )
}
