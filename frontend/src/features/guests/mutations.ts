import { mutationOptions } from '@tanstack/react-query'
import { guestService } from '#/services/guest.service'
import { guestKeys } from './queries'

export function createGuestMutation() {
  return mutationOptions({
    mutationKey: ['guests', 'create'],
    retry: false,
    gcTime: 0,
    mutationFn: guestService.createGuest,
  })
}

export function updateRsvpMutation() {
  return mutationOptions({
    mutationKey: ['guests', 'update-rsvp'],
    retry: false,
    mutationFn: guestService.updateRsvp,
    // Refresh after failures too, so a conflict shows the latest saved reply.
    onSettled: (_data, _error, _input, _result, { client }) =>
      client.invalidateQueries({ queryKey: guestKeys.lists() }),
  })
}

export function updateGuestMutation() {
  return mutationOptions({
    mutationKey: ['guests', 'update'],
    retry: false,
    mutationFn: guestService.updateGuest,
    onSettled: (_data, _error, _input, _result, { client }) =>
      client.invalidateQueries({ queryKey: guestKeys.lists() }),
  })
}
