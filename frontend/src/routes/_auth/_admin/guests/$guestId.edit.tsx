import { PageSpinner } from '#/components/layout/PageSpinner'
import { GuestNotFound } from '#/features/guests/GuestNotFound'
import { guestByIdQuery } from '#/features/guests/queries'
import { guestSchema } from '#/models/guest/guest.model'
import { EditGuestErrorPage } from '#/pages/EditGuestErrorPage'
import { EditGuestPage } from '#/pages/EditGuestPage'
import { GuestNotFoundError } from '#/services/guest.service'
import { createFileRoute, notFound } from '@tanstack/react-router'

export const Route = createFileRoute('/_auth/_admin/guests/$guestId/edit')({
  params: { parse: ({ guestId }) => ({ guestId: Number(guestId) }) },
  beforeLoad: ({ params }) => {
    if (!guestSchema.shape.id.safeParse(params.guestId).success) {
      throw notFound()
    }
  },
  loader: async ({ context, params }) => {
    try {
      // Always fetch, so the form never opens with an outdated revision.
      await context.queryClient.query({
        ...guestByIdQuery(params.guestId),
        staleTime: 0,
      })
    } catch (error) {
      if (error instanceof GuestNotFoundError) throw notFound()
      throw error
    }
  },
  // Load on every visit, but never in the background while the form is open.
  staleTime: Infinity,
  gcTime: 0,
  preload: false,
  // Must be 0: the request waits for Clerk, which the root route mounts, and on
  // a page refresh nothing is mounted until the pending component shows.
  pendingMs: 0,
  pendingMinMs: 0,
  pendingComponent: PageSpinner,
  component: EditGuestPage,
  errorComponent: EditGuestErrorPage,
  notFoundComponent: GuestNotFound,
})
