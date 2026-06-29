import StatCard from './StatCard'
import { IconRequests, IconMessages, IconBookings, IconEarnings } from './icons'

interface QuickStatsGridProps {
  studentRequestsCount: number
  messagesCount: number
  bookingsCount: number
  earningsKsh: number
}

export default function QuickStatsGrid({
  studentRequestsCount,
  messagesCount,
  bookingsCount,
  earningsKsh,
}: QuickStatsGridProps) {
  return (
    <div
      data-od-id="kpis"
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
    >
      <StatCard
        icon={<IconRequests className="w-5 h-5" />}
        label="Student requests"
        value={studentRequestsCount}
        hint={studentRequestsCount === 0 ? 'No open requests' : 'Open requests'}
        accent="green"
      />
      <StatCard
        icon={<IconMessages className="w-5 h-5" />}
        label="Messages"
        value={messagesCount}
        hint={messagesCount === 0 ? 'Inbox empty' : 'Unread threads'}
        accent="purple"
      />
      <StatCard
        icon={<IconBookings className="w-5 h-5" />}
        label="Bookings"
        value={bookingsCount}
        hint={bookingsCount === 0 ? 'No bookings yet' : 'Confirmed + completed'}
        accent="amber"
      />
      <StatCard
        icon={<IconEarnings className="w-5 h-5" />}
        label="Earnings"
        value={`KSh ${earningsKsh.toLocaleString()}`}
        hint={earningsKsh === 0 ? 'No payouts yet' : 'Lifetime gross'}
        accent="green"
      />
    </div>
  )
}
