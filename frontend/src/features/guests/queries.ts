import { queryOptions } from '@tanstack/react-query'
import type { GuestListItem } from '#/models/guest.model'
import { guestService } from '#/services/guest.service'
import { AuthError } from '#/services/index.service'

export function guestListQuery(sessionId: string | null | undefined) {
  return queryOptions({
    queryKey: ['guests', 'list', sessionId],
    enabled: !!sessionId,
    networkMode: 'always',
    gcTime: 0,
    staleTime: 0,
    queryFn: async ({
      client,
      queryKey,
      signal,
    }): Promise<GuestListItem[] | null> => {
      try {
        return await guestService.listGuests(signal)
      } catch (error) {
        // A failed refetch normally retains the previous rows. Access denial must clear them.
        if (error instanceof AuthError && !signal.aborted) {
          client.setQueryData(queryKey, null)
        }
        throw error
      }
    },
  })
}
