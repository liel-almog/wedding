import { Button } from '#/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuLinkItem,
  DropdownMenuTrigger,
} from '#/components/ui/dropdown-menu'
import type { GuestListItem } from '#/models/guest/guest-response.model'
import { Link } from '@tanstack/react-router'
import { Ellipsis } from 'lucide-react'
import { useRef, useState } from 'react'
import { EditRsvpDialog } from './EditRsvpDialog'

interface GuestActionsProps {
  guest: GuestListItem
}

export function GuestActions({ guest }: GuestActionsProps) {
  const triggerRef = useRef<HTMLButtonElement>(null)
  const [isRsvpOpen, setIsRsvpOpen] = useState(false)

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          ref={triggerRef}
          aria-label={`Actions for ${guest.fullName}`}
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
              <bdi>{guest.fullName}</bdi>
            </DropdownMenuLabel>
            <DropdownMenuLinkItem
              render={
                <Link
                  to="/guests/$guestId/edit"
                  params={{ guestId: guest.id }}
                />
              }
            >
              Edit
            </DropdownMenuLinkItem>
            <DropdownMenuItem onClick={() => setIsRsvpOpen(true)}>
              Edit RSVP
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
      <EditRsvpDialog
        guest={guest}
        open={isRsvpOpen}
        onOpenChange={setIsRsvpOpen}
        finalFocus={triggerRef}
      />
    </>
  )
}
