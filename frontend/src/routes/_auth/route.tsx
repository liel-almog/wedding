import { createFileRoute } from '@tanstack/react-router'
import { AuthenticatedRoute } from '#/components/auth/AuthenticatedRoute'

// Everything under _auth needs a Clerk session. The guard sits above the
// dashboard layout, so signed-out visitors never see the admin header.
export const Route = createFileRoute('/_auth')({
  component: AuthenticatedRoute,
})
