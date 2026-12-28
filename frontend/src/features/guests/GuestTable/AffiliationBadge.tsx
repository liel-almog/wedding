import { Badge } from '#/components/ui/badge'
import type { GuestListItem } from '#/models/guest/guest-response.model'
import { affiliationOptions } from '#/models/guest/guest-options.model'

const affiliationColors: Record<GuestListItem['affiliation'], string> = {
  [affiliationOptions.Groom]: 'bg-side-groom-bg text-side-groom',
  [affiliationOptions.Bride]: 'bg-side-bride-bg text-side-bride',
  [affiliationOptions.Both]: 'bg-status-neutral-bg text-status-neutral',
}

interface AffiliationBadgeProps {
  side: GuestListItem['affiliation']
}

export function AffiliationBadge({ side }: AffiliationBadgeProps) {
  return (
    <Badge
      variant="ghost"
      className={`h-6 px-2.5 text-sm capitalize ${affiliationColors[side]}`}
    >
      {side}
    </Badge>
  )
}
