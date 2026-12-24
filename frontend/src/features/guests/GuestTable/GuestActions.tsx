import { Button } from '#/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '#/components/ui/dropdown-menu'
import type { GuestListItem } from '#/models/guest.model'
import { Ellipsis } from 'lucide-react'
import { guestName } from './columns'

interface GuestActionsProps {
  guest: GuestListItem
}

export function GuestActions({ guest }: GuestActionsProps) {
  const name = guestName(guest)

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`Actions for ${name}`}
        render={<Button variant="ghost" size="icon" className="size-11" />}
      >
        <Ellipsis aria-hidden />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="w-max max-w-[min(16rem,90vw)]"
      >
        <DropdownMenuGroup>
          <DropdownMenuLabel className="wrap-anywhere">
            <bdi>{name}</bdi>
          </DropdownMenuLabel>
          <DropdownMenuItem disabled>Actions coming soon</DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
