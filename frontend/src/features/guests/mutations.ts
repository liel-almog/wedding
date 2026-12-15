import { mutationOptions } from '@tanstack/react-query'
import { guestService } from '#/services/guest.service'

export function createGuestMutation() {
  return mutationOptions({
    mutationKey: ['guests', 'create'],
    retry: false,
    gcTime: 0,
    mutationFn: guestService.createGuest,
  })
}
