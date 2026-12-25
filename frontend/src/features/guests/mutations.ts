import { mutationOptions } from '@tanstack/react-query'
import type { GuestListItem } from '#/models/guest.model'
import { guestService } from '#/services/guest.service'

export function createGuestMutation() {
  return mutationOptions({
    mutationKey: ['guests', 'create'],
    retry: false,
    gcTime: 0,
    mutationFn: guestService.createGuest,
  })
}

export interface UpdateRsvpInput {
  guestId: number
  rsvp: GuestListItem['rsvp']
}

export function updateRsvpMutation() {
  return mutationOptions({
    mutationKey: ['guests', 'update-rsvp'],
    retry: false,
    // TODO(#54): call the API with the invitation revision.
    mutationFn: async (_input: UpdateRsvpInput): Promise<void> => {
      throw new Error('Saving is not available yet.')
    },
  })
}
