import { Badge } from '#/components/ui/badge'
import type { GuestListItem } from '#/models/guest/guest-response.model'
import { rsvpLabels, rsvpOptions } from '#/models/guest/guest-options.model'

const rsvpColors: Record<GuestListItem['rsvp'], string> = {
  [rsvpOptions.AwaitingReply]: 'bg-status-neutral-bg text-status-neutral',
  [rsvpOptions.Attending]: 'bg-success-bg text-success',
  [rsvpOptions.Maybe]: 'bg-warning-bg text-warning',
  [rsvpOptions.Declined]: 'bg-danger-bg text-danger',
  [rsvpOptions.Cancelled]: 'bg-primary-subtle text-primary-deep',
}

interface RsvpBadgeProps {
  status: GuestListItem['rsvp']
}

export function RsvpBadge({ status }: RsvpBadgeProps) {
  return (
    <Badge
      variant="ghost"
      className={`h-6 px-2.5 text-sm ${rsvpColors[status]}`}
    >
      {rsvpLabels[status]}
    </Badge>
  )
}
