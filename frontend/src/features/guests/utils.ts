import type { GuestListItem } from '#/models/guest.model'

type GuestName = Pick<GuestListItem, 'firstName' | 'lastName'>

export function guestName({ firstName, lastName }: GuestName) {
  return lastName ? `${firstName} ${lastName}` : firstName
}
