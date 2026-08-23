import { getNewsletterSubscribers, getNewsletterCampaigns } from '../../../lib/api'
import NewsletterManager from './NewsletterManager'

export default async function NewsletterPage() {
  const [subscribers, campaigns] = await Promise.all([
    getNewsletterSubscribers(0, 1),
    getNewsletterCampaigns(0, 20),
  ])

  const activeCount = subscribers.totalElements

  return (
    <div className="p-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Newsletter</h1>
        <p className="text-gray-500 text-sm mt-0.5">{activeCount} subscritores registados</p>
      </div>

      <NewsletterManager initialCampaigns={campaigns.content} />
    </div>
  )
}
