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
import { useRef, useState } from 'react'
import { ChangeRsvpDialog } from './ChangeRsvpDialog'
import { guestName } from './columns'

interface GuestActionsProps {
  guest: GuestListItem
}

export function GuestActions({ guest }: GuestActionsProps) {
  const name = guestName(guest)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const [isRsvpOpen, setIsRsvpOpen] = useState(false)

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          ref={triggerRef}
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
            <DropdownMenuItem
              className="min-h-11"
              onClick={() => setIsRsvpOpen(true)}
            >
              Change RSVP status
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
      <ChangeRsvpDialog
        guest={guest}
        open={isRsvpOpen}
        onOpenChange={setIsRsvpOpen}
        finalFocus={triggerRef}
      />
    </>
  )
}
