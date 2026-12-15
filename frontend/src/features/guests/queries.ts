import { queryOptions } from '@tanstack/react-query'
import { guestService } from '#/services/guest.service'
import { AuthError } from '#/services/index.service'

export function guestListQuery(sessionId: string | null | undefined) {
  return queryOptions({
    queryKey: ['guests', 'list', sessionId],
    enabled: !!sessionId,
    networkMode: 'always',
    gcTime: 0,
    staleTime: 0,
    queryFn: async () => {
      try {
        return await guestService.listGuests()
      } catch (error) {
        // Replace any cached rows when access is denied, even on a refetch.
        if (error instanceof AuthError) return error
        throw error
      }
    },
  })
}
