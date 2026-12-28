import { queryOptions } from '@tanstack/react-query'
import type { GuestListItem } from '#/models/guest/guest-response.model'
import { guestService } from '#/services/guest.service'
import { AuthError } from '#/services/index.service'

export const guestKeys = {
  lists: () => ['guests', 'list'] as const,
  list: (sessionId: string | null | undefined) =>
    [...guestKeys.lists(), sessionId] as const,
  detail: (guestId: number) => ['guests', 'detail', guestId] as const,
}

export function guestListQuery(sessionId: string | null | undefined) {
  return queryOptions({
    queryKey: guestKeys.list(sessionId),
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

export function guestQuery(guestId: number) {
  return queryOptions({
    queryKey: guestKeys.detail(guestId),
    networkMode: 'always',
    // Long enough for the page to pick up what the route loader fetched.
    gcTime: 10_000,
    // A background refresh with a newer revision would reset the edit form and
    // lose what the admin typed.
    staleTime: 'static',
    queryFn: ({ signal }) => guestService.getGuest(guestId, signal),
  })
}
